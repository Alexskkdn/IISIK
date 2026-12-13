import { User } from '../models/User';
import { Role } from '../models/Role';
import { UserDTO } from '@bank/shared';
import * as bcrypt from 'bcryptjs';

function toDTO(u: User): UserDTO {
  const role = (u as any).role as Role | undefined;
  return {
    id: u.id,
    email: u.email,
    firstName: u.firstName,
    lastName: u.lastName,
    phone: u.phone,
    role: role ? { id: role.id, name: role.name, description: role.description } : { id: u.roleId, name: 'unknown', description: null },
    status: u.status,
    createdAt: u.createdAt.toISOString(),
  };
}

export class UserRepository {
  async findById(id: number): Promise<UserDTO | null> {
    const u = await User.findByPk(id, { include: [{ model: Role, as: 'role' }] });
    return u ? toDTO(u) : null;
  }

  async findByEmail(email: string): Promise<UserDTO | null> {
    const u = await User.findOne({ where: { email }, include: [{ model: Role, as: 'role' }] });
    return u ? toDTO(u) : null;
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
    return toDTO(u as any);
  }

  async findPasswordHash(email: string): Promise<string | null> {
    const u = await User.findOne({ where: { email } });
    return u?.passwordHash ?? null;
  }

  async verifyPassword(plainPassword: string, storedHash: string): Promise<boolean> {
    return bcrypt.compare(plainPassword, storedHash);
  }

  async hashPassword(plainPassword: string): Promise<string> {
    return bcrypt.hash(plainPassword, 10);
  }
}
