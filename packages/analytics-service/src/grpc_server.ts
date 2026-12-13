import { loadPackageDefinition, Server, ServerCredentials } from '@grpc/grpc-js';
import { loadSync } from '@grpc/proto-loader';
import { env } from './config/env';
import { CampaignStatsRepository } from './repositories/CampaignStatsRepository';
import { ProductStatsRepository } from './repositories/ProductStatsRepository';
import { createLogger } from '@bank/shared';

const logger = createLogger('analytics-service');

const packageDef = loadSync('../../proto/analytics.proto', {
  keepCase: true, longs: String, enums: String, defaults: true, oneofs: true,
});
const grpcObj: any = loadPackageDefinition(packageDef);
const AnalyticsService: any = grpcObj.analytics.AnalyticsService;
const csRepo = new CampaignStatsRepository();
const psRepo = new ProductStatsRepository();
const server = new Server();
server.addService(AnalyticsService.service, {
  GetCampaignStats: async (call: any, callback: any) => {
    try {
      const s = await csRepo.findByCampaignId(call.request.campaign_id);
      callback(null, s ? {
        campaign_id: s.campaignId, total_offers: s.totalOffers, total_responses: s.totalResponses,
        accepted_count: s.acceptedCount, rejected_count: s.rejectedCount,
        conversion_rate: s.conversionRate ?? 0, roi: s.roi ?? 0, calculated_at: s.calculatedAt ?? '',
      } : { campaign_id: 0 });
    } catch (e: any) { callback(e, null); }
  },
  GetProductStats: async (call: any, callback: any) => {
    try {
      const s = await psRepo.findByProductId(call.request.product_id);
      callback(null, s ? {
        product_id: s.productId, total_offers: s.totalOffers, accepted_count: s.acceptedCount,
        conversion_rate: s.conversionRate ?? 0, calculated_at: s.calculatedAt ?? '',
      } : { product_id: 0 });
    } catch (e: any) { callback(e, null); }
  },
  GetSalesReport: async (call: any, callback: any) => {
    try {
      const start = call.request.start_date ? new Date(call.request.start_date) : new Date(0);
      const end = call.request.end_date ? new Date(call.request.end_date) : new Date();
      const rows = await csRepo.findByPeriod(start, end);
      // Keep the latest snapshot per campaign in the requested period, then aggregate it once.
      const latestByCampaign = new Map<number, any>();
      for (const row of rows) latestByCampaign.set(row.campaignId, row);
      const stats = [...latestByCampaign.values()];
      const totalOffers = stats.reduce((sum, row) => sum + row.totalOffers, 0);
      const totalResponses = stats.reduce((sum, row) => sum + row.totalResponses, 0);
      const acceptedCount = stats.reduce((sum, row) => sum + row.acceptedCount, 0);
      const rejectedCount = stats.reduce((sum, row) => sum + row.rejectedCount, 0);
      const roiValues = stats.map((row) => Number(row.roi ?? 0));
      callback(null, { total_offers: totalOffers, total_responses: totalResponses, accepted_count: acceptedCount,
        rejected_count: rejectedCount, conversion_rate: totalResponses ? acceptedCount / totalResponses : 0,
        roi: roiValues.length ? roiValues.reduce((a, b) => a + b, 0) / roiValues.length : 0 });
    } catch (e: any) { callback(e, null); }
  },
  GetConversionReport: async (call: any, callback: any) => {
    try {
      const s = await csRepo.findByCampaignId(call.request.campaign_id);
      callback(null, s ? {
        campaign_id: s.campaignId, total_offers: s.totalOffers, total_responses: s.totalResponses,
        accepted_count: s.acceptedCount, rejected_count: s.rejectedCount,
        conversion_rate: s.conversionRate ?? 0, roi: s.roi ?? 0, calculated_at: s.calculatedAt ?? '',
      } : { campaign_id: 0 });
    } catch (e: any) { callback(e, null); }
  },
});
server.bindAsync(`0.0.0.0:${env.grpcPort}`, ServerCredentials.createInsecure(),
  (err: Error | null, port: number) => {
    if (err) { logger.error('gRPC bind failed', { error: err.message }); process.exit(1); }
    logger.info('gRPC server listening', { port });
  });
