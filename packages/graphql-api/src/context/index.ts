import type { ClientsBundle } from '../clients/factory';
import { getRedisClient, isRedisConnected, SESSION_TTL } from '../utils/redis';
import { verifyToken } from '../utils/jwt';
import { logInfo, logWarn } from '../utils/logger';
import { JWTPayload } from '@bank/shared';

export interface GraphQLContext {
  clients: ClientsBundle;
  userId?: number;
  userEmail?: string;
  userRole?: string;
  requestId: string;
  isAuthenticated: boolean;
}

function generateRequestId(): string {
  return `req_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 9)}`;
}

async function authenticate(
  authHeader: string | undefined,
): Promise<{ userId: number; email: string; role: string } | null> {
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  const result = verifyToken(token);
  if (!result) return null;
  const { payload, expired } = result;

  if (expired) return null;

  // Обязательная проверка активной сессии в Redis
  const redis = await getRedisClient();
  if (!redis || !isRedisConnected()) {
    logWarn('Redis unavailable — session cannot be verified, request rejected', { userId: payload.sub });
    return null;
  }

  try {
    const sessionRaw = await redis.get(`session:${token}`);
    if (!sessionRaw) {
      logWarn('session not found or expired in Redis', { userId: payload.sub, expired });
      return null;
    }
    const session = JSON.parse(sessionRaw) as { userId: number; role: string };
    if (session.userId !== payload.sub) return null;
    await redis.expire(`session:${token}`, SESSION_TTL);
    return {
      userId: session.userId,
      email: payload.email,
      role: session.role ?? payload.role,
    };
  } catch {
    return null;
  }
}

function headersToRecord(h: Headers): Record<string, string | string[] | undefined> {
  const rec: Record<string, string | string[] | undefined> = {};
  h.forEach((v, k) => {
    rec[k] = v;
  });
  return rec;
}

export async function createContext({
  request,
}: {
  request: Request
}): Promise<GraphQLContext> {
  const requestId = generateRequestId();
  const headers = headersToRecord(request.headers);
  const rawAuth =
    headers.authorization ?? headers['Authorization'] ?? undefined;
  const authHeader = Array.isArray(rawAuth) ? rawAuth[0] : rawAuth;

  const auth = await authenticate(authHeader);

  logInfo('GraphQL request received', {
    requestId,
    authenticated: !!auth,
    userId: auth?.userId,
  });

  return {
    clients: (globalThis as any).__bankClients,
    userId: auth?.userId,
    userEmail: auth?.email,
    userRole: auth?.role,
    requestId,
    isAuthenticated: !!auth,
  };
}

export function setClients(clients: ClientsBundle): void {
  (globalThis as any).__bankClients = clients;
}

export interface AuthContext {
  userId: number;
  userEmail: string;
  userRole: string;
  requestId: string;
}

export function requireAuth(ctx: GraphQLContext): AuthContext {
  if (!ctx.isAuthenticated || !ctx.userId) {
    throw new (require('@bank/shared').AppError)('UNAUTHENTICATED', 'Требуется аутентификация', undefined, 401);
  }
  return { userId: ctx.userId, userEmail: ctx.userEmail!, userRole: ctx.userRole!, requestId: ctx.requestId };
}

export function requireRole(ctx: GraphQLContext, allowedRoles: string[]): AuthContext {
  const c = requireAuth(ctx);
  if (!c.userRole || !allowedRoles.includes(c.userRole)) {
    throw new (require('@bank/shared').AppError)(
      'UNAUTHORIZED',
      `Требуется одна из ролей: ${allowedRoles.join(', ')}`,
      undefined,
      403,
    );
  }
  return c;
}
