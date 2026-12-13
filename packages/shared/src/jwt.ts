import jwt from 'jsonwebtoken';
import type { JWTPayload } from './types/auth';

export function createSignToken(secret: string, expiresInSeconds: number) {
  return (payload: JWTPayload): string => {
    return jwt.sign(payload, secret, {
      expiresIn: expiresInSeconds,
      issuer: 'bank-offers-system',
    });
  };
}

export function createVerifyToken(secret: string) {
  return (token: string): { payload: JWTPayload; expired: boolean } | null => {
    try {
      const payload = jwt.verify(token, secret, {
        issuer: 'bank-offers-system',
      }) as unknown as JWTPayload;
      return { payload, expired: false };
    } catch (err: unknown) {
      if (err instanceof jwt.TokenExpiredError) {
        const payload = jwt.verify(token, secret, {
          issuer: 'bank-offers-system',
          ignoreExpiration: true,
        }) as unknown as JWTPayload;
        return { payload, expired: true };
      }
      return null;
    }
  };
}
