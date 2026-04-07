import { Response, NextFunction } from 'express';
import { verifyAccessToken } from '../utils/jwt';
import { createError } from '../utils/errors';
import { AuthRequest } from '../types';

export function authenticate(req: AuthRequest, res: Response, next: NextFunction): void {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw createError.unauthorized('Missing or invalid Authorization header');
    }

    const token = authHeader.split(' ')[1];
    const payload = verifyAccessToken(token);

    req.user = { id: payload.sub, email: payload.email };
    next();
  } catch (err: any) {
    if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
      next(createError.unauthorized('Invalid or expired token'));
    } else {
      next(err);
    }
  }
}
