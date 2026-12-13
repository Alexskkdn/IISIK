import {
  OfferDTO,
  ForecastDTO,
  OfferFilterInput,
  RespondToOfferInput,
} from '@bank/shared';

export interface IOfferClient {
  getOffer(id: number): Promise<OfferDTO | null>;
  getOffers(filter?: OfferFilterInput): Promise<OfferDTO[]>;
  getForecastByOfferId(offerId: number): Promise<ForecastDTO | null>;
  createOffer(input: {
    clientId: number;
    productId: number;
    campaignId: number;
    forecastProbability?: number | null;
    status?: string;
    expiresAt?: string | null;
  }): Promise<OfferDTO>;
  updateOfferStatus(id: number, status: string): Promise<OfferDTO>;
  createResponse(input: RespondToOfferInput): Promise<{ response: any; offer: OfferDTO }>;
}
