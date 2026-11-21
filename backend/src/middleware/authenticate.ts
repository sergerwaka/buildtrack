import type { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

import { prisma } from '../config/prisma';
import { verifyAccessToken } from '../utils/jwt';
import { AppError } from '../utils/AppError';

export async function authenticate(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const header = req.headers.authorization;
    let token: string | undefined;
    if (header && header.startsWith('Bearer ')) {
      token = header.slice(7);
    } else if (req.cookies && typeof req.cookies.accessToken === 'string') {
      token = req.cookies.accessToken;
    }

    if (!token) {
      throw new AppError(401, 'Authentication required', 'UNAUTHENTICATED');
    }

    let payload;
    try {
      payload = verifyAccessToken(token);
    } catch (e) {
      if (e instanceof jwt.TokenExpiredError) throw new AppError(401, 'Access token expired', 'TOKEN_EXPIRED');
      if (e instanceof jwt.JsonWebTokenError) throw new AppError(401, 'Invalid access token', 'INVALID_TOKEN');
      throw e;
    }

    if (payload.type !== 'access') {
      throw new AppError(401, 'Invalid token type', 'INVALID_TOKEN');
    }

    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
      include: { role: true, permissions: { include: { permission: true } } },
    });

    if (!user || user.deletedAt) {
      throw new AppError(401, 'User not found', 'USER_NOT_FOUND');
    }
    if (user.status !== 'ACTIVE') {
      throw new AppError(403, 'Account is not active', 'ACCOUNT_INACTIVE');
    }

    req.user = user as unknown as Express.Request['user'];
    next();
  } catch (err) {
    next(err);
  }
}
