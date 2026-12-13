import { loadPackageDefinition, Server, ServerCredentials } from '@grpc/grpc-js';
import { loadSync } from '@grpc/proto-loader';
import { env } from './config/env';
import { OfferRepository } from './repositories/OfferRepository';
import { ForecastRepository } from './repositories/ForecastRepository';
import { createLogger } from '@bank/shared';

const logger = createLogger('offer-service');

const packageDef = loadSync('../../proto/offer.proto', {
  keepCase: true, longs: String, enums: String, defaults: true, oneofs: true,
});
const grpcObj: any = loadPackageDefinition(packageDef);
const OfferService: any = grpcObj.offer.OfferService;
const offerRepo = new OfferRepository();
const forecastRepo = new ForecastRepository();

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
server.addService(OfferService.service, {
  GetOffer: async (call: any, callback: any) => {
    try {
      const o = await offerRepo.findById(call.request.id);
      callback(null, o ? toGrpcOffer(o) : { id: 0 });
    } catch (e: any) { callback(e, null); }
  },
  GetOffers: async (call: any, callback: any) => {
    try {
      let offers = await offerRepo.findAll({ clientId: call.request.client_id || undefined,
        campaignId: call.request.campaign_id || undefined, status: call.request.status || undefined });
      offers = applyListOptions(offers as any, call.request, ['id', 'createdAt', 'status', 'forecastProbability']);
      callback(null, { items: offers.map(toGrpcOffer) });
    } catch (e: any) { callback(e, null); }
  },
  CreateOffer: async (call: any, callback: any) => {
    try { const o = await offerRepo.create({ clientId: call.request.client_id, productId: call.request.product_id,
      campaignId: call.request.campaign_id, forecastProbability: call.request.forecast_probability,
      status: call.request.status, expiresAt: call.request.expires_at || null }); callback(null, toGrpcOffer(o)); }
    catch (e: any) { callback(e, null); }
  },
  UpdateOfferStatus: async (call: any, callback: any) => {
    try { const o = await offerRepo.updateStatus(call.request.id, call.request.status); callback(null, o ? toGrpcOffer(o) : { id: 0 }); }
    catch (e: any) { callback(e, null); }
  },
  GetForecast: async (call: any, callback: any) => {
    try {
      const f = await forecastRepo.findByOfferId(call.request.id);
      callback(null, f ? {
        id: f.id, offer_id: call.request.id, model: f.model ?? '',
        probability: f.probability ?? 0, factors: JSON.stringify(f.factors ?? {}),
      } : { id: 0, offer_id: 0 });
    } catch (e: any) { callback(e, null); }
  },
});
function toGrpcOffer(o: any) {
  return {
    id: o.id, client_id: o.clientId, product_id: o.productId, campaign_id: o.campaignId,
    forecast_probability: o.forecastProbability ?? 0, status: o.status,
    created_at: o.createdAt ?? '', expires_at: o.expiresAt ?? '',
  };
}
server.bindAsync(`0.0.0.0:${env.grpcPort}`, ServerCredentials.createInsecure(),
  (err: Error | null, port: number) => {
    if (err) { logger.error('gRPC bind failed', { error: err.message }); process.exit(1); }
    logger.info('gRPC server listening', { port });
  });
