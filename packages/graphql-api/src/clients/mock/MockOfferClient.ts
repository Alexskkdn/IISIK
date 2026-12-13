import { IOfferClient } from '../interfaces/IOfferClient';
import {
  OfferDTO,
  ForecastDTO,
  RespondToOfferInput,
} from '@bank/shared';
import {
  offers,
  forecastByOffer,
  clients as clientList,
  products as productList,
  campaigns as campaignList,
  responses,
} from './data';
import { AppError } from '@bank/shared';
import { logInfo } from '../../utils/logger';
import { publishEvent } from '../../utils/kafka';

export class MockOfferClient implements IOfferClient {
  async getOffer(id: number): Promise<OfferDTO | null> {
    return offers.find((o) => o.id === id) ?? null;
  }

  async getOffers(filter?: {
    clientId?: number | null;
    campaignId?: number | null;
    status?: string | null;
    sortBy?: string | null;
    sortOrder?: 'ASC' | 'DESC' | null;
    limit?: number | null;
    offset?: number | null;
  }): Promise<OfferDTO[]> {
    let result = [...offers];
    if (filter?.clientId != null) result = result.filter((o) => o.clientId === filter.clientId);
    if (filter?.campaignId != null) {
      result = result.filter((o) => o.campaignId === filter.campaignId);
    }
    if (filter?.status) result = result.filter((o) => o.status === filter.status);
    if (filter?.sortBy) {
      const asc = filter.sortOrder !== 'DESC';
      result.sort((a, b) => {
        const av = (a as any)[filter.sortBy!];
        const bv = (b as any)[filter.sortBy!];
        if (av == null && bv == null) return 0;
        if (av == null) return asc ? 1 : -1;
        if (bv == null) return asc ? -1 : 1;
        return av < bv ? (asc ? -1 : 1) : av > bv ? (asc ? 1 : -1) : 0;
      });
    }
    if (filter?.offset != null) result = result.slice(filter.offset);
    if (filter?.limit != null) result = result.slice(0, filter.limit);
    return result;
  }

  async getForecastByOfferId(offerId: number): Promise<ForecastDTO | null> {
    return forecastByOffer[offerId] ?? null;
  }

  async createOffer(input: {
    clientId: number;
    productId: number;
    campaignId: number;
    forecastProbability?: number | null;
    status?: string;
    expiresAt?: string | null;
  }): Promise<OfferDTO> {
    if (!clientList.find((c) => c.id === input.clientId)) {
      throw AppError.notFound('Client', input.clientId);
    }
    if (!productList.find((p) => p.id === input.productId)) {
      throw AppError.notFound('Product', input.productId);
    }
    if (!campaignList.find((c) => c.id === input.campaignId)) {
      throw AppError.notFound('Campaign', input.campaignId);
    }
    const newOffer: OfferDTO = {
      id: offers.length > 0 ? Math.max(...offers.map((o) => o.id)) + 1 : 1,
      clientId: input.clientId,
      productId: input.productId,
      campaignId: input.campaignId,
      forecastProbability: input.forecastProbability ?? null,
      status: input.status ?? 'created',
      createdAt: new Date().toISOString(),
      expiresAt: input.expiresAt ?? null,
    };
    offers.push(newOffer);
    logInfo('offer created', { offerId: newOffer.id, clientId: newOffer.clientId, status: newOffer.status });
    await publishEvent('offers.events', 'OfferCreated', {
      offerId: newOffer.id,
      clientId: newOffer.clientId,
      productId: newOffer.productId,
      campaignId: newOffer.campaignId,
      status: newOffer.status,
    });
    return newOffer;
  }

  async updateOfferStatus(id: number, status: string): Promise<OfferDTO> {
    const valid = ['created', 'sent', 'responded', 'rejected', 'expired'];
    if (!valid.includes(status)) {
      throw AppError.validation(`Недопустимый статус: ${status}. Допустимо: ${valid.join(', ')}`);
    }
    const o = offers.find((x) => x.id === id);
    if (!o) throw AppError.notFound('Offer', id);
    o.status = status;
    logInfo('offer status updated', { offerId: id, status });
    await publishEvent('offers.events', 'OfferStatusChanged', { offerId: id, status });
    return o;
  }

  async createResponse(input: RespondToOfferInput): Promise<{ response: any; offer: OfferDTO }> {
    const o = offers.find((x) => x.id === input.offerId);
    if (!o) throw AppError.notFound('Offer', input.offerId);
    if (!['accepted', 'rejected'].includes(input.responseType)) {
      throw AppError.validation("responseType должен быть 'accepted' или 'rejected'");
    }
    const response = {
      id: responses.length > 0 ? Math.max(...responses.map((r: any) => r.id)) + 1 : 1,
      offerId: input.offerId,
      productId: o.productId,
      responseType: input.responseType,
      responseDate: new Date().toISOString(),
      channel: input.channel ?? null,
      comment: input.comment ?? null,
    };
    (responses as any[]).push(response);
    // Update offer status based on response
    if (input.responseType === 'accepted') o.status = 'responded';
    else o.status = 'rejected';
    logInfo('offer responded', { offerId: input.offerId, responseType: input.responseType });
    await publishEvent('offers.events', 'OfferResponded', {
      offerId: input.offerId,
      productId: o.productId,
      responseType: input.responseType,
      channel: input.channel,
      campaignId: o.campaignId,
    });
    return { response, offer: o };
  }
}
