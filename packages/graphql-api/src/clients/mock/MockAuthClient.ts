import { IAuthClient } from '../interfaces/IAuthClient';
import { UserDTO, AuthPayload } from '@bank/shared';
import { users, roles } from './data';
import { signToken } from '../../utils/jwt';
import { getRedisClient, isRedisConnected, SESSION_TTL } from '../../utils/redis';
import { logInfo } from '../../utils/logger';
import { AppError } from '@bank/shared';
import * as bcrypt from 'bcryptjs';

function toAuthPayload(user: UserDTO, token: string): AuthPayload {
  return {
    token,
    tokenType: 'Bearer',
    expiresIn: Number(process.env.JWT_EXPIRES_IN ?? 3600),
    user,
  };
}

export class MockAuthClient implements IAuthClient {
  async registerUser(input: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    phone?: string | null;
  }): Promise<AuthPayload> {
    const email = input.email.trim().toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(email) || input.password.length < 8 || !input.firstName || !input.lastName) {
      throw AppError.validation('Укажите корректный email, имя, фамилию и пароль не короче 8 символов');
    }
    if (users.find((u) => u.email.toLowerCase() === email)) {
      throw AppError.validation(`Пользователь с email ${input.email} уже существует`);
    }
    // Public registration always assigns the client role; role is never user-controlled.
    const role = roles.find((r) => r.name === 'client') ?? roles[roles.length - 1];
    const passwordHash = await bcrypt.hash(input.password, 10);
    const newUser: UserDTO = {
      id: users.length > 0 ? Math.max(...users.map((u) => u.id)) + 1 : 1,
      email,
      firstName: input.firstName,
      lastName: input.lastName,
      phone: input.phone ?? null,
      role,
      status: 'active',
      createdAt: new Date().toISOString(),
      passwordHash,
    };
    users.push(newUser);
    const token = signToken({ sub: newUser.id, email: newUser.email, role: newUser.role.name });
    await this.createSession(newUser.id, token);
    logInfo('user registered via auth client', { userId: newUser.id, email: newUser.email, role: newUser.role.name });
    return toAuthPayload(newUser, token);
  }

  async login(input: { email: string; password: string }): Promise<AuthPayload> {
    const user = users.find((u) => u.email.toLowerCase() === input.email.trim().toLowerCase());
    if (!user) {
      throw AppError.unauthenticated('Неверный email или пароль');
    }
    if (!input.password) {
      throw AppError.unauthenticated('Неверный email или пароль');
    }
    const passwordValid = await bcrypt.compare(input.password, user.passwordHash ?? '');
    if (!passwordValid) {
      throw AppError.unauthenticated('Неверный email или пароль');
    }
    const token = signToken({ sub: user.id, email: user.email, role: user.role.name });
    await this.createSession(user.id, token);
    logInfo('user logged in via auth client', { userId: user.id, email: user.email });
    return toAuthPayload(user, token);
  }

  private async createSession(userId: number, token: string): Promise<void> {
    const redis = await getRedisClient();
    if (!redis || !isRedisConnected()) throw new AppError('UNAVAILABLE', 'Redis is required to establish an authenticated session', undefined, 503);
    const u = users.find((x) => x.id === userId);
    await redis.set(`session:${token}`, JSON.stringify({ userId, role: u?.role.name ?? 'client' }), { EX: SESSION_TTL });
  }
}
