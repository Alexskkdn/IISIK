import { IAnalyticsClient } from '../interfaces/IAnalyticsClient';
import {
  CampaignStatsDTO,
  ProductStatsDTO,
} from '@bank/shared';
import { campaignStats, productStats, offers, responses } from './data';
import { AppError } from '@bank/shared';

export class MockAnalyticsClient implements IAnalyticsClient {
  async getCampaignStats(campaignId: number): Promise<CampaignStatsDTO | null> {
    return campaignStats.find((s) => s.campaignId === campaignId) ?? null;
  }

  async getProductStats(productId: number): Promise<ProductStatsDTO | null> {
    return productStats.find((s) => s.productId === productId) ?? null;
  }

  async getSalesReport(startDate: string, endDate: string): Promise<{
    totalOffers: number;
    totalResponses: number;
    acceptedCount: number;
    rejectedCount: number;
    conversionRate: number;
    roi: number | null;
  }> {
    const relevant = campaignStats.filter(
      (s) => s.calculatedAt >= startDate && s.calculatedAt <= endDate,
    );
    const totalOffers = relevant.reduce((s, c) => s + c.totalOffers, 0);
    const totalResponses = relevant.reduce((s, c) => s + c.totalResponses, 0);
    const acceptedCount = relevant.reduce((s, c) => s + c.acceptedCount, 0);
    const rejectedCount = relevant.reduce((s, c) => s + c.rejectedCount, 0);
    const conversionRate = totalResponses ? acceptedCount / totalResponses : 0;
    const roi = relevant.reduce((s, c) => s + (c.roi ?? 0), 0) / (relevant.length || 1);
    return { totalOffers, totalResponses, acceptedCount, rejectedCount, conversionRate, roi: roi || null };
  }

  async getConversionReport(campaignId: number): Promise<CampaignStatsDTO | null> {
    return this.getCampaignStats(campaignId);
  }
}
