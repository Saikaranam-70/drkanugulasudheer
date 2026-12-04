import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';

export interface AdminTokenPayload {
  sub: number;
  username: string;
  role: 'admin';
}

export interface AuthenticatedRequest extends Request {
  admin?: AdminTokenPayload;
}

export function getJwtSecret(): string {
  return process.env.JWT_SECRET?.trim() || 'local-dev-secret-change-in-production-9f8e7d6c5b4a';
}

export function signAdminToken(payload: AdminTokenPayload): string {
  return jwt.sign(payload, getJwtSecret(), { expiresIn: '12h' });
}

export function verifyAdminToken(token: string): AdminTokenPayload | null {
  try {
    const decoded = jwt.verify(token, getJwtSecret()) as unknown as AdminTokenPayload;
    if (decoded && decoded.role === 'admin') {
      return decoded;
    }
    return null;
  } catch {
    return null;
  }
}

export function requireAdmin(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  const bearerToken = authHeader?.startsWith('Bearer ') ? authHeader.slice(7).trim() : undefined;
  const cookieToken = req.cookies?.ks_admin_token as string | undefined;
  const token = bearerToken || cookieToken;

  if (!token) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }

  const verified = verifyAdminToken(token);
  if (!verified) {
    res.status(401).json({ error: 'Invalid or expired admin session.' });
    return;
  }

  req.admin = verified;
  next();
}
