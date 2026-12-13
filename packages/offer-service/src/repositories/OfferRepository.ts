import { Offer } from '../models/Offer';
import { OfferDTO } from '@bank/shared';

function toDTO(o: Offer): OfferDTO {
  return {
    id: o.id,
    clientId: o.clientId,
    productId: o.productId,
    campaignId: o.campaignId,
    forecastProbability: o.forecastProbability,
    status: o.status,
    createdAt: o.createdAt.toISOString(),
    expiresAt: o.expiresAt ? o.expiresAt.toISOString() : null,
  };
}

export class OfferRepository {
  async findById(id: number): Promise<OfferDTO | null> {
    const o = await Offer.findByPk(id);
    return o ? toDTO(o) : null;
  }

  async findAll(filter: { clientId?: number; campaignId?: number; status?: string }): Promise<OfferDTO[]> {
    const where: Record<string, unknown> = {};
    if (filter.clientId) where.clientId = filter.clientId;
    if (filter.campaignId) where.campaignId = filter.campaignId;
    if (filter.status) where.status = filter.status;
    const rows = await Offer.findAll({ where, order: [['id', 'ASC']] });
    return rows.map(toDTO);
  }

  async create(input: any): Promise<OfferDTO> {
    const row = await Offer.create({ clientId: input.clientId, productId: input.productId, campaignId: input.campaignId,
      forecastProbability: input.forecastProbability ?? null, status: input.status ?? 'created', expiresAt: input.expiresAt ?? null });
    const created = await this.findById(row.id);
    if (!created) throw new Error('Created offer could not be loaded');
    return created;
  }

  async updateStatus(id: number, status: string): Promise<OfferDTO | null> {
    const row = await Offer.findByPk(id);
    if (!row) return null;
    const allowed = ['created', 'sent', 'responded', 'rejected', 'expired'];
    if (!allowed.includes(status)) throw new Error(`Unsupported offer status: ${status}`);
    await row.update({ status });
    return this.findById(id);
  }

  async findByClientId(clientId: number): Promise<OfferDTO[]> {
    return this.findAll({ clientId });
  }

  async findByCampaignId(campaignId: number): Promise<OfferDTO[]> {
    return this.findAll({ campaignId });
  }
}
