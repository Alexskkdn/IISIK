import { loadPackageDefinition, Server, ServerCredentials } from '@grpc/grpc-js';
import { loadSync } from '@grpc/proto-loader';
import { env } from './config/env';
import { ClientRepository } from './repositories/ClientRepository';
import { SegmentRepository } from './repositories/SegmentRepository';
import { createLogger } from '@bank/shared';

const logger = createLogger('client-service');

const packageDef = loadSync('../../proto/client.proto', {
  keepCase: true, longs: String, enums: String, defaults: true, oneofs: true,
});
const grpcObj: any = loadPackageDefinition(packageDef);
const ClientService: any = grpcObj.client.ClientService;
const repo = new ClientRepository();
const segRepo = new SegmentRepository();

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
server.addService(ClientService.service, {
  GetClient: async (call: any, callback: any) => {
    try {
      const c = await repo.findById(call.request.id);
      callback(null, c ? toGrpcClient(c) : { id: 0 });
    } catch (e: any) { callback(e, null); }
  },
  GetClients: async (call: any, callback: any) => {
    try {
      let clients = call.request.search ? await repo.search(call.request.search) : await repo.findAll({
        segmentId: call.request.segment_id || undefined, status: call.request.status || undefined,
      });
      if (call.request.search) {
        if (call.request.segment_id) clients = clients.filter((c: any) => c.segmentId === call.request.segment_id);
        if (call.request.status) clients = clients.filter((c: any) => c.status === call.request.status);
      }
      clients = applyListOptions(clients as any, call.request, ['id', 'firstName', 'lastName', 'email', 'status']);
      callback(null, { items: clients.map(toGrpcClient) });
    } catch (e: any) { callback(e, null); }
  },
  GetSegment: async (call: any, callback: any) => {
    try {
      const segment = await segRepo.findById(call.request.id);
      callback(null, segment ? { id: segment.id, name: segment.name, description: segment.description ?? '', criteria: segment.criteria ?? '' } : { id: 0 });
    } catch (e: any) { callback(e, null); }
  },
  GetSegments: async (call: any, callback: any) => {
    try {
      const segments = await segRepo.findAll();
      callback(null, { items: segments.map((s: any) => ({
        id: s.id, name: s.name, description: s.description ?? '', criteria: s.criteria ?? '',
      })) });
    } catch (e: any) { callback(e, null); }
  },
  CreateClient: async (call: any, callback: any) => {
    try { const c = await repo.create({ segmentId: call.request.segment_id || null, firstName: call.request.first_name,
      lastName: call.request.last_name, birthDate: call.request.birth_date || null, gender: call.request.gender || null,
      email: call.request.email || null, phone: call.request.phone || null, status: call.request.status || 'active' });
      callback(null, toGrpcClient(c)); } catch (e: any) { callback(e, null); }
  },
  UpdateClient: async (call: any, callback: any) => {
    try { const c = await repo.update(call.request.id, { firstName: call.request.first_name || undefined,
      lastName: call.request.last_name || undefined, status: call.request.status || undefined,
      birthDate: call.request.birth_date || undefined, gender: call.request.gender || undefined,
      email: call.request.email || undefined, phone: call.request.phone || undefined,
      segmentId: call.request.segment_id || undefined });
      callback(null, c ? toGrpcClient(c) : { id: 0 }); } catch (e: any) { callback(e, null); }
  },
  DeleteClient: async (call: any, callback: any) => {
    try { callback(null, { success: await repo.delete(call.request.id), message: '' }); }
    catch (e: any) { callback(e, null); }
  },
});
function toGrpcClient(c: any) {
  return {
    id: c.id, segment_id: c.segmentId ?? 0, first_name: c.firstName, last_name: c.lastName,
    birth_date: c.birthDate ?? '', gender: c.gender ?? '', email: c.email ?? '',
    phone: c.phone ?? '', status: c.status,
  };
}
server.bindAsync(`0.0.0.0:${env.grpcClientPort}`, ServerCredentials.createInsecure(),
  (err: Error | null, port: number) => {
    if (err) { logger.error('gRPC bind failed', { error: err.message }); process.exit(1); }
    logger.info('gRPC server listening', { port });
  });
