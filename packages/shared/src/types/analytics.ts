export interface CampaignStatsDTO {
  campaignId: number;
  totalOffers: number;
  totalResponses: number;
  acceptedCount: number;
  rejectedCount: number;
  conversionRate: number;
  roi: number | null;
  calculatedAt: string;
}

export interface ProductStatsDTO {
  productId: number;
  totalOffers: number;
  acceptedCount: number;
  conversionRate: number;
  calculatedAt: string;
}
