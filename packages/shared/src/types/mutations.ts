export interface CreateClientInput {
  firstName: string;
  lastName: string;
  birthDate?: string | null;
  gender?: string | null;
  email?: string | null;
  phone?: string | null;
  segmentId?: number | null;
  status?: string;
}

export interface UpdateClientInput {
  firstName?: string;
  lastName?: string;
  birthDate?: string | null;
  gender?: string | null;
  email?: string | null;
  phone?: string | null;
  segmentId?: number | null;
  status?: string;
}

export interface CreateOfferInput {
  clientId: number;
  productId: number;
  campaignId: number;
  forecastProbability?: number | null;
  status?: string;
  expiresAt?: string | null;
}

export interface UpdateOfferStatusInput {
  status: string;
}

export interface CreateCampaignInput {
  name: string;
  description?: string | null;
  startDate: string;
  endDate: string;
  budget?: number | null;
  segmentId: number;
  createdBy: number;
}

export interface LaunchCampaignInput {
  campaignId: number;
}

export interface RespondToOfferInput {
  offerId: number;
  responseType: 'accepted' | 'rejected';
  channel?: string | null;
  comment?: string | null;
}

export interface CreateNotificationInput {
  userId: number;
  type: string;
  text: string;
}

export interface ClientFilterInput {
  segmentId?: number | null;
  status?: string | null;
  search?: string | null;
  sortBy?: string | null;
  sortOrder?: 'ASC' | 'DESC' | null;
  limit?: number | null;
  offset?: number | null;
}

export interface OfferFilterInput {
  clientId?: number | null;
  campaignId?: number | null;
  status?: string | null;
  sortBy?: string | null;
  sortOrder?: 'ASC' | 'DESC' | null;
  limit?: number | null;
  offset?: number | null;
}

export interface CampaignFilterInput {
  status?: string | null;
  segmentId?: number | null;
  sortBy?: string | null;
  sortOrder?: 'ASC' | 'DESC' | null;
  limit?: number | null;
  offset?: number | null;
}

export interface AggregationResult {
  totalOffers: number;
  totalResponses: number;
  acceptedCount: number;
  rejectedCount: number;
  conversionRate: number;
  roi: number;
}

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  limit: number;
  offset: number;
}
