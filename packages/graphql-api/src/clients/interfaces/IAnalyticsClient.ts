import {
  CampaignStatsDTO,
  ProductStatsDTO,
} from '@bank/shared';

export interface IAnalyticsClient {
  getCampaignStats(campaignId: number): Promise<CampaignStatsDTO | null>;
  getProductStats(productId: number): Promise<ProductStatsDTO | null>;
  getSalesReport(startDate: string, endDate: string): Promise<{
    totalOffers: number;
    totalResponses: number;
    acceptedCount: number;
    rejectedCount: number;
    conversionRate: number;
    roi: number | null;
  }>;
  getConversionReport(campaignId: number): Promise<CampaignStatsDTO | null>;
}
