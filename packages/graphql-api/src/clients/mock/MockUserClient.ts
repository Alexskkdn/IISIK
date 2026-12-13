import { IUserClient } from '../interfaces/IUserClient';
import { UserDTO, RegisterInput, LoginInput } from '@bank/shared';
import { users } from './data';
import { signToken } from '../../utils/jwt';
import { getRedisClient, SESSION_TTL } from '../../utils/redis';
import { logInfo } from '../../utils/logger';
import { AppError } from '@bank/shared';
import { roles } from './data';

export class MockUserClient implements IUserClient {
  async getUser(id: number): Promise<UserDTO | null> {
    return users.find((u) => u.id === id) ?? null;
  }

  async getUsers(filter: { role?: string; status?: string }): Promise<UserDTO[]> {
    return users.filter((u) =>
      (!filter.role || u.role.name === filter.role) &&
      (!filter.status || u.status === filter.status),
    );
  }

  async createUser(input: RegisterInput): Promise<{ user: UserDTO; token: string }> {
    if (users.find((u) => u.email === input.email)) {
      throw AppError.validation(`Пользователь с email ${input.email} уже существует`);
    }
    const role = roles.find((r) => r.name === input.role) ?? roles[3]; // default 'client'
    const newUser: UserDTO = {
      id: users.length > 0 ? Math.max(...users.map((u) => u.id)) + 1 : 1,
      email: input.email,
      firstName: input.firstName,
      lastName: input.lastName,
      phone: input.phone ?? null,
      role,
      status: 'active',
      createdAt: new Date().toISOString(),
    };
    users.push(newUser);
    const token = signToken({ sub: newUser.id, email: newUser.email, role: newUser.role.name });
    await this.createSession(newUser.id, token);
    logInfo('user registered', { userId: newUser.id, email: newUser.email, role: newUser.role.name });
    return { user: newUser, token };
  }

  async login(input: LoginInput): Promise<{ user: UserDTO; token: string }> {
    const user = users.find((u) => u.email === input.email);
    if (!user) {
      throw AppError.unauthenticated('Неверный email или пароль');
    }
    // In mock mode password is not hashed; accept any non-empty password.
    if (!input.password) {
      throw AppError.unauthenticated('Неверный email или пароль');
    }
    const token = signToken({ sub: user.id, email: user.email, role: user.role.name });
    await this.createSession(user.id, token);
    logInfo('user logged in', { userId: user.id, email: user.email });
    return { user, token };
  }

  private async createSession(userId: number, token: string): Promise<void> {
    const redis = await getRedisClient();
    if (redis) {
      await redis.set(
        `session:${token}`,
        JSON.stringify({
          userId,
          role: (users.find((u) => u.id === userId) ?? { role: { name: 'client' } }).role.name,
        }),
        { EX: SESSION_TTL },
      );
    }
  }
}
