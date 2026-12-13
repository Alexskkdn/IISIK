import { ResponseDTO } from '@bank/shared';

export interface IResponseClient {
  getResponses(filter?: {
    offerId?: number | null;
    clientId?: number | null;
    sortBy?: string | null;
    sortOrder?: 'ASC' | 'DESC' | null;
    limit?: number | null;
    offset?: number | null;
  }): Promise<ResponseDTO[]>;
}
