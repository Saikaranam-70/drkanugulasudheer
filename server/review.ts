import { randomBytes } from 'node:crypto';
import bcrypt from 'bcryptjs';
import type { Express } from 'express';
import { requireAdmin } from './auth.js';
import type { DbClient } from './db.js';

const email = 'reviewer@plussixty.in';
const profile = {
  id: -1, email, fullName: 'Demo Reviewer', phone: '0000000000',
  age: 64, gender: 'Male', bloodGroup: 'O+', city: 'Visakhapatnam',
};

interface DemoSession {
  expires: number;
  patient: typeof profile;
  appointments: Array<Record<string, unknown>>;
}

// Review sessions never query patients, reserve clinic slots or call the payment gateway.
export function installReviewAccess(app: Express, db: DbClient) {
  const sessions = new Map<string, DemoSession>();
  const attempts = new Map<string, { count: number; expires: number }>();
  setInterval(() => {
    for (const [key, item] of sessions) if (item.expires <= Date.now()) sessions.delete(key);
    for (const [key, item] of attempts) if (item.expires <= Date.now()) attempts.delete(key);
  }, 60000).unref();

  app.put('/api/admin/reviewer', requireAdmin, async (req, res) => {
    const code = req.body?.otp;
    if (typeof code !== 'string' || !/^\d{6}$/.test(code)) {
      res.status(400).json({ error: 'A six-digit code is required.' });
      return;
    }
    try {
      const hash = await bcrypt.hash(code, 12);
      await db.run(
        'INSERT INTO site_config (key, value_json, updated_at) VALUES (?, ?, ?) ON CONFLICT (key) DO UPDATE SET value_json = excluded.value_json, updated_at = excluded.updated_at',
        ['review_access', JSON.stringify(hash), new Date().toISOString()]
      );
      sessions.clear();
      res.json({ ok: true });
    } catch {
      res.status(500).json({ error: 'Could not update review access.' });
    }
  });

  app.post(['/api/patient/auth/request-otp', '/api/patient/auth/verify-otp'], async (req, res, next) => {
    if (String(req.body?.email).trim().toLowerCase() !== email) return next();
    try {
      const row = await db.get<{value_json: string}>('SELECT value_json FROM site_config WHERE key = ?', ['review_access']);
      if (!row) {
        res.status(503).json({ error: 'Review access is awaiting setup.' });
        return;
      }
      if (req.path.endsWith('/request-otp')) {
        res.json({ ok: true, email, deliveredVia: 'reviewer_test', message: 'Enter the code supplied in Play Console.' });
        return;
      }
      const key = req.ip || 'unknown';
      const window = attempts.get(key) || { count: 0, expires: Date.now() + 300000 };
      attempts.set(key, window);
      if (++window.count > 10) {
        res.status(429).json({ error: 'Please retry in five minutes.' });
        return;
      }
      const code = req.body.otp;
      if (typeof code !== 'string' || !/^\d{6}$/.test(code) || !(await bcrypt.compare(code, JSON.parse(row.value_json)))) {
        res.status(401).json({ error: 'Incorrect verification code.' });
        return;
      }
      attempts.delete(key);
      const token = 'demo_' + randomBytes(32).toString('hex');
      sessions.set(token, { expires: Date.now() + 86400000, patient: { ...profile }, appointments: [] });
      res.json({ token, patient: profile, isNewUser: false });
    } catch {
      res.status(500).json({ error: 'Review access unavailable.' });
    }
  });

  app.use('/api', (req, res, next) => {
    const token = req.headers.authorization?.slice(7);
    if (!token?.startsWith('demo_')) return next();
    const session = sessions.get(token);
    if (!session || session.expires <= Date.now()) {
      res.status(401).json({ error: 'Please sign in again.' });
      return;
    }
    if (req.method === 'GET' && !req.path.startsWith('/patient/')) return next();
    const route = req.method + ' ' + req.path;
    if (route === 'DELETE /patient/me') {
      sessions.delete(token);
      res.json({ status: 'deleted' });
    } else if (route === 'GET /patient/me' || route === 'PUT /patient/me') {
      if (req.method === 'PUT') {
        for (const field of ['fullName', 'phone', 'city', 'gender', 'bloodGroup'] as const) {
          if (typeof req.body[field] === 'string') session.patient[field] = req.body[field].slice(0, 100);
        }
        if (Number.isInteger(req.body.age)) session.patient.age = req.body.age;
      }
      res.json({ patient: session.patient });
    } else if (route === 'GET /patient/notifications') {
      res.json({ notifications: [], unreadCount: 0 });
    } else if (route === 'GET /patient/appointments') {
      res.json({ appointments: session.appointments });
    } else if (route === 'POST /appointments') {
      const { consultationType, appointmentDate, timeSlot } = req.body;
      const appointment = {
        consultationType, appointmentDate, timeSlot, patientName: profile.fullName,
        patientEmail: email, bookingRef: 'DEMO-' + randomBytes(4).toString('hex'),
        status: 'confirmed', paymentStatus: 'unpaid', createdAt: new Date().toISOString(),
      };
      session.appointments.unshift(appointment);
      session.appointments.length = Math.min(session.appointments.length, 20);
      res.status(201).json({ appointment });
    } else if (req.method === 'PATCH' && /^\/patient\/appointments\/DEMO-\w+\/cancel$/.test(req.path)) {
      const visit = session.appointments.find(a => a.bookingRef === req.path.split('/')[3]);
      if (visit) visit.status = 'cancelled';
      res.json({ status: 'cancelled' });
    } else {
      res.status(403).json({ error: 'Live transactions are unavailable in a demo session.' });
    }
  });
}
