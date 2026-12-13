import { loadPackageDefinition, Server, ServerCredentials } from '@grpc/grpc-js';
import { loadSync } from '@grpc/proto-loader';
import { env } from './config/env';
import { CampaignRepository } from './repositories/CampaignRepository';
import { createLogger } from '@bank/shared';

const logger = createLogger('campaign-service');

const packageDef = loadSync('../../proto/campaign.proto', {
  keepCase: true, longs: String, enums: String, defaults: true, oneofs: true,
});
const grpcObj: any = loadPackageDefinition(packageDef);
const CampaignService: any = grpcObj.campaign.CampaignService;
const repo = new CampaignRepository();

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
server.addService(CampaignService.service, {
  GetCampaign: async (call: any, callback: any) => {
    try {
      const c = await repo.findById(call.request.id);
      callback(null, c ? toGrpcCampaign(c) : { id: 0 });
    } catch (e: any) { callback(e, null); }
  },
  GetCampaigns: async (call: any, callback: any) => {
    try {
      let campaigns = await repo.findAll({ status: call.request.status || undefined, segmentId: call.request.segment_id || undefined });
      campaigns = applyListOptions(campaigns as any, call.request, ['id', 'name', 'startDate', 'endDate', 'budget', 'status']);
      callback(null, { items: campaigns.map(toGrpcCampaign) });
    } catch (e: any) { callback(e, null); }
  },
  CreateCampaign: async (call: any, callback: any) => {
    try { const c = await repo.create({ segmentId: call.request.segment_id, name: call.request.name,
      description: call.request.description, startDate: call.request.start_date, endDate: call.request.end_date,
      budget: call.request.budget, createdBy: call.request.created_by }); callback(null, toGrpcCampaign(c)); }
    catch (e: any) { callback(e, null); }
  },
  UpdateCampaign: async (call: any, callback: any) => {
    try { const c = await repo.update(call.request.id, { name: call.request.name || undefined,
      description: call.request.description || undefined, status: call.request.status || undefined, budget: call.request.budget || undefined });
      callback(null, c ? toGrpcCampaign(c) : { id: 0 }); } catch (e: any) { callback(e, null); }
  },
  LaunchCampaign: async (call: any, callback: any) => {
    try { const c = await repo.launch(call.request.campaign_id); callback(null, c ? toGrpcCampaign(c) : { id: 0 }); }
    catch (e: any) { callback({ code: 9, details: e.message }, null); }
  },
  DeleteCampaign: async (call: any, callback: any) => {
    try { callback(null, { success: await repo.delete(call.request.id), message: '' }); } catch (e: any) { callback(e, null); }
  },
});
function toGrpcCampaign(c: any) {
  return {
    id: c.id, segment_id: c.segmentId ?? 0, name: c.name, description: c.description ?? '',
    start_date: c.startDate ?? '', end_date: c.endDate ?? '', budget: c.budget ?? 0,
    status: c.status, created_by: c.createdBy ?? 0,
  };
}
server.bindAsync(`0.0.0.0:${env.grpcPort}`, ServerCredentials.createInsecure(),
  (err: Error | null, port: number) => {
    if (err) { logger.error('gRPC bind failed', { error: err.message }); process.exit(1); }
    logger.info('gRPC server listening', { port });
  });
