import { UserDTO } from './user';

export interface RegisterInput {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone?: string | null;
  role: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface AuthPayload {
  token: string;
  tokenType: string;
  expiresIn: number;
  user: UserDTO;
}

export interface JWTPayload {
  sub: number;
  email: string;
  role: string;
  iat?: number;
  exp?: number;
}

export interface SessionData {
  userId: number;
  email: string;
  role: string;
}

export interface TokenPair {
  accessToken: string;
  refreshToken?: string;
}

export interface AuthTokens {
  accessToken: string;
  expiresIn: number;
}
