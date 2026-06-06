import type { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { UnauthorizedError } from '../errors/index.js';

interface JwtPayload {
  userId: string;
  email: string;
}

/**
 * JWT authentication middleware.
 * Verifies the Authorization: Bearer <token> header.
 * Attaches userId and email to req.
 */
export function authMiddleware(req: Request, _res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new UnauthorizedError('Missing or invalid authorization header');
  }

  const token = authHeader.split(' ')[1];
  if (!token) {
    throw new UnauthorizedError('Token not provided');
  }

  try {
    const secret = process.env['JWT_SECRET'] || 'fallback-secret';
    const decoded = jwt.verify(token, secret) as JwtPayload;
    (req as any).userId = decoded.userId;
    (req as any).userEmail = decoded.email;
    next();
  } catch {
    throw new UnauthorizedError('Invalid or expired token');
  }
}
