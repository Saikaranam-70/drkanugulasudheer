import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';

export interface AdminTokenPayload {
  sub: number;
  username: string;
  role: 'admin';
}

export interface PatientTokenPayload {
  sub: number;
  email: string;
  role: 'patient';
}

export interface OnboardingTokenPayload {
  email: string;
  purpose: 'patient_onboarding';
}

export interface AuthenticatedRequest extends Request {
  admin?: AdminTokenPayload;
  patient?: PatientTokenPayload;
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

export function signPatientToken(payload: PatientTokenPayload): string {
  return jwt.sign(payload, getJwtSecret(), { expiresIn: '30d' });
}

export function verifyPatientToken(token: string): PatientTokenPayload | null {
  try {
    const decoded = jwt.verify(token, getJwtSecret()) as unknown as PatientTokenPayload;
    if (decoded && decoded.role === 'patient') {
      return decoded;
    }
    return null;
  } catch {
    return null;
  }
}

export function signOnboardingToken(email: string): string {
  const payload: OnboardingTokenPayload = { email, purpose: 'patient_onboarding' };
  return jwt.sign(payload, getJwtSecret(), { expiresIn: '20m' });
}

export function verifyOnboardingToken(token: string): OnboardingTokenPayload | null {
  try {
    const decoded = jwt.verify(token, getJwtSecret()) as unknown as OnboardingTokenPayload;
    if (decoded && decoded.purpose === 'patient_onboarding' && decoded.email) {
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

export function requirePatient(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  const bearerToken = authHeader?.startsWith('Bearer ') ? authHeader.slice(7).trim() : undefined;
  const cookieToken = req.cookies?.ks_patient_token as string | undefined;
  const token = bearerToken || cookieToken;

  if (!token) {
    res.status(401).json({ error: 'Patient authentication required.' });
    return;
  }

  const verified = verifyPatientToken(token);
  if (!verified) {
    res.status(401).json({ error: 'Invalid or expired patient session.' });
    return;
  }

  req.patient = verified;
  next();
}
