import { Op } from 'sequelize';
import { Client } from '../models/Client';
import { Segment } from '../models/Segment';
import { ClientDTO } from '@bank/shared';

function mapClient(c: Client): ClientDTO {
  const seg = (c as any).segment as Segment | undefined;
  return {
    id: c.id,
    firstName: c.firstName,
    lastName: c.lastName,
    birthDate: c.birthDate,
    gender: c.gender,
    email: c.email,
    phone: c.phone,
    segment: seg
      ? { id: seg.id, name: seg.name, description: seg.description, criteria: seg.criteria }
      : null,
    status: c.status,
  };
}

export class ClientRepository {
  async findById(id: number): Promise<ClientDTO | null> {
    const c = await Client.findByPk(id, { include: [{ model: Segment, as: 'segment' }] });
    return c ? mapClient(c) : null;
  }

  async findAll(filter: { segmentId?: number; status?: string }): Promise<ClientDTO[]> {
    const where: Record<string, unknown> = {};
    if (filter.segmentId) where.segmentId = filter.segmentId;
    if (filter.status) where.status = filter.status;

    const clients = await Client.findAll({
      where,
      include: [{ model: Segment, as: 'segment' }],
      order: [['id', 'ASC']],
    });
    return clients.map(mapClient);
  }

  async create(input: any): Promise<ClientDTO> {
    const row = await Client.create({ segmentId: input.segmentId ?? null, firstName: input.firstName, lastName: input.lastName,
      birthDate: input.birthDate ?? null, gender: input.gender ?? null, email: input.email ?? null,
      phone: input.phone ?? null, status: input.status ?? 'active' });
    const created = await this.findById(row.id);
    if (!created) throw new Error('Created client could not be loaded');
    return created;
  }

  async update(id: number, input: any): Promise<ClientDTO | null> {
    const row = await Client.findByPk(id);
    if (!row) return null;
    await row.update({ segmentId: input.segmentId, firstName: input.firstName, lastName: input.lastName,
      birthDate: input.birthDate, gender: input.gender, email: input.email, phone: input.phone, status: input.status });
    return this.findById(id);
  }

  async delete(id: number): Promise<boolean> {
    return (await Client.destroy({ where: { id } })) > 0;
  }

  async search(query: string): Promise<ClientDTO[]> {
    const clients = await Client.findAll({
      where: {
        [Op.or]: [
          { firstName: { [Op.iLike]: `%${query}%` } },
          { lastName: { [Op.iLike]: `%${query}%` } },
          { email: { [Op.iLike]: `%${query}%` } },
        ],
      },
      include: [{ model: Segment, as: 'segment' }],
      order: [['id', 'ASC']],
    });
    return clients.map(mapClient);
  }
}
