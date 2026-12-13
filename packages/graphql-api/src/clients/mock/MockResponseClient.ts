import { IResponseClient } from '../interfaces/IResponseClient';
import { ResponseDTO } from '@bank/shared';
import { responses, offers } from './data';
import { AppError } from '@bank/shared';

export class MockResponseClient implements IResponseClient {
  async getResponses(filter?: {
    offerId?: number | null;
    clientId?: number | null;
    sortBy?: string | null;
    sortOrder?: 'ASC' | 'DESC' | null;
    limit?: number | null;
    offset?: number | null;
  }): Promise<ResponseDTO[]> {
    let result = [...responses];
    if (filter?.offerId != null) {
      result = result.filter((r) => r.offerId === filter.offerId);
    }
    if (filter?.clientId != null) {
      const offerIds = offers.filter((o) => o.clientId === filter.clientId).map((o) => o.id);
      result = result.filter((r) => offerIds.includes(r.offerId));
    }
    if (filter?.sortBy) {
      const direction = filter.sortOrder === 'DESC' ? -1 : 1;
      result.sort((a: any, b: any) => a[filter.sortBy!] < b[filter.sortBy!] ? -direction : a[filter.sortBy!] > b[filter.sortBy!] ? direction : 0);
    }
    const offset = Math.max(0, filter?.offset ?? 0);
    return result.slice(offset, filter?.limit != null ? offset + Math.max(0, filter.limit) : undefined);
  }
}
