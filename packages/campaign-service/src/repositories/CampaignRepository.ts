import { Op } from 'sequelize';
import { Campaign } from '../models/Campaign';
import { CampaignDTO } from '@bank/shared';

function toDTO(c: Campaign): CampaignDTO {
  return {
    id: c.id,
    name: c.name,
    description: c.description,
    startDate: c.startDate,
    endDate: c.endDate,
    budget: c.budget,
    status: c.status,
    segmentId: c.segmentId,
    createdBy: c.createdBy,
  };
}

export class CampaignRepository {
  async findById(id: number): Promise<CampaignDTO | null> {
    const c = await Campaign.findByPk(id);
    return c ? toDTO(c) : null;
  }

  async findAll(filter: { status?: string; segmentId?: number }): Promise<CampaignDTO[]> {
    const where: Record<string, unknown> = {};
    if (filter.status) where.status = filter.status;
    if (filter.segmentId) where.segmentId = filter.segmentId;
    const rows = await Campaign.findAll({ where, order: [['id', 'ASC']] });
    return rows.map(toDTO);
  }

  async create(input: any): Promise<CampaignDTO> {
    const row = await Campaign.create({ segmentId: input.segmentId, name: input.name, description: input.description ?? null,
      startDate: input.startDate, endDate: input.endDate, budget: input.budget ?? null, status: 'draft', createdBy: input.createdBy });
    const created = await this.findById(row.id);
    if (!created) throw new Error('Created campaign could not be loaded');
    return created;
  }

  async update(id: number, input: any): Promise<CampaignDTO | null> {
    const row = await Campaign.findByPk(id);
    if (!row) return null;
    const nextStatus = input.status ?? row.status;
    if (!['draft', 'active', 'paused', 'completed', 'cancelled'].includes(nextStatus)) throw new Error(`Unsupported campaign status: ${nextStatus}`);
    await row.update({ name: input.name ?? row.name, description: input.description ?? row.description,
      budget: input.budget ?? row.budget, status: nextStatus });
    return this.findById(id);
  }

  async launch(id: number): Promise<CampaignDTO | null> {
    const row = await Campaign.findByPk(id);
    if (!row) return null;
    if (row.status !== 'draft') throw new Error('Only draft campaigns can be launched');
    await row.update({ status: 'active' });
    return this.findById(id);
  }

  async delete(id: number): Promise<boolean> { return (await Campaign.destroy({ where: { id } })) > 0; }

  async findActive(currentDate: Date = new Date()): Promise<CampaignDTO[]> {
    const day = currentDate.toISOString().slice(0, 10);
    const rows = await Campaign.findAll({
      where: {
        status: 'active',
        startDate: { [Op.lte]: day },
        endDate: { [Op.gte]: day },
      },
      order: [['id', 'ASC']],
    });
    return rows.map(toDTO);
  }
}
