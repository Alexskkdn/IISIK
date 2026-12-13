import { loadPackageDefinition, Server, ServerCredentials } from '@grpc/grpc-js';
import { loadSync } from '@grpc/proto-loader';
import { env } from './config/env';
import { ResponseRepository } from './repositories/ResponseRepository';
import { createLogger } from '@bank/shared';

const logger = createLogger('response-service');

const packageDef = loadSync('../../proto/response.proto', {
  keepCase: true, longs: String, enums: String, defaults: true, oneofs: true,
});
const grpcObj: any = loadPackageDefinition(packageDef);
const ResponseService: any = grpcObj.response.ResponseService;
const repo = new ResponseRepository();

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
server.addService(ResponseService.service, {
  GetResponses: async (call: any, callback: any) => {
    try {
      let responses: any[] = call.request.offer_id ? await repo.findByOfferId(call.request.offer_id) : [];
      responses = applyListOptions(responses, call.request, ['id', 'responseDate', 'responseType']);
      callback(null, { items: responses.map((r: any) => ({
        id: r.id, offer_id: r.offerId, response_type: r.responseType,
        response_date: r.responseDate ?? '', channel: r.channel ?? '', comment: r.comment ?? '',
      })) });
    } catch (e: any) { callback(e, null); }
  },
  CreateResponse: async (call: any, callback: any) => {
    try { const r = await repo.create({ offerId: call.request.offer_id, responseType: call.request.response_type,
      channel: call.request.channel, comment: call.request.comment });
      callback(null, { id: r.id, offer_id: r.offerId, response_type: r.responseType,
        response_date: r.responseDate, channel: r.channel ?? '', comment: r.comment ?? '' }); }
    catch (e: any) { callback(e, null); }
  },
});
server.bindAsync(`0.0.0.0:${env.grpcPort}`, ServerCredentials.createInsecure(),
  (err: Error | null, port: number) => {
    if (err) { logger.error('gRPC bind failed', { error: err.message }); process.exit(1); }
    logger.info('gRPC server listening', { port });
  });
