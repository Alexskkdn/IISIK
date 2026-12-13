import { Role } from '../models/Role';
import { RoleDTO } from '@bank/shared';

export class RoleRepository {
  async findAll(): Promise<RoleDTO[]> {
    const roles = await Role.findAll({ order: [['id', 'ASC']] });
    return roles.map((r) => ({ id: r.id, name: r.name, description: r.description }));
  }

  async findById(id: number): Promise<RoleDTO | null> {
    const r = await Role.findByPk(id);
    return r ? { id: r.id, name: r.name, description: r.description } : null;
  }

  async findByName(name: string): Promise<RoleDTO | null> {
    const r = await Role.findOne({ where: { name } });
    return r ? { id: r.id, name: r.name, description: r.description } : null;
  }
}
