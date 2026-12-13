export interface ForecastDTO {
  id: number;
  model: string;
  probability: number;
  factors: Record<string, unknown> | null;
}

export interface OfferDTO {
  id: number;
  clientId: number;
  productId: number;
  campaignId: number;
  forecastProbability: number | null;
  status: string;
  createdAt: string;
  expiresAt: string | null;
}
