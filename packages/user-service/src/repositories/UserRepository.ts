import * as bcrypt from 'bcryptjs';
import { User } from '../models/User';
import { Role } from '../models/Role';
import { UserDTO } from '@bank/shared';

function toDTO(u: User): UserDTO {
  const role = (u as any).role as Role | undefined;
  return {
    id: u.id,
    email: u.email,
    firstName: u.firstName,
    lastName: u.lastName,
    phone: u.phone,
    role: role
      ? { id: role.id, name: role.name, description: role.description }
      : { id: u.roleId, name: 'unknown', description: null },
    status: u.status,
    createdAt: u.createdAt.toISOString(),
  };
}

export class UserRepository {
  async findById(id: number): Promise<UserDTO | null> {
    const u = await User.findByPk(id, { include: [{ model: Role, as: 'role' }] });
    return u ? toDTO(u) : null;
  }

  async findAll(filter: { role?: string; status?: string }): Promise<UserDTO[]> {
    const where: Record<string, unknown> = {};
    if (filter.status) where.status = filter.status;

    const users = await User.findAll({
      where,
      include: [{ model: Role, as: 'role' }],
      order: [['id', 'ASC']],
    });

    return users
      .map((u) => toDTO(u))
      .filter((u) => (filter.role ? u.role.name === filter.role : true));
  }

  async findByEmail(email: string): Promise<UserDTO | null> {
    const u = await User.findOne({ where: { email }, include: [{ model: Role, as: 'role' }] });
    return u ? toDTO(u) : null;
  }

  async hashPassword(password: string): Promise<string> { return bcrypt.hash(password, 10); }
  async verifyPassword(password: string, hash: string): Promise<boolean> { return bcrypt.compare(password, hash); }

  async findPasswordHash(email: string): Promise<string | null> {
    const user = await User.findOne({ where: { email } });
    return user?.passwordHash ?? null;
  }

  async create(data: {
    role_id: number; email: string; password_hash: string; first_name: string;
    last_name: string; phone?: string; status?: string;
  }): Promise<UserDTO> {
    const u = await User.create({
      role_id: data.role_id, email: data.email, password_hash: data.password_hash,
      first_name: data.first_name, last_name: data.last_name, phone: data.phone ?? null,
      status: data.status ?? 'active',
    });
    await u.reload({ include: [{ model: Role, as: 'role' }] });
    return toDTO(u as any);
  }

  async update(id: number, data: {
    email?: string; firstName?: string; lastName?: string; phone?: string; status?: string;
  }): Promise<UserDTO> {
    const u = await User.findByPk(id);
    if (!u) throw new Error(`User with id=${id} not found`);
    await u.update({
      email: data.email ?? u.email, firstName: data.firstName ?? u.firstName,
      lastName: data.lastName ?? u.lastName, phone: data.phone ?? u.phone,
      status: data.status ?? u.status,
    });
    await u.reload({ include: [{ model: Role, as: 'role' }] });
    return toDTO(u as any);
  }
}
