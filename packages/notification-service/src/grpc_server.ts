import { loadPackageDefinition, Server, ServerCredentials } from '@grpc/grpc-js';
import { loadSync } from '@grpc/proto-loader';
import { env } from './config/env';
import { NotificationRepository } from './repositories/NotificationRepository';
import { createLogger } from '@bank/shared';

const logger = createLogger('notification-service');

const packageDef = loadSync('../../proto/notification.proto', {
  keepCase: true, longs: String, enums: String, defaults: true, oneofs: true,
});
const grpcObj: any = loadPackageDefinition(packageDef);
const NotificationService: any = grpcObj.notification.NotificationService;
const repo = new NotificationRepository();

function applyListOptions<T extends Record<string, any>>(rows: T[], request: any, allowed: string[]): T[] {
  const result = [...rows];
  const field = String(request.order_by ?? '');
  if (allowed.includes(field)) {
    const direction = String(request.order_direction ?? 'ASC').toUpperCase() === 'DESC' ? -1 : 1;
    result.sort((a, b) => { const av = a[field]; const bv = b[field]; if (av == null && bv == null) return 0;
      if (av == null) return direction; if (bv == null) return -direction; return av < bv ? -direction : av > bv ? direction : 0; });
  }
  const offset = Math.max(0, Number(request.offset) || 0);
  const limit = Math.max(0, Number(request.limit) || 0);
  return result.slice(offset, limit ? offset + limit : undefined);
}

const server = new Server();
server.addService(NotificationService.service, {
  GetNotifications: async (call: any, callback: any) => {
    try {
      let notifications = await repo.findAll({ userId: call.request.user_id || undefined, readStatus: call.request.read_status || undefined });
      notifications = applyListOptions(notifications as any, call.request, ['id', 'sentAt', 'readStatus', 'type']);
      callback(null, { items: notifications.map((n: any) => ({
        id: n.id, user_id: n.userId, type: n.type, text: n.text,
        sent_at: n.sentAt ?? '', read_status: n.readStatus,
      })) });
    } catch (e: any) { callback(e, null); }
  },
  CreateNotification: async (call: any, callback: any) => {
    try { const n = await repo.create({ userId: call.request.user_id, type: call.request.type, text: call.request.text });
      callback(null, { id: n.id, user_id: n.userId, type: n.type, text: n.text, sent_at: n.sentAt, read_status: n.readStatus }); }
    catch (e: any) { callback(e, null); }
  },
});
server.bindAsync(`0.0.0.0:${env.grpcPort}`, ServerCredentials.createInsecure(),
  (err: Error | null, port: number) => {
    if (err) { logger.error('gRPC bind failed', { error: err.message }); process.exit(1); }
    logger.info('gRPC server listening', { port });
  });
