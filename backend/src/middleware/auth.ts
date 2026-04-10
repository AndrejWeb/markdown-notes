import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';

export interface AuthRequest extends Request {
  user?: { id: string; email: string };
}

function extractToken(req: Request): string | null {
  // Try Authorization header first
  const header = req.headers.authorization;
  if (header && header.startsWith('Bearer ')) {
    return header.split(' ')[1];
  }
  // Fall back to httpOnly cookie
  const cookieHeader = req.headers.cookie;
  if (cookieHeader) {
    const match = cookieHeader.split(';').find(c => c.trim().startsWith('auth_token='));
    if (match) {
      return match.split('=')[1].trim();
    }
  }
  return null;
}

export function auth(req: AuthRequest, _res: Response, next: NextFunction): void {
  const token = extractToken(req);
  if (!token) {
    const err: any = new Error('Authentication required');
    err.statusCode = 401;
    throw err;
  }

  try {
    const decoded = jwt.verify(token, env.JWT_SECRET) as { id: string; email: string };
    req.user = { id: decoded.id, email: decoded.email };
    next();
  } catch {
    const err: any = new Error('Invalid or expired token');
    err.statusCode = 401;
    throw err;
  }
}
