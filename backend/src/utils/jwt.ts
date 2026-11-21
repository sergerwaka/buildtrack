import jwt from 'jsonwebtoken';
import { env } from '../config/env';

export interface AccessTokenPayload {
  sub: string;
  role: string;
  type: 'access';
}

export interface RefreshTokenPayload {
  sub: string;
  type: 'refresh';
  jti: string;
}

export interface ResetTokenPayload {
  sub: string;
  type: 'reset';
  pwdChangedAt: string | null;
}

export function signAccessToken(user: { id: string; role: { name: string } }): string {
  const payload: AccessTokenPayload = { sub: user.id, role: user.role.name, type: 'access' };
  return jwt.sign(payload, env.JWT_ACCESS_SECRET, { expiresIn: env.JWT_ACCESS_TTL as jwt.SignOptions['expiresIn'] });
}

export function signRefreshToken(userId: string, jti: string): string {
  const payload: RefreshTokenPayload = { sub: userId, type: 'refresh', jti };
  return jwt.sign(payload, env.JWT_REFRESH_SECRET, { expiresIn: env.JWT_REFRESH_TTL as jwt.SignOptions['expiresIn'] });
}

export function verifyAccessToken(token: string): AccessTokenPayload {
  return jwt.verify(token, env.JWT_ACCESS_SECRET) as AccessTokenPayload;
}

export function verifyRefreshToken(token: string): RefreshTokenPayload {
  return jwt.verify(token, env.JWT_REFRESH_SECRET) as RefreshTokenPayload;
}

export function signResetToken(userId: string, passwordChangedAt: Date | null): string {
  const payload: ResetTokenPayload = {
    sub: userId,
    type: 'reset',
    pwdChangedAt: passwordChangedAt ? passwordChangedAt.toISOString() : null,
  };
  return jwt.sign(payload, env.JWT_ACCESS_SECRET, { expiresIn: '15m' });
}

export function verifyResetToken(token: string): ResetTokenPayload {
  return jwt.verify(token, env.JWT_ACCESS_SECRET) as ResetTokenPayload;
}
