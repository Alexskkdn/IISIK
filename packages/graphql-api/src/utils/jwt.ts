import { createSignToken, createVerifyToken, type JWTPayload } from '@bank/shared';
import { env } from '../config/env';

export const signToken = createSignToken(env.jwtSecret, env.jwtExpiresIn);
export const verifyToken = createVerifyToken(env.jwtSecret);
export type { JWTPayload };
