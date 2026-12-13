import { Response } from '../models/Response';
import { ResponseDTO } from '@bank/shared';

function toDTO(r: Response): ResponseDTO {
  return {
    id: r.id,
    offerId: r.offerId,
    responseType: r.responseType,
    responseDate: r.responseDate.toISOString(),
    channel: r.channel,
    comment: r.comment,
  };
}

export class ResponseRepository {
  async create(input: any): Promise<ResponseDTO> {
    if (!['accepted', 'rejected'].includes(input.responseType)) throw new Error('responseType must be accepted or rejected');
    const row = await Response.create({ offerId: input.offerId, responseType: input.responseType,
      responseDate: new Date(), channel: input.channel ?? null, comment: input.comment ?? null });
    return toDTO(row);
  }

  async findByOfferId(offerId: number): Promise<ResponseDTO[]> {
    const rows = await Response.findAll({ where: { offerId }, order: [['id', 'ASC']] });
    return rows.map(toDTO);
  }

  /**
   * Отклики клиента. Связь клиент -> предложение хранится в offer-service,
   * поэтому вызывающая сторона передаёт список id предложений клиента (offerId IN (...)).
   */
  async findByClientId(_clientId: number, offerIds: number[]): Promise<ResponseDTO[]> {
    if (offerIds.length === 0) return [];
    const rows = await Response.findAll({ where: { offerId: offerIds }, order: [['id', 'ASC']] });
    return rows.map(toDTO);
  }
}
