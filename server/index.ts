import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import bcrypt from 'bcryptjs';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { z } from 'zod';
import {
  AuthenticatedRequest,
  requireAdmin,
  requirePatient,
  signAdminToken,
  signOnboardingToken,
  signPatientToken,
  verifyAdminToken,
  verifyOnboardingToken,
} from './auth.js';
import {
  ConsultationMode,
  getAvailabilityForDate,
  getCalendarMonthStatus,
  getTodayIST,
} from './availability.js';
import { createDatabase, DbClient, initSchema } from './db.js';
import { sendAdminPasswordResetEmail, sendPatientOtpEmail } from './mailer.js';
import { seedDatabase } from './seedData.js';
import { installReviewAccess } from './review.js';
import { attachVideoSignaling } from './signaling.js';

const PORT = Number(process.env.PORT || 4000);

function generateBookingRef(): string {
  const year = new Date().getFullYear();
  const code = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `KS-${year}-${code}`;
}

function generateRoomCode(): string {
  return `ks-${crypto.randomBytes(4).toString('hex')}`;
}

function generateSecretToken(): string {
  return crypto.randomBytes(16).toString('hex');
}

function getRazorpayCredentials(): { keyId: string; keySecret: string } {
  return {
    keyId: process.env.RAZORPAY_KEY_ID?.trim() || '',
    keySecret: process.env.RAZORPAY_KEY_SECRET?.trim() || '',
  };
}

function parseFeeInr(raw: string | undefined, fallbackInr: number): number {
  const txt = (raw || '').trim();
  if (!txt) return fallbackInr;
  if (/^free$/i.test(txt)) return 0;
  const digits = txt.replace(/[^0-9]/g, '');
  if (!digits) return fallbackInr;
  const n = Number(digits);
  return Number.isFinite(n) ? Math.max(0, Math.min(n, 100000)) : fallbackInr;
}

async function resolvePaymentConfig(db: DbClient) {
  const { keyId, keySecret } = getRazorpayCredentials();
  const fallback = Number(process.env.RAZORPAY_DEFAULT_FEE_INR || 500);
  const safeFallback = Number.isFinite(fallback) && fallback >= 0 ? fallback : 500;

  let inPersonRaw = '';
  let videoRaw = '';
  let clinicName = 'Plus Sixty — Dr. Kanugula Sudheer Clinic';
  try {
    const row = await db.get<{ value_json: string }>('SELECT value_json FROM site_config WHERE key = ?', ['main']);
    if (row?.value_json) {
      const cfg = JSON.parse(row.value_json);
      inPersonRaw = String(cfg?.clinic?.consultationFeeInPerson || '');
      videoRaw = String(cfg?.clinic?.consultationFeeVideo || '');
      if (cfg?.clinic?.clinicName) clinicName = String(cfg.clinic.clinicName);
    }
  } catch {
    // Use fallback defaults
  }

  const inPersonFeeInr = parseFeeInr(inPersonRaw, 700);
  const videoFeeInr = parseFeeInr(videoRaw, safeFallback);
  const enabled = Boolean(keyId && keySecret);
  const mode = !enabled ? 'disabled' : keyId.startsWith('rzp_live_') ? 'live' : 'test';

  return {
    enabled,
    mode,
    keyId: enabled ? keyId : null,
    currency: 'INR' as const,
    inPersonFeeInr,
    videoFeeInr,
    clinicName,
  };
}

function verifyRazorpayHmac(orderId: string, paymentId: string, signature: string, keySecret: string): boolean {
  const cleanOrder = orderId.trim();
  const cleanPay = paymentId.trim();
  const cleanSig = signature.trim().toLowerCase();
  if (!cleanOrder || !cleanPay || cleanSig.length < 10) return false;
  const expected = crypto
    .createHmac('sha256', keySecret)
    .update(`${cleanOrder}|${cleanPay}`)
    .digest('hex')
    .toLowerCase();
  const a = Buffer.from(expected, 'utf8');
  const b = Buffer.from(cleanSig, 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

async function verifyRazorpayPaymentViaApi(params: {
  orderId: string;
  paymentId: string;
  expectedAmountPaise: number;
  keyId: string;
  keySecret: string;
}): Promise<{ ok: boolean; reason?: string }> {
  try {
    const auth = Buffer.from(`${params.keyId}:${params.keySecret}`).toString('base64');
    const res = await fetch(
      `https://api.razorpay.com/v1/payments/${encodeURIComponent(params.paymentId.trim())}`,
      {
        headers: {
          Authorization: `Basic ${auth}`,
        },
      }
    );
    if (!res.ok) {
      return { ok: false, reason: `Razorpay API lookup failed (${res.status})` };
    }
    const p = (await res.json().catch(() => ({}))) as {
      id?: string;
      order_id?: string;
      status?: string;
      amount?: number;
      currency?: string;
    };
    if (p.id !== params.paymentId.trim()) {
      return { ok: false, reason: 'Payment ID mismatch with Razorpay record.' };
    }
    if (p.order_id !== params.orderId.trim()) {
      return { ok: false, reason: 'Order ID mismatch with Razorpay payment.' };
    }
    if (p.currency !== 'INR' || Number(p.amount || 0) < params.expectedAmountPaise) {
      return { ok: false, reason: 'Paid amount or currency does not match consultation fee.' };
    }
    if (p.status !== 'captured' && p.status !== 'authorized') {
      return { ok: false, reason: `Payment status is ${p.status || 'unknown'}, not paid.` };
    }
    return { ok: true };
  } catch {
    return { ok: false, reason: 'Unable to reach Razorpay verification API.' };
  }
}

async function triggerRazorpayRefund(paymentId: string, amount?: number): Promise<'refunded' | 'refund_pending'> {
  const { keyId, keySecret } = getRazorpayCredentials();
  if (!keyId || !keySecret || !paymentId) return 'refund_pending';
  try {
    const auth = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
    const res = await fetch(`https://api.razorpay.com/v1/payments/${encodeURIComponent(paymentId)}/refund`, {
      method: 'POST',
      headers: {
        Authorization: `Basic ${auth}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ speed: 'normal', amount }),
    });
    return res.ok ? 'refunded' : 'refund_pending';
  } catch {
    return 'refund_pending';
  }
}

async function createPatientNotification(
  db: DbClient,
  params: {
    patientEmail?: string;
    patientPhone?: string;
    bookingRef?: string;
    category: 'booking' | 'status_update' | 'video_room' | 'reminder' | 'general';
    title: string;
    body: string;
    actionTab?: 'visits' | 'book' | 'health' | 'home';
  }
) {
  try {
    const email = (params.patientEmail || '').trim().toLowerCase();
    const phone = (params.patientPhone || '').trim();
    if (!email && !phone) return;
    await db.run(
      `INSERT INTO patient_notifications
       (patient_email, patient_phone, booking_ref, category, title, body, action_tab, is_read, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?)`,
      [
        email,
        phone,
        params.bookingRef || '',
        params.category,
        params.title,
        params.body,
        params.actionTab || 'visits',
        new Date().toISOString(),
      ]
    );
  } catch {
    // Non-blocking notification insert
  }
}

async function main() {
  const db = await createDatabase();
  await initSchema(db);
  await seedDatabase(db);

  const app = express();
  app.set('trust proxy', 1);
  app.use(
    helmet({
      contentSecurityPolicy: false,
    })
  );
  app.use(
    cors({
      origin: true,
      credentials: true,
    })
  );
  app.use(express.json({ limit: '2mb' }));
  app.use(cookieParser());
  installReviewAccess(app, db);

  // Health check
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, timestamp: new Date().toISOString() });
  });

  // ==========================================
  // PUBLIC CONFIG & CONTENT ENDPOINTS
  // ==========================================
  app.get('/api/public/config', async (_req, res) => {
    try {
      const row = await db.get<{ value_json: string }>('SELECT value_json FROM site_config WHERE key = ?', ['main']);
      const config = row ? JSON.parse(row.value_json) : {};
      res.json({ config });
    } catch (err) {
      res.status(500).json({ error: 'Failed to load site configuration.' });
    }
  });

  app.get('/api/public/articles', async (req, res) => {
    try {
      const category = (req.query.category as string | undefined)?.trim();
      const search = (req.query.search as string | undefined)?.trim().toLowerCase();

      const rows = await db.all<{
        id: number;
        slug: string;
        title: string;
        category: string;
        summary: string;
        content: string;
        image_url: string;
        read_time: string;
        featured: number;
        published: number;
        review_status: string;
        created_at: string;
        updated_at: string;
      }>('SELECT * FROM health_articles WHERE published = 1 ORDER BY featured DESC, id ASC');

      const filtered = rows.filter((a) => {
        if (category && category !== 'All' && a.category.toLowerCase() !== category.toLowerCase()) {
          return false;
        }
        if (search) {
          const hay = `${a.title} ${a.category} ${a.summary} ${a.content}`.toLowerCase();
          if (!hay.includes(search)) return false;
        }
        return true;
      });

      res.json({
        articles: filtered.map((a) => ({
          id: a.id,
          slug: a.slug,
          title: a.title,
          category: a.category,
          summary: a.summary,
          content: a.content,
          imageUrl: a.image_url,
          readTime: a.read_time,
          featured: Boolean(a.featured),
          published: Boolean(a.published),
          reviewStatus: a.review_status,
          createdAt: a.created_at,
          updatedAt: a.updated_at,
        })),
      });
    } catch {
      res.status(500).json({ error: 'Failed to fetch health articles.' });
    }
  });

  app.get('/api/public/articles/:slug', async (req, res) => {
    try {
      const row = await db.get<Record<string, unknown>>(
        'SELECT * FROM health_articles WHERE slug = ? AND published = 1',
        [req.params.slug]
      );
      if (!row) {
        res.status(404).json({ error: 'Article not found.' });
        return;
      }
      const related = await db.all<Record<string, unknown>>(
        'SELECT * FROM health_articles WHERE published = 1 AND slug != ? ORDER BY featured DESC, id ASC LIMIT 3',
        [req.params.slug]
      );
      res.json({
        article: {
          id: row.id,
          slug: row.slug,
          title: row.title,
          category: row.category,
          summary: row.summary,
          content: row.content,
          imageUrl: row.image_url,
          readTime: row.read_time,
          featured: Boolean(row.featured),
          reviewStatus: row.review_status,
          createdAt: row.created_at,
        },
        related: related.map((a) => ({
          id: a.id,
          slug: a.slug,
          title: a.title,
          category: a.category,
          summary: a.summary,
          imageUrl: a.image_url,
          readTime: a.read_time,
        })),
      });
    } catch {
      res.status(500).json({ error: 'Failed to load article.' });
    }
  });

  // ==========================================
  // AVAILABILITY & APPOINTMENT BOOKING
  // ==========================================
  app.get('/api/appointments/calendar-month', async (req, res) => {
    try {
      const month = (req.query.month as string | undefined)?.trim();
      const type = (req.query.type as string | undefined)?.trim() as ConsultationMode;
      if (!month || !/^\d{4}-\d{2}$/.test(month)) {
        res.status(400).json({ error: 'Valid month (YYYY-MM) is required.' });
        return;
      }
      if (type !== 'in_person' && type !== 'online_video') {
        res.status(400).json({ error: 'Valid consultation type is required.' });
        return;
      }
      const result = await getCalendarMonthStatus(db, month, type);
      res.json(result);
    } catch {
      res.status(500).json({ error: 'Failed to fetch monthly calendar.' });
    }
  });

  app.get('/api/appointments/availability', async (req, res) => {
    try {
      const date = (req.query.date as string | undefined)?.trim();
      const type = (req.query.type as string | undefined)?.trim() as ConsultationMode;
      if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        res.status(400).json({ error: 'Valid date (YYYY-MM-DD) is required.' });
        return;
      }
      if (type !== 'in_person' && type !== 'online_video') {
        res.status(400).json({ error: 'Valid consultation type is required.' });
        return;
      }
      const result = await getAvailabilityForDate(db, date, type);
      res.json(result);
    } catch {
      res.status(500).json({ error: 'Failed to fetch slot availability.' });
    }
  });

  const createAppointmentSchema = z.object({
    consultationType: z.enum(['in_person', 'online_video']),
    appointmentDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    timeSlot: z.string().regex(/^\d{2}:\d{2}$/),
    patientName: z.string().trim().min(2).max(100),
    patientPhone: z.string().trim().regex(/^[0-9+\-\s]{10,15}$/, 'Enter a valid 10-digit mobile number'),
    patientEmail: z.string().trim().email().optional().or(z.literal('')),
    patientAge: z.coerce.number().int().min(0).max(120),
    patientGender: z.enum(['Male', 'Female', 'Other', 'Prefer not to say']),
    reason: z.string().trim().min(3).max(500),
    visitType: z.enum(['First Visit', 'Follow-up']),
  });

  async function createVerifiedAppointment(params: {
    consultationType: 'in_person' | 'online_video';
    appointmentDate: string;
    timeSlot: string;
    patientName: string;
    patientPhone: string;
    patientEmail?: string;
    patientAge: number;
    patientGender: string;
    reason: string;
    visitType: string;
    paymentStatus: 'unpaid' | 'paid' | 'not_required';
    paymentAmountInr: number;
    razorpayOrderId?: string;
    razorpayPaymentId?: string;
    razorpaySignature?: string;
  }) {
    const bookingRef = generateBookingRef();
    const now = new Date().toISOString();
    const isOnline = params.consultationType === 'online_video';
    const isPaid = params.paymentStatus === 'paid';
    const initialStatus: 'confirmed' | 'pending' = isPaid ? 'confirmed' : 'pending';
    const roomCode = isOnline ? generateRoomCode() : '';
    const patientToken = isOnline ? generateSecretToken() : '';
    const roomStatus = isOnline ? (isPaid ? 'ready' : 'pending_approval') : 'not_applicable';

    await db.run(
      `INSERT INTO appointments
       (booking_ref, consultation_type, appointment_date, time_slot, patient_name, patient_phone, patient_email, patient_age, patient_gender, reason, visit_type, status, notes, video_room_code, video_patient_token, video_room_status, payment_status, payment_amount_inr, razorpay_order_id, razorpay_payment_id, razorpay_signature, created_at, updated_at, refund_policy_version)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 2)`,
      [
        bookingRef,
        params.consultationType,
        params.appointmentDate,
        params.timeSlot,
        params.patientName,
        params.patientPhone,
        params.patientEmail || '',
        params.patientAge,
        params.patientGender,
        params.reason,
        params.visitType,
        initialStatus,
        '',
        roomCode,
        patientToken,
        roomStatus,
        params.paymentStatus,
        params.paymentAmountInr,
        params.razorpayOrderId || '',
        params.razorpayPaymentId || '',
        params.razorpaySignature || '',
        now,
        now,
      ]
    );

    const lookupSig = crypto
      .createHmac('sha256', process.env.JWT_SECRET || 'local-dev-secret-change-in-production-9f8e7d6c5b4a')
      .update(`${bookingRef}:${params.patientPhone}`)
      .digest('hex')
      .slice(0, 24);

    const modeLabel = isOnline ? 'video consultation' : 'clinic appointment';
    await createPatientNotification(db, {
      patientEmail: params.patientEmail,
      patientPhone: params.patientPhone,
      bookingRef,
      category: 'booking',
      title: isPaid ? 'Payment Confirmed — Appointment Booked' : 'Appointment Request Received',
      body: isPaid
        ? `Payment of ₹${params.paymentAmountInr} confirmed. Your ${modeLabel} (${bookingRef}) on ${params.appointmentDate} at ${params.timeSlot} is booked.`
        : `Your ${modeLabel} (${bookingRef}) on ${params.appointmentDate} at ${params.timeSlot} is pending clinic confirmation.`,
      actionTab: 'visits',
    });

    return {
      bookingRef,
      consultationType: params.consultationType,
      appointmentDate: params.appointmentDate,
      timeSlot: params.timeSlot,
      patientName: params.patientName,
      patientPhone: params.patientPhone,
      patientEmail: params.patientEmail || '',
      patientAge: params.patientAge,
      patientGender: params.patientGender,
      reason: params.reason,
      visitType: params.visitType,
      status: initialStatus,
      videoRoomStatus: roomStatus,
      videoRoomCode: isOnline && isPaid ? roomCode : undefined,
      videoPatientToken: isOnline && isPaid ? patientToken : undefined,
      paymentStatus: params.paymentStatus,
      paymentAmountInr: params.paymentAmountInr,
      razorpayOrderId: params.razorpayOrderId || '',
      razorpayPaymentId: params.razorpayPaymentId || '',
      lookupSig,
    };
  }

  app.get('/api/payments/config', async (_req, res) => {
    try {
      const cfg = await resolvePaymentConfig(db);
      res.json(cfg);
    } catch {
      res.status(500).json({ error: 'Unable to load payment configuration.' });
    }
  });

  app.post('/api/payments/create-order', async (req, res) => {
    try {
      const schema = z.object({
        consultationType: z.enum(['in_person', 'online_video']),
        appointmentDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
        timeSlot: z.string().regex(/^\d{2}:\d{2}$/),
        patientName: z.string().trim().min(2).max(100),
        patientPhone: z.string().trim().regex(/^[0-9+\-\s]{10,15}$/, 'Enter a valid 10-digit mobile number'),
        patientEmail: z.string().trim().email().optional().or(z.literal('')),
      });
      const parsed = schema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid order details.' });
        return;
      }

      const data = parsed.data;
      const availability = await getAvailabilityForDate(db, data.appointmentDate, data.consultationType);
      const matchingSlot = availability.slots.find((s) => s.time === data.timeSlot);
      if (!matchingSlot || !matchingSlot.available) {
        res.status(409).json({ error: 'Selected time slot is no longer available. Please choose another slot.' });
        return;
      }

      const conflict = await db.get<{ id: number }>(
        "SELECT id FROM appointments WHERE appointment_date = ? AND time_slot = ? AND consultation_type = ? AND status NOT IN ('cancelled', 'rejected')",
        [data.appointmentDate, data.timeSlot, data.consultationType]
      );
      if (conflict) {
        res.status(409).json({ error: 'This time slot was just booked by another patient. Please pick another time.' });
        return;
      }

      const payCfg = await resolvePaymentConfig(db);
      const { keyId, keySecret } = getRazorpayCredentials();
      if (!payCfg.enabled || !keyId || !keySecret) {
        res.status(503).json({
          error: 'Razorpay credentials (RAZORPAY_KEY_ID & RAZORPAY_KEY_SECRET) are not configured on the server yet.',
        });
        return;
      }

      const amountInr = data.consultationType === 'online_video' ? payCfg.videoFeeInr : payCfg.inPersonFeeInr;
      if (amountInr <= 0) {
        res.status(400).json({ error: 'No online pre-payment fee configured for this consultation type.' });
        return;
      }

      const amountPaise = Math.round(amountInr * 100);
      const receipt = `ks_${Date.now()}_${crypto.randomBytes(2).toString('hex')}`;
      const authHeader = Buffer.from(`${keyId}:${keySecret}`).toString('base64');

      const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
        method: 'POST',
        headers: {
          Authorization: `Basic ${authHeader}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: amountPaise,
          currency: 'INR',
          receipt,
          notes: {
            consultationType: data.consultationType,
            appointmentDate: data.appointmentDate,
            timeSlot: data.timeSlot,
            patientPhone: data.patientPhone,
          },
        }),
      });

      const rzpJson = (await rzpRes.json().catch(() => ({}))) as {
        id?: string;
        amount?: number;
        currency?: string;
        error?: { description?: string };
      };

      if (!rzpRes.ok || !rzpJson.id) {
        res.status(502).json({
          error: rzpJson.error?.description || 'Unable to initiate Razorpay payment order.',
        });
        return;
      }

      await db.run(
        `INSERT INTO payment_orders
         (order_id, consultation_type, appointment_date, time_slot, patient_name, patient_phone, patient_email, amount_paise, currency, status, payment_id, booking_ref, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'created', '', '', ?)`,
        [
          rzpJson.id,
          data.consultationType,
          data.appointmentDate,
          data.timeSlot,
          data.patientName,
          data.patientPhone,
          data.patientEmail || '',
          amountPaise,
          'INR',
          new Date().toISOString(),
        ]
      );

      res.json({
        orderId: rzpJson.id,
        amountPaise: rzpJson.amount || amountPaise,
        amountInr,
        currency: rzpJson.currency || 'INR',
        keyId,
        clinicName: payCfg.clinicName,
        mode: payCfg.mode,
      });
    } catch {
      res.status(500).json({ error: 'Unable to create Razorpay order right now.' });
    }
  });

  app.post('/api/payments/verify-and-book', async (req, res) => {
    try {
      const schema = createAppointmentSchema.extend({
        razorpayOrderId: z.string().trim().min(5),
        razorpayPaymentId: z.string().trim().min(5),
        razorpaySignature: z.string().trim().optional().default(''),
      });

      const parsed = schema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid payment verification details.' });
        return;
      }

      const data = parsed.data;
      const { keyId, keySecret } = getRazorpayCredentials();
      if (!keyId || !keySecret) {
        res.status(503).json({ error: 'Razorpay key secret is not configured on the server.' });
        return;
      }

      const orderRow = await db.get<Record<string, unknown>>(
        'SELECT * FROM payment_orders WHERE order_id = ?',
        [data.razorpayOrderId]
      );
      const payCfg = await resolvePaymentConfig(db);
      const expectedInr = data.consultationType === 'online_video' ? payCfg.videoFeeInr : payCfg.inPersonFeeInr;
      const expectedPaise = orderRow ? Number(orderRow.amount_paise || 0) : Math.round(expectedInr * 100);

      const validSig = verifyRazorpayHmac(
        data.razorpayOrderId,
        data.razorpayPaymentId,
        data.razorpaySignature,
        keySecret
      );
      if (!validSig) {
        console.warn(
          `[Razorpay] HMAC verification mismatch for order=${data.razorpayOrderId}, payment=${data.razorpayPaymentId}; verifying via Razorpay API.`
        );
        const apiVerify = await verifyRazorpayPaymentViaApi({
          orderId: data.razorpayOrderId,
          paymentId: data.razorpayPaymentId,
          expectedAmountPaise: expectedPaise,
          keyId,
          keySecret,
        });
        if (!apiVerify.ok) {
          res.status(400).json({ error: apiVerify.reason || 'Payment signature verification failed.' });
          return;
        }
      }

      // Idempotency check so client retries never duplicate bookings
      if (orderRow?.booking_ref) {
        const existingAppt = await db.get<Record<string, unknown>>(
          'SELECT * FROM appointments WHERE booking_ref = ?',
          [String(orderRow.booking_ref)]
        );
        if (existingAppt) {
          const lookupSig = crypto
            .createHmac('sha256', process.env.JWT_SECRET || 'local-dev-secret-change-in-production-9f8e7d6c5b4a')
            .update(`${existingAppt.booking_ref}:${existingAppt.patient_phone}`)
            .digest('hex')
            .slice(0, 24);
          res.json({
            appointment: {
              bookingRef: existingAppt.booking_ref,
              consultationType: existingAppt.consultation_type,
              appointmentDate: existingAppt.appointment_date,
              timeSlot: existingAppt.time_slot,
              patientName: existingAppt.patient_name,
              patientPhone: existingAppt.patient_phone,
              patientEmail: existingAppt.patient_email,
              patientAge: existingAppt.patient_age,
              patientGender: existingAppt.patient_gender,
              reason: existingAppt.reason,
              visitType: existingAppt.visit_type,
              status: existingAppt.status,
              videoRoomStatus: existingAppt.video_room_status,
              paymentStatus: existingAppt.payment_status,
              paymentAmountInr: Number(existingAppt.payment_amount_inr || 0),
              razorpayOrderId: existingAppt.razorpay_order_id,
              razorpayPaymentId: existingAppt.razorpay_payment_id,
              lookupSig,
            },
          });
          return;
        }
      }

      const conflict = await db.get<{ id: number }>(
        "SELECT id FROM appointments WHERE appointment_date = ? AND time_slot = ? AND consultation_type = ? AND status NOT IN ('cancelled', 'rejected')",
        [data.appointmentDate, data.timeSlot, data.consultationType]
      );
      if (conflict) {
        await triggerRazorpayRefund(data.razorpayPaymentId);
        res.status(409).json({
          error: 'This slot was taken during payment. A refund has been initiated to your original payment method.',
        });
        return;
      }

      const amountInr = orderRow ? Math.round(Number(orderRow.amount_paise || 0) / 100) : expectedInr;

      const appointment = await createVerifiedAppointment({
        ...data,
        paymentStatus: 'paid',
        paymentAmountInr: amountInr,
        razorpayOrderId: data.razorpayOrderId,
        razorpayPaymentId: data.razorpayPaymentId,
        razorpaySignature: data.razorpaySignature,
      });

      await db.run(
        "UPDATE payment_orders SET status = 'booked', payment_id = ?, booking_ref = ? WHERE order_id = ?",
        [data.razorpayPaymentId, appointment.bookingRef, data.razorpayOrderId]
      );

      res.status(201).json({ appointment });
    } catch {
      res.status(500).json({ error: 'Unable to verify payment and complete booking.' });
    }
  });

  app.post('/api/appointments', async (req, res) => {
    try {
      const parsed = createAppointmentSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          error: parsed.error.issues[0]?.message || 'Invalid appointment details.',
          issues: parsed.error.issues,
        });
        return;
      }

      const data = parsed.data;
      const payCfg = await resolvePaymentConfig(db);
      const requiredFee = data.consultationType === 'online_video' ? payCfg.videoFeeInr : payCfg.inPersonFeeInr;
      if (payCfg.enabled && requiredFee > 0) {
        res.status(402).json({
          error: `Online pre-payment of ₹${requiredFee} via Razorpay is required to book this slot.`,
        });
        return;
      }

      const availability = await getAvailabilityForDate(db, data.appointmentDate, data.consultationType);
      const matchingSlot = availability.slots.find((s) => s.time === data.timeSlot);

      if (!matchingSlot || !matchingSlot.available) {
        res.status(409).json({
          error: 'The selected time slot is no longer available. Please choose another slot.',
        });
        return;
      }

      const conflict = await db.get<{ id: number }>(
        "SELECT id FROM appointments WHERE appointment_date = ? AND time_slot = ? AND consultation_type = ? AND status NOT IN ('cancelled', 'rejected')",
        [data.appointmentDate, data.timeSlot, data.consultationType]
      );
      if (conflict) {
        res.status(409).json({
          error: 'This time slot was just booked by another patient. Please pick another time.',
        });
        return;
      }

      const appointment = await createVerifiedAppointment({
        ...data,
        paymentStatus: requiredFee > 0 ? 'unpaid' : 'not_required',
        paymentAmountInr: requiredFee,
      });

      res.status(201).json({ appointment });
    } catch {
      res.status(500).json({ error: 'Unable to complete booking at the moment.' });
    }
  });

  app.get('/api/appointments/confirmation', async (req, res) => {
    try {
      const ref = (req.query.ref as string | undefined)?.trim().toUpperCase();
      const sig = (req.query.sig as string | undefined)?.trim();
      const phone = (req.query.phone as string | undefined)?.trim();

      if (!ref) {
        res.status(400).json({ error: 'Booking reference is required.' });
        return;
      }

      const row = await db.get<Record<string, unknown>>(
        'SELECT * FROM appointments WHERE booking_ref = ?',
        [ref]
      );
      if (!row) {
        res.status(404).json({ error: 'Appointment not found.' });
        return;
      }

      const expectedSig = crypto
        .createHmac('sha256', process.env.JWT_SECRET || 'local-dev-secret-change-in-production-9f8e7d6c5b4a')
        .update(`${row.booking_ref}:${row.patient_phone}`)
        .digest('hex')
        .slice(0, 24);

      const normalizedRowPhone = String(row.patient_phone).replace(/\D/g, '').slice(-10);
      const normalizedInputPhone = (phone || '').replace(/\D/g, '').slice(-10);

      const authorized =
        (sig && sig === expectedSig) ||
        (normalizedInputPhone.length >= 10 && normalizedInputPhone === normalizedRowPhone);

      if (!authorized) {
        res.status(403).json({ error: 'Please provide the registered mobile number to view this booking.' });
        return;
      }

      const canExposeJoinLink =
        row.consultation_type === 'online_video' &&
        row.status === 'confirmed' &&
        (row.video_room_status === 'ready' || row.video_room_status === 'live');

      res.json({
        appointment: {
          bookingRef: row.booking_ref,
          consultationType: row.consultation_type,
          appointmentDate: row.appointment_date,
          timeSlot: row.time_slot,
          patientName: row.patient_name,
          patientPhone: row.patient_phone,
          patientEmail: row.patient_email,
          patientAge: row.patient_age,
          patientGender: row.patient_gender,
          reason: row.reason,
          visitType: row.visit_type,
          status: row.status,
          videoRoomStatus: row.video_room_status,
          videoRoomCode: canExposeJoinLink ? row.video_room_code : undefined,
          videoPatientToken: canExposeJoinLink ? row.video_patient_token : undefined,
          paymentStatus: row.payment_status || 'unpaid',
          paymentAmountInr: Number(row.payment_amount_inr || 0),
          razorpayOrderId: row.razorpay_order_id || undefined,
          razorpayPaymentId: row.razorpay_payment_id || undefined,
          createdAt: row.created_at,
        },
      });
    } catch {
      res.status(500).json({ error: 'Failed to retrieve booking details.' });
    }
  });

  // ==========================================
  // VIDEO ROOM VERIFICATION
  // ==========================================
  app.post('/api/video/verify', async (req, res) => {
    try {
      const schema = z.object({
        bookingRef: z.string().trim().optional(),
        phone: z.string().trim().optional(),
        roomCode: z.string().trim().optional(),
        token: z.string().trim().optional(),
        role: z.enum(['patient', 'doctor']).optional(),
      });

      const parsed = schema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: 'Invalid verification parameters.' });
        return;
      }

      const { bookingRef, phone, roomCode, token, role } = parsed.data;

      // Doctor verification via admin cookie/bearer
      if (role === 'doctor') {
        const authHeader = req.headers.authorization;
        const bearerToken = authHeader?.startsWith('Bearer ') ? authHeader.slice(7).trim() : undefined;
        const cookieToken = req.cookies?.ks_admin_token as string | undefined;
        const adminToken = bearerToken || cookieToken || token;
        const admin = adminToken ? verifyAdminToken(adminToken) : null;
        if (!admin || !roomCode) {
          res.status(403).json({ error: 'Doctor authentication required to enter room.' });
          return;
        }
        const row = await db.get<Record<string, unknown>>(
          'SELECT * FROM appointments WHERE video_room_code = ?',
          [roomCode]
        );
        if (!row) {
          res.status(404).json({ error: 'Video room not found.' });
          return;
        }
        res.json({
          verified: true,
          role: 'doctor',
          wsToken: adminToken,
          room: {
            roomCode: row.video_room_code,
            bookingRef: row.booking_ref,
            patientName: row.patient_name,
            appointmentDate: row.appointment_date,
            timeSlot: row.time_slot,
            reason: row.reason,
            status: row.status,
            videoRoomStatus: row.video_room_status,
          },
        });
        return;
      }

      // Patient verification: either (roomCode + token) OR (bookingRef + phone)
      let row: Record<string, unknown> | undefined;
      if (roomCode && token) {
        row = await db.get<Record<string, unknown>>(
          'SELECT * FROM appointments WHERE video_room_code = ? AND video_patient_token = ?',
          [roomCode, token]
        );
      } else if (bookingRef && phone) {
        const candidate = await db.get<Record<string, unknown>>(
          'SELECT * FROM appointments WHERE booking_ref = ?',
          [bookingRef.trim().toUpperCase()]
        );
        if (candidate) {
          const p1 = String(candidate.patient_phone).replace(/\D/g, '').slice(-10);
          const p2 = phone.replace(/\D/g, '').slice(-10);
          if (p1 && p1 === p2) row = candidate;
        }
      }

      if (!row) {
        res.status(404).json({ error: 'No matching online consultation found. Check your booking reference and mobile number.' });
        return;
      }

      if (row.consultation_type !== 'online_video') {
        res.status(400).json({ error: 'This booking is an in-person clinic appointment, not an online video consultation.' });
        return;
      }

      if (row.status !== 'confirmed') {
        res.status(403).json({
          error: `Your appointment status is currently "${row.status}". Video rooms open once the doctor confirms your appointment.`,
          status: row.status,
        });
        return;
      }

      if (row.video_room_status !== 'ready' && row.video_room_status !== 'live') {
        res.status(403).json({
          error: 'Your private video consultation room has not been activated by the clinic yet. Please check back shortly or call 9440412613.',
          videoRoomStatus: row.video_room_status,
        });
        return;
      }

      res.json({
        verified: true,
        role: 'patient',
        wsToken: row.video_patient_token,
        room: {
          roomCode: row.video_room_code,
          bookingRef: row.booking_ref,
          patientName: row.patient_name,
          appointmentDate: row.appointment_date,
          timeSlot: row.time_slot,
          status: row.status,
          videoRoomStatus: row.video_room_status,
        },
      });
    } catch {
      res.status(500).json({ error: 'Failed to verify consultation room.' });
    }
  });

  // ==========================================
  // CONTACT FORM SUBMISSION
  // ==========================================
  app.post('/api/contact', async (req, res) => {
    try {
      const schema = z.object({
        name: z.string().trim().min(2).max(100),
        phone: z.string().trim().regex(/^[0-9+\-\s]{10,15}$/, 'Please enter a valid phone number'),
        email: z.string().trim().email().optional().or(z.literal('')),
        message: z.string().trim().min(5).max(1500),
      });
      const parsed = schema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid contact details.' });
        return;
      }

      const d = parsed.data;
      await db.run(
        'INSERT INTO contact_messages (name, phone, email, message, status, created_at) VALUES (?, ?, ?, ?, ?, ?)',
        [d.name, d.phone, d.email || '', d.message, 'unread', new Date().toISOString()]
      );

      res.status(201).json({ ok: true, message: 'Thank you. Your message has been received by the clinic.' });
    } catch {
      res.status(500).json({ error: 'Failed to submit your message.' });
    }
  });

  // ==========================================
  // PATIENT EMAIL + OTP AUTH & MOBILE APP APIS
  // ==========================================
  app.post('/api/patient/auth/request-otp', async (req, res) => {
    try {
      const schema = z.object({
        email: z.string().trim().email('Please enter a valid email address.'),
      });
      const parsed = schema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: parsed.error.issues[0]?.message || 'Valid email is required.' });
        return;
      }

      const email = parsed.data.email.toLowerCase();
      const otp = String(crypto.randomInt(100000, 1000000));
      const otpHash = await bcrypt.hash(otp, 10);
      const now = new Date().toISOString();
      const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString();

      await db.run('UPDATE email_otps SET used = 1 WHERE email = ? AND used = 0', [email]);
      await db.run(
        'INSERT INTO email_otps (email, otp_hash, expires_at, attempts, used, created_at) VALUES (?, ?, ?, 0, 0, ?)',
        [email, otpHash, expiresAt, now]
      );

      const delivery = await sendPatientOtpEmail(email, otp);

      res.json({
        ok: true,
        email,
        deliveredVia: delivery.deliveredVia,
        devOtp: delivery.devOtp,
        message:
          delivery.deliveredVia === 'email_api'
            ? 'Verification code sent to your email.'
            : 'Verification code generated (demo mode).',
      });
    } catch (err) {
      console.error('[Patient OTP Error]', err);
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Unable to send verification code right now.',
      });
    }
  });

  app.post('/api/patient/auth/verify-otp', async (req, res) => {
    try {
      const schema = z.object({
        email: z.string().trim().email(),
        otp: z.string().trim().regex(/^\d{6}$/, 'Enter the 6-digit verification code.'),
      });
      const parsed = schema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid verification input.' });
        return;
      }

      const email = parsed.data.email.toLowerCase();
      const otpRecord = await db.get<{
        id: number;
        otp_hash: string;
        expires_at: string;
        attempts: number;
      }>(
        'SELECT id, otp_hash, expires_at, attempts FROM email_otps WHERE email = ? AND used = 0 ORDER BY id DESC LIMIT 1',
        [email]
      );

      if (!otpRecord) {
        res.status(400).json({ error: 'No active verification code found. Request a new code.' });
        return;
      }

      if (new Date(otpRecord.expires_at).getTime() < Date.now()) {
        await db.run('UPDATE email_otps SET used = 1 WHERE id = ?', [otpRecord.id]);
        res.status(400).json({ error: 'Verification code has expired. Please request a new one.' });
        return;
      }

      if (otpRecord.attempts >= 5) {
        await db.run('UPDATE email_otps SET used = 1 WHERE id = ?', [otpRecord.id]);
        res.status(429).json({ error: 'Too many incorrect attempts. Please request a new code.' });
        return;
      }

      const valid = await bcrypt.compare(parsed.data.otp, otpRecord.otp_hash);
      if (!valid) {
        await db.run('UPDATE email_otps SET attempts = attempts + 1 WHERE id = ?', [otpRecord.id]);
        res.status(401).json({ error: 'Incorrect verification code. Please check and try again.' });
        return;
      }

      await db.run('UPDATE email_otps SET used = 1 WHERE id = ?', [otpRecord.id]);

      const existingPatient = await db.get<Record<string, unknown>>(
        'SELECT * FROM patients WHERE email = ?',
        [email]
      );

      if (existingPatient) {
        const token = signPatientToken({
          sub: Number(existingPatient.id),
          email,
          role: 'patient',
        });
        res.json({
          isNewUser: false,
          token,
          patient: {
            id: existingPatient.id,
            email: existingPatient.email,
            fullName: existingPatient.full_name,
            phone: existingPatient.phone,
            age: existingPatient.age,
            gender: existingPatient.gender,
            bloodGroup: existingPatient.blood_group,
            city: existingPatient.city,
          },
        });
        return;
      }

      const onboardingToken = signOnboardingToken(email);
      res.json({
        isNewUser: true,
        email,
        onboardingToken,
      });
    } catch {
      res.status(500).json({ error: 'Failed to verify code.' });
    }
  });

  app.post('/api/patient/auth/complete-profile', async (req, res) => {
    try {
      const authHeader = req.headers.authorization;
      const bearer = authHeader?.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
      const onboarding = bearer ? verifyOnboardingToken(bearer) : null;
      if (!onboarding) {
        res.status(401).json({ error: 'Onboarding session expired. Please verify your email again.' });
        return;
      }

      const schema = z.object({
        fullName: z.string().trim().min(2).max(100),
        phone: z.string().trim().regex(/^[0-9+\-\s]{10,15}$/, 'Enter a valid 10-digit mobile number'),
        age: z.coerce.number().int().min(0).max(120),
        gender: z.enum(['Male', 'Female', 'Other', 'Prefer not to say']),
        bloodGroup: z.string().trim().max(10).optional().or(z.literal('')),
        city: z.string().trim().max(80).optional().or(z.literal('')),
      });

      const parsed = schema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid personal details.' });
        return;
      }

      const d = parsed.data;
      const now = new Date().toISOString();
      const existing = await db.get<Record<string, unknown>>(
        'SELECT * FROM patients WHERE email = ?',
        [onboarding.email]
      );

      if (!existing) {
        await db.run(
          `INSERT INTO patients (email, full_name, phone, age, gender, blood_group, city, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            onboarding.email,
            d.fullName,
            d.phone,
            d.age,
            d.gender,
            d.bloodGroup || '',
            d.city || '',
            now,
            now,
          ]
        );
      }

      const patientRow = await db.get<Record<string, unknown>>(
        'SELECT * FROM patients WHERE email = ?',
        [onboarding.email]
      );
      if (!patientRow) {
        res.status(500).json({ error: 'Unable to save patient profile.' });
        return;
      }

      const token = signPatientToken({
        sub: Number(patientRow.id),
        email: onboarding.email,
        role: 'patient',
      });

      await createPatientNotification(db, {
        patientEmail: onboarding.email,
        patientPhone: String(patientRow.phone || ''),
        category: 'general',
        title: 'Welcome to Plus Sixty',
        body: 'Your account is ready. You will receive updates here when Dr. Kanugula Sudheer confirms appointments or opens video rooms.',
        actionTab: 'home',
      });

      res.status(201).json({
        token,
        patient: {
          id: patientRow.id,
          email: patientRow.email,
          fullName: patientRow.full_name,
          phone: patientRow.phone,
          age: patientRow.age,
          gender: patientRow.gender,
          bloodGroup: patientRow.blood_group,
          city: patientRow.city,
        },
      });
    } catch {
      res.status(500).json({ error: 'Failed to complete registration.' });
    }
  });

  app.get('/api/patient/me', requirePatient, async (req: AuthenticatedRequest, res) => {
    try {
      const row = await db.get<Record<string, unknown>>('SELECT * FROM patients WHERE id = ?', [
        req.patient!.sub,
      ]);
      if (!row) {
        res.status(404).json({ error: 'Patient account not found.' });
        return;
      }
      res.json({
        patient: {
          id: row.id,
          email: row.email,
          fullName: row.full_name,
          phone: row.phone,
          age: row.age,
          gender: row.gender,
          bloodGroup: row.blood_group,
          city: row.city,
        },
      });
    } catch {
      res.status(500).json({ error: 'Failed to fetch patient profile.' });
    }
  });

  app.put('/api/patient/me', requirePatient, async (req: AuthenticatedRequest, res) => {
    try {
      const schema = z.object({
        fullName: z.string().trim().min(2).max(100),
        phone: z.string().trim().regex(/^[0-9+\-\s]{10,15}$/, 'Enter a valid mobile number'),
        age: z.coerce.number().int().min(0).max(120),
        gender: z.enum(['Male', 'Female', 'Other', 'Prefer not to say']),
        bloodGroup: z.string().trim().max(10).optional().or(z.literal('')),
        city: z.string().trim().max(80).optional().or(z.literal('')),
      });
      const parsed = schema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid profile fields.' });
        return;
      }
      const d = parsed.data;
      await db.run(
        `UPDATE patients SET full_name = ?, phone = ?, age = ?, gender = ?, blood_group = ?, city = ?, updated_at = ?
         WHERE id = ?`,
        [
          d.fullName,
          d.phone,
          d.age,
          d.gender,
          d.bloodGroup || '',
          d.city || '',
          new Date().toISOString(),
          req.patient!.sub,
        ]
      );
      const updated = await db.get<Record<string, unknown>>('SELECT * FROM patients WHERE id = ?', [
        req.patient!.sub,
      ]);
      res.json({
        patient: updated
          ? {
              id: updated.id,
              email: updated.email,
              fullName: updated.full_name,
              phone: updated.phone,
              age: updated.age,
              gender: updated.gender,
              bloodGroup: updated.blood_group,
              city: updated.city,
            }
          : null,
      });
    } catch {
      res.status(500).json({ error: 'Failed to update profile.' });
    }
  });

  app.delete('/api/patient/me', requirePatient, async (req: AuthenticatedRequest, res) => {
    try {
      const row = await db.get<{ id: number; email: string }>('SELECT id, email FROM patients WHERE id = ?', [
        req.patient!.sub,
      ]);
      if (!row) {
        res.status(404).json({ error: 'Patient account not found.' });
        return;
      }
      await db.run('DELETE FROM email_otps WHERE email = ?', [row.email]);
      await db.run('DELETE FROM patient_notifications WHERE patient_email = ?', [row.email.toLowerCase()]);
      await db.run('DELETE FROM patients WHERE id = ?', [row.id]);
      res.json({ ok: true, message: 'Patient account and personal profile deleted.' });
    } catch {
      res.status(500).json({ error: 'Failed to delete patient account.' });
    }
  });

  app.get('/api/patient/appointments', requirePatient, async (req: AuthenticatedRequest, res) => {
    try {
      const patient = await db.get<{ email: string; phone: string }>(
        'SELECT email, phone FROM patients WHERE id = ?',
        [req.patient!.sub]
      );
      if (!patient) {
        res.status(404).json({ error: 'Patient account not found.' });
        return;
      }

      const normPhone = patient.phone.replace(/\D/g, '').slice(-10);
      const all = await db.all<Record<string, unknown>>(
        'SELECT * FROM appointments ORDER BY appointment_date DESC, time_slot DESC, id DESC'
      );

      const mine = all.filter((row) => {
        const rowEmail = String(row.patient_email || '').trim().toLowerCase();
        const rowPhone = String(row.patient_phone || '').replace(/\D/g, '').slice(-10);
        return (rowEmail && rowEmail === patient.email.toLowerCase()) || (normPhone && rowPhone === normPhone);
      });

      res.json({
        appointments: mine.map((r) => {
          const canJoinVideo =
            r.consultation_type === 'online_video' &&
            r.status === 'confirmed' &&
            (r.video_room_status === 'ready' || r.video_room_status === 'live');
          return {
            bookingRef: r.booking_ref,
            consultationType: r.consultation_type,
            appointmentDate: r.appointment_date,
            timeSlot: r.time_slot,
            patientName: r.patient_name,
            patientPhone: r.patient_phone,
            patientEmail: r.patient_email,
            patientAge: r.patient_age,
            patientGender: r.patient_gender,
            reason: r.reason,
            visitType: r.visit_type,
            status: r.status,
            videoRoomStatus: r.video_room_status,
            videoRoomCode: canJoinVideo ? r.video_room_code : undefined,
            videoPatientToken: canJoinVideo ? r.video_patient_token : undefined,
            paymentStatus: r.payment_status || 'unpaid',
            paymentAmountInr: Number(r.payment_amount_inr || 0),
            razorpayPaymentId: r.razorpay_payment_id || undefined,
            createdAt: r.created_at,
          };
        }),
      });
    } catch {
      res.status(500).json({ error: 'Failed to load your appointments.' });
    }
  });

  app.patch('/api/patient/appointments/:bookingRef/cancel', requirePatient, async (req: AuthenticatedRequest, res) => {
    try {
      const ref = String(req.params.bookingRef || '').trim().toUpperCase();
      const patient = await db.get<{ email: string; phone: string }>(
        'SELECT email, phone FROM patients WHERE id = ?',
        [req.patient!.sub]
      );
      const appt = await db.get<Record<string, unknown>>(
        'SELECT * FROM appointments WHERE booking_ref = ?',
        [ref]
      );
      if (!patient || !appt) {
        res.status(404).json({ error: 'Appointment not found.' });
        return;
      }

      const normPatientPhone = patient.phone.replace(/\D/g, '').slice(-10);
      const normApptPhone = String(appt.patient_phone || '').replace(/\D/g, '').slice(-10);
      const owns =
        String(appt.patient_email || '').toLowerCase() === patient.email.toLowerCase() ||
        (normPatientPhone && normPatientPhone === normApptPhone);

      if (!owns) {
        res.status(403).json({ error: 'Not authorized to cancel this booking.' });
        return;
      }

      if (appt.status === 'completed' || appt.status === 'cancelled' || appt.status === 'rejected') {
        res.status(400).json({ error: `Cannot cancel an appointment that is already ${appt.status}.` });
        return;
      }

      const startTime = Date.parse(String(appt.appointment_date) + 'T' + appt.time_slot + ':00+05:30');
      const remaining = startTime - Date.now();
      if (!Number.isFinite(remaining) || remaining <= 0) {
        res.status(400).json({ error: 'Please contact the clinic for appointments that have already started.' });
        return;
      }

      // Preserve the full advance refund for bookings created under the earlier terms.
      const late = Number(appt.refund_policy_version) >= 2 && remaining < 24 * 60 * 60 * 1000;
      const paid = appt.payment_status === 'paid';
      const refundPaise = paid ? Math.round(Number(appt.payment_amount_inr) * (late ? 50 : 100)) : 0;
      let nextPaymentStatus = paid ? 'refund_pending' : String(appt.payment_status || 'unpaid');
      const roomStatus = appt.consultation_type === 'online_video' ? 'revoked' : 'not_applicable';
      // Claim the cancellation before contacting Razorpay so simultaneous requests cannot refund twice.
      const claimed = await db.run(
        'UPDATE appointments SET status = ?, video_room_status = ?, payment_status = ?, refund_amount_paise = ?, updated_at = ? WHERE id = ? AND status = ? AND payment_status = ?',
        ['cancelled', roomStatus, nextPaymentStatus, refundPaise, new Date().toISOString(), appt.id, appt.status, appt.payment_status]
      );
      if (!claimed.changes) {
        res.status(409).json({ error: 'Booking changed. Refresh My Visits.' });
        return;
      }
      if (paid && refundPaise > 0 && appt.razorpay_payment_id) {
        nextPaymentStatus = await triggerRazorpayRefund(String(appt.razorpay_payment_id), refundPaise);
        await db.run('UPDATE appointments SET payment_status = ? WHERE id = ? AND payment_status = ?', [
          nextPaymentStatus, appt.id, 'refund_pending',
        ]);
      }

      await createPatientNotification(db, {
        patientEmail: String(appt.patient_email || patient.email),
        patientPhone: String(appt.patient_phone || patient.phone),
        bookingRef: ref,
        category: 'status_update',
        title: 'Appointment Cancelled',
        body:
          nextPaymentStatus === 'refunded' || nextPaymentStatus === 'refund_pending'
            ? `Your booking ${ref} was cancelled. Your refund is ₹${refundPaise / 100}. Allow 5–7 working days after approval.`
            : `Your booking ${ref} for ${appt.appointment_date} at ${appt.time_slot} has been cancelled.`,
        actionTab: 'visits',
      });

      res.json({ ok: true, status: 'cancelled', paymentStatus: nextPaymentStatus });
    } catch {
      res.status(500).json({ error: 'Failed to cancel appointment.' });
    }
  });

  app.get('/api/patient/notifications', requirePatient, async (req: AuthenticatedRequest, res) => {
    try {
      const patient = await db.get<{ email: string; phone: string }>(
        'SELECT email, phone FROM patients WHERE id = ?',
        [req.patient!.sub]
      );
      if (!patient) {
        res.status(404).json({ error: 'Patient account not found.' });
        return;
      }

      const normPhone = patient.phone.replace(/\D/g, '').slice(-10);
      const rows = await db.all<Record<string, unknown>>(
        'SELECT * FROM patient_notifications ORDER BY id DESC LIMIT 150'
      );

      const mine = rows
        .filter((r) => {
          const rEmail = String(r.patient_email || '').trim().toLowerCase();
          const rPhone = String(r.patient_phone || '').replace(/\D/g, '').slice(-10);
          return (rEmail && rEmail === patient.email.toLowerCase()) || (normPhone && rPhone === normPhone);
        })
        .slice(0, 60);

      const notifications = mine.map((r) => ({
        id: Number(r.id),
        bookingRef: String(r.booking_ref || ''),
        category: String(r.category || 'booking'),
        title: String(r.title || ''),
        body: String(r.body || ''),
        actionTab: String(r.action_tab || 'visits'),
        isRead: Number(r.is_read) === 1,
        createdAt: String(r.created_at || ''),
      }));

      res.json({
        notifications,
        unreadCount: notifications.filter((n) => !n.isRead).length,
      });
    } catch {
      res.status(500).json({ error: 'Failed to load notifications.' });
    }
  });

  app.patch('/api/patient/notifications/read-all', requirePatient, async (req: AuthenticatedRequest, res) => {
    try {
      const patient = await db.get<{ email: string; phone: string }>(
        'SELECT email, phone FROM patients WHERE id = ?',
        [req.patient!.sub]
      );
      if (!patient) {
        res.status(404).json({ error: 'Patient account not found.' });
        return;
      }
      const normPhone = patient.phone.replace(/\D/g, '').slice(-10);
      const rows = await db.all<Record<string, unknown>>(
        'SELECT id, patient_email, patient_phone FROM patient_notifications WHERE is_read = 0'
      );
      for (const r of rows) {
        const rEmail = String(r.patient_email || '').trim().toLowerCase();
        const rPhone = String(r.patient_phone || '').replace(/\D/g, '').slice(-10);
        if ((rEmail && rEmail === patient.email.toLowerCase()) || (normPhone && rPhone === normPhone)) {
          await db.run('UPDATE patient_notifications SET is_read = 1 WHERE id = ?', [Number(r.id)]);
        }
      }
      res.json({ ok: true });
    } catch {
      res.status(500).json({ error: 'Failed to mark notifications as read.' });
    }
  });

  app.patch('/api/patient/notifications/:id/read', requirePatient, async (req: AuthenticatedRequest, res) => {
    try {
      const id = Number(req.params.id);
      const patient = await db.get<{ email: string; phone: string }>(
        'SELECT email, phone FROM patients WHERE id = ?',
        [req.patient!.sub]
      );
      const row = await db.get<Record<string, unknown>>('SELECT * FROM patient_notifications WHERE id = ?', [id]);
      if (!patient || !row) {
        res.status(404).json({ error: 'Notification not found.' });
        return;
      }
      const normPhone = patient.phone.replace(/\D/g, '').slice(-10);
      const rEmail = String(row.patient_email || '').trim().toLowerCase();
      const rPhone = String(row.patient_phone || '').replace(/\D/g, '').slice(-10);
      if (!((rEmail && rEmail === patient.email.toLowerCase()) || (normPhone && rPhone === normPhone))) {
        res.status(403).json({ error: 'Not authorized.' });
        return;
      }
      await db.run('UPDATE patient_notifications SET is_read = 1 WHERE id = ?', [id]);
      res.json({ ok: true });
    } catch {
      res.status(500).json({ error: 'Failed to mark notification as read.' });
    }
  });

  // ==========================================
  // ADMIN AUTHENTICATION & PASSWORD RECOVERY
  // ==========================================
  app.post('/api/admin/login', async (req, res) => {
    try {
      const schema = z.object({
        username: z.string().trim().min(1).optional(),
        email: z.string().trim().min(1).optional(),
        password: z.string().min(1),
      });
      const parsed = schema.safeParse(req.body);
      const loginId = (parsed.success ? parsed.data.email || parsed.data.username || '' : '').trim().toLowerCase();
      if (!parsed.success || !loginId) {
        res.status(400).json({ error: 'Admin email and password are required.' });
        return;
      }

      const admin = await db.get<{ id: number; username: string; password_hash: string; role: 'admin' }>(
        'SELECT * FROM admin_users WHERE LOWER(username) = ?',
        [loginId]
      );

      if (!admin) {
        res.status(401).json({ error: 'Invalid credentials.' });
        return;
      }

      const match = await bcrypt.compare(parsed.data.password, admin.password_hash);
      if (!match) {
        res.status(401).json({ error: 'Invalid credentials.' });
        return;
      }

      const token = signAdminToken({ sub: admin.id, username: admin.username, role: 'admin' });
      res.cookie('ks_admin_token', token, {
        httpOnly: true,
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production',
        maxAge: 12 * 60 * 60 * 1000,
      });

      res.json({
        token,
        admin: { username: admin.username, role: admin.role },
      });
    } catch {
      res.status(500).json({ error: 'Login failed.' });
    }
  });

  app.post('/api/admin/forgot-password/request', async (req, res) => {
    try {
      const schema = z.object({
        email: z.string().trim().email('Please enter your admin email address.'),
      });
      const parsed = schema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: parsed.error.issues[0]?.message || 'Valid admin email is required.' });
        return;
      }

      const cleanEmail = parsed.data.email.toLowerCase();
      const admin = await db.get<{ id: number; username: string }>(
        'SELECT id, username FROM admin_users WHERE LOWER(username) = ?',
        [cleanEmail]
      );
      if (!admin) {
        res.status(404).json({ error: 'No admin account matches that email address.' });
        return;
      }

      const otp = String(crypto.randomInt(100000, 1000000));
      const otpHash = await bcrypt.hash(otp, 10);
      const otpKey = `admin-reset:${cleanEmail}`;
      const now = new Date().toISOString();
      const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString();

      await db.run('UPDATE email_otps SET used = 1 WHERE email = ? AND used = 0', [otpKey]);
      await db.run(
        'INSERT INTO email_otps (email, otp_hash, expires_at, attempts, used, created_at) VALUES (?, ?, ?, 0, 0, ?)',
        [otpKey, otpHash, expiresAt, now]
      );

      const delivery = await sendAdminPasswordResetEmail(cleanEmail, otp);
      res.json({
        ok: true,
        email: cleanEmail,
        deliveredVia: delivery.deliveredVia,
        devOtp: delivery.devOtp,
        message:
          delivery.deliveredVia === 'email_api'
            ? `Password reset code sent to ${cleanEmail}.`
            : 'Reset code generated (demo mode).',
      });
    } catch (err) {
      console.error('[Admin Reset OTP Error]', err);
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Unable to send admin reset code right now.',
      });
    }
  });

  app.post('/api/admin/forgot-password/reset', async (req, res) => {
    try {
      const schema = z.object({
        email: z.string().trim().email(),
        otp: z.string().trim().regex(/^\d{6}$/, 'Enter the 6-digit verification code.'),
        newPassword: z.string().min(8, 'New password must be at least 8 characters.').max(128),
      });
      const parsed = schema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid reset details.' });
        return;
      }

      const cleanEmail = parsed.data.email.toLowerCase();
      const admin = await db.get<{ id: number; username: string }>(
        'SELECT id, username FROM admin_users WHERE LOWER(username) = ?',
        [cleanEmail]
      );
      if (!admin) {
        res.status(404).json({ error: 'No admin account matches that email address.' });
        return;
      }

      const otpKey = `admin-reset:${cleanEmail}`;
      const otpRecord = await db.get<{
        id: number;
        otp_hash: string;
        expires_at: string;
        attempts: number;
      }>(
        'SELECT id, otp_hash, expires_at, attempts FROM email_otps WHERE email = ? AND used = 0 ORDER BY id DESC LIMIT 1',
        [otpKey]
      );

      if (!otpRecord) {
        res.status(400).json({ error: 'No active reset code found. Request a new code.' });
        return;
      }
      if (new Date(otpRecord.expires_at).getTime() < Date.now()) {
        await db.run('UPDATE email_otps SET used = 1 WHERE id = ?', [otpRecord.id]);
        res.status(400).json({ error: 'Reset code has expired. Please request a new one.' });
        return;
      }
      if (otpRecord.attempts >= 5) {
        await db.run('UPDATE email_otps SET used = 1 WHERE id = ?', [otpRecord.id]);
        res.status(429).json({ error: 'Too many incorrect attempts. Please request a new code.' });
        return;
      }

      const valid = await bcrypt.compare(parsed.data.otp, otpRecord.otp_hash);
      if (!valid) {
        await db.run('UPDATE email_otps SET attempts = attempts + 1 WHERE id = ?', [otpRecord.id]);
        res.status(401).json({ error: 'Incorrect reset code. Please check your email and try again.' });
        return;
      }

      await db.run('UPDATE email_otps SET used = 1 WHERE id = ?', [otpRecord.id]);
      const newHash = await bcrypt.hash(parsed.data.newPassword, 12);
      await db.run('UPDATE admin_users SET password_hash = ? WHERE id = ?', [newHash, admin.id]);

      res.json({ ok: true, message: 'Password updated successfully. You can sign in now.' });
    } catch {
      res.status(500).json({ error: 'Unable to reset admin password right now.' });
    }
  });

  app.post('/api/admin/change-password', requireAdmin, async (req: AuthenticatedRequest, res) => {
    try {
      const schema = z.object({
        currentPassword: z.string().min(1, 'Current password is required.'),
        newPassword: z.string().min(8, 'New password must be at least 8 characters.').max(128),
      });
      const parsed = schema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid password input.' });
        return;
      }

      const admin = await db.get<{ id: number; password_hash: string }>(
        'SELECT id, password_hash FROM admin_users WHERE id = ?',
        [req.admin!.sub]
      );
      if (!admin) {
        res.status(404).json({ error: 'Admin account not found.' });
        return;
      }

      const valid = await bcrypt.compare(parsed.data.currentPassword, admin.password_hash);
      if (!valid) {
        res.status(401).json({ error: 'Current password is incorrect.' });
        return;
      }

      const newHash = await bcrypt.hash(parsed.data.newPassword, 12);
      await db.run('UPDATE admin_users SET password_hash = ? WHERE id = ?', [newHash, admin.id]);
      res.json({ ok: true, message: 'Admin password changed successfully.' });
    } catch {
      res.status(500).json({ error: 'Unable to update password right now.' });
    }
  });

  app.post('/api/admin/logout', (_req, res) => {
    res.clearCookie('ks_admin_token');
    res.json({ ok: true });
  });

  app.get('/api/admin/me', requireAdmin, (req: AuthenticatedRequest, res) => {
    res.json({ admin: req.admin });
  });

  // ==========================================
  // PROTECTED ADMIN DASHBOARD APIS
  // ==========================================
  app.get('/api/admin/patients', requireAdmin, async (_req, res) => {
    try {
      const rows = await db.all<Record<string, unknown>>(
        'SELECT * FROM patients ORDER BY id DESC'
      );
      res.json({
        patients: rows.map((r) => ({
          id: r.id,
          email: r.email,
          fullName: r.full_name,
          phone: r.phone,
          age: r.age,
          gender: r.gender,
          bloodGroup: r.blood_group,
          city: r.city,
          createdAt: r.created_at,
        })),
      });
    } catch {
      res.status(500).json({ error: 'Failed to load registered patients.' });
    }
  });

  app.get('/api/admin/overview', requireAdmin, async (_req, res) => {
    try {
      const today = getTodayIST();
      const all = await db.all<{ appointment_date: string; status: string; consultation_type: string }>(
        'SELECT appointment_date, status, consultation_type FROM appointments'
      );

      const stats = {
        total: all.length,
        today: all.filter((a) => a.appointment_date === today && a.status !== 'cancelled' && a.status !== 'rejected').length,
        upcoming: all.filter(
          (a) => a.appointment_date >= today && (a.status === 'pending' || a.status === 'confirmed')
        ).length,
        pending: all.filter((a) => a.status === 'pending').length,
        completed: all.filter((a) => a.status === 'completed').length,
        cancelled: all.filter((a) => a.status === 'cancelled' || a.status === 'rejected').length,
      };

      const unreadMessages = await db.get<{ cnt: number }>(
        "SELECT COUNT(*) as cnt FROM contact_messages WHERE status = 'unread'"
      );

      res.json({ stats, unreadMessages: Number(unreadMessages?.cnt || 0) });
    } catch {
      res.status(500).json({ error: 'Failed to load dashboard overview.' });
    }
  });

  app.get('/api/admin/appointments', requireAdmin, async (req, res) => {
    try {
      const search = (req.query.search as string | undefined)?.trim().toLowerCase();
      const date = (req.query.date as string | undefined)?.trim();
      const type = (req.query.type as string | undefined)?.trim();
      const status = (req.query.status as string | undefined)?.trim();

      const rows = await db.all<Record<string, unknown>>(
        'SELECT * FROM appointments ORDER BY appointment_date DESC, time_slot ASC, id DESC'
      );

      const filtered = rows.filter((r) => {
        if (date && r.appointment_date !== date) return false;
        if (type && type !== 'all' && r.consultation_type !== type) return false;
        if (status && status !== 'all' && r.status !== status) return false;
        if (search) {
          const hay = `${r.booking_ref} ${r.patient_name} ${r.patient_phone} ${r.reason}`.toLowerCase();
          if (!hay.includes(search)) return false;
        }
        return true;
      });

      res.json({
        appointments: filtered.map((r) => ({
          id: r.id,
          bookingRef: r.booking_ref,
          consultationType: r.consultation_type,
          appointmentDate: r.appointment_date,
          timeSlot: r.time_slot,
          patientName: r.patient_name,
          patientPhone: r.patient_phone,
          patientEmail: r.patient_email,
          patientAge: r.patient_age,
          patientGender: r.patient_gender,
          reason: r.reason,
          visitType: r.visit_type,
          status: r.status,
          notes: r.notes,
          videoRoomCode: r.video_room_code,
          videoPatientToken: r.video_patient_token,
          videoRoomStatus: r.video_room_status,
          paymentStatus: r.payment_status || 'unpaid',
          paymentAmountInr: Number(r.payment_amount_inr || 0),
          razorpayOrderId: r.razorpay_order_id || '',
          razorpayPaymentId: r.razorpay_payment_id || '',
          createdAt: r.created_at,
          updatedAt: r.updated_at,
        })),
      });
    } catch {
      res.status(500).json({ error: 'Failed to fetch appointments.' });
    }
  });

  app.patch('/api/admin/appointments/:id', requireAdmin, async (req, res) => {
    try {
      const id = Number(req.params.id);
      const existing = await db.get<Record<string, unknown>>('SELECT * FROM appointments WHERE id = ?', [id]);
      if (!existing) {
        res.status(404).json({ error: 'Appointment not found.' });
        return;
      }

      const schema = z.object({
        status: z.enum(['pending', 'confirmed', 'completed', 'cancelled', 'rejected']).optional(),
        appointmentDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
        timeSlot: z.string().regex(/^\d{2}:\d{2}$/).optional(),
        notes: z.string().max(1000).optional(),
        videoRoomStatus: z.enum(['pending_approval', 'ready', 'live', 'ended', 'revoked', 'not_applicable']).optional(),
        createVideoRoom: z.boolean().optional(),
      });

      const parsed = schema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: 'Invalid appointment update payload.' });
        return;
      }

      const d = parsed.data;
      const nextDate = d.appointmentDate || String(existing.appointment_date);
      const nextSlot = d.timeSlot || String(existing.time_slot);
      const nextStatus = d.status || String(existing.status);
      const nextNotes = d.notes !== undefined ? d.notes : String(existing.notes || '');
      const shouldRefundPaid =
        String(existing.payment_status || '') === 'paid' &&
        (nextStatus === 'cancelled' || nextStatus === 'rejected') &&
        existing.status !== 'cancelled' &&
        existing.status !== 'rejected';

      if (d.appointmentDate || d.timeSlot) {
        const conflict = await db.get<{ id: number }>(
          "SELECT id FROM appointments WHERE id != ? AND appointment_date = ? AND time_slot = ? AND consultation_type = ? AND status NOT IN ('cancelled', 'rejected')",
          [id, nextDate, nextSlot, existing.consultation_type]
        );
        if (conflict) {
          res.status(409).json({ error: 'Target date/time slot already has an active appointment.' });
          return;
        }
      }

      let roomCode = String(existing.video_room_code || '');
      let patientToken = String(existing.video_patient_token || '');
      let videoRoomStatus = d.videoRoomStatus || String(existing.video_room_status || 'not_applicable');

      if (existing.consultation_type === 'online_video') {
        if (d.createVideoRoom || (nextStatus === 'confirmed' && !roomCode)) {
          if (!roomCode) roomCode = generateRoomCode();
          if (!patientToken) patientToken = generateSecretToken();
          if (!d.videoRoomStatus) videoRoomStatus = 'ready';
        } else if (nextStatus === 'confirmed' && videoRoomStatus === 'pending_approval' && !d.videoRoomStatus) {
          videoRoomStatus = 'ready';
        } else if ((nextStatus === 'cancelled' || nextStatus === 'rejected') && !d.videoRoomStatus) {
          videoRoomStatus = 'revoked';
        }
      }

      let nextPaymentStatus = String(existing.payment_status || 'unpaid');
      if (shouldRefundPaid && String(existing.razorpay_payment_id || '').length > 0) {
        nextPaymentStatus = await triggerRazorpayRefund(String(existing.razorpay_payment_id));
      }

      const now = new Date().toISOString();
      await db.run(
        `UPDATE appointments
         SET status = ?, appointment_date = ?, time_slot = ?, notes = ?, video_room_code = ?, video_patient_token = ?, video_room_status = ?, payment_status = ?, updated_at = ?
         WHERE id = ?`,
        [
          nextStatus,
          nextDate,
          nextSlot,
          nextNotes,
          roomCode,
          patientToken,
          videoRoomStatus,
          nextPaymentStatus,
          now,
          id,
        ]
      );

      const bookingRefStr = String(existing.booking_ref);
      const pEmail = String(existing.patient_email || '');
      const pPhone = String(existing.patient_phone || '');
      const prevStatus = String(existing.status || '');
      const prevVideoStatus = String(existing.video_room_status || '');
      const dateChanged = nextDate !== String(existing.appointment_date) || nextSlot !== String(existing.time_slot);
      const modeName = existing.consultation_type === 'online_video' ? 'video consultation' : 'clinic appointment';

      if (dateChanged) {
        await createPatientNotification(db, {
          patientEmail: pEmail,
          patientPhone: pPhone,
          bookingRef: bookingRefStr,
          category: 'status_update',
          title: 'Appointment Rescheduled',
          body: `Your ${modeName} (${bookingRefStr}) was rescheduled to ${nextDate} at ${nextSlot}.`,
          actionTab: 'visits',
        });
      }

      if (nextStatus !== prevStatus) {
        if (nextStatus === 'confirmed') {
          await createPatientNotification(db, {
            patientEmail: pEmail,
            patientPhone: pPhone,
            bookingRef: bookingRefStr,
            category: existing.consultation_type === 'online_video' && (videoRoomStatus === 'ready' || videoRoomStatus === 'live') ? 'video_room' : 'status_update',
            title: 'Appointment Confirmed',
            body: `Dr. Kanugula Sudheer confirmed your ${modeName} (${bookingRefStr}) on ${nextDate} at ${nextSlot}.`,
            actionTab: 'visits',
          });
        } else if (nextStatus === 'rejected') {
          await createPatientNotification(db, {
            patientEmail: pEmail,
            patientPhone: pPhone,
            bookingRef: bookingRefStr,
            category: 'status_update',
            title: 'Appointment Request Declined',
            body: `Your booking request ${bookingRefStr} could not be accommodated. Please select another available slot.`,
            actionTab: 'book',
          });
        } else if (nextStatus === 'cancelled') {
          await createPatientNotification(db, {
            patientEmail: pEmail,
            patientPhone: pPhone,
            bookingRef: bookingRefStr,
            category: 'status_update',
            title: 'Appointment Cancelled',
            body: `Booking ${bookingRefStr} on ${nextDate} at ${nextSlot} was cancelled by the clinic.`,
            actionTab: 'visits',
          });
        } else if (nextStatus === 'completed') {
          await createPatientNotification(db, {
            patientEmail: pEmail,
            patientPhone: pPhone,
            bookingRef: bookingRefStr,
            category: 'status_update',
            title: 'Consultation Completed',
            body: `Your consultation ${bookingRefStr} has been marked completed. Thank you for visiting.`,
            actionTab: 'visits',
          });
        }
      } else if (
        existing.consultation_type === 'online_video' &&
        nextStatus === 'confirmed' &&
        (videoRoomStatus === 'ready' || videoRoomStatus === 'live') &&
        videoRoomStatus !== prevVideoStatus
      ) {
        await createPatientNotification(db, {
          patientEmail: pEmail,
          patientPhone: pPhone,
          bookingRef: bookingRefStr,
          category: 'video_room',
          title: videoRoomStatus === 'live' ? 'Doctor Joined Video Room' : 'Video Room Ready',
          body: `Your private video room for ${nextDate} at ${nextSlot} is open. Tap to join directly in the app.`,
          actionTab: 'visits',
        });
      }

      const updated = await db.get<Record<string, unknown>>('SELECT * FROM appointments WHERE id = ?', [id]);
      res.json({
        appointment: updated
          ? {
              id: updated.id,
              bookingRef: updated.booking_ref,
              consultationType: updated.consultation_type,
              appointmentDate: updated.appointment_date,
              timeSlot: updated.time_slot,
              patientName: updated.patient_name,
              patientPhone: updated.patient_phone,
              patientEmail: updated.patient_email,
              patientAge: updated.patient_age,
              patientGender: updated.patient_gender,
              reason: updated.reason,
              visitType: updated.visit_type,
              status: updated.status,
              notes: updated.notes,
              videoRoomCode: updated.video_room_code,
              videoPatientToken: updated.video_patient_token,
              videoRoomStatus: updated.video_room_status,
            }
          : null,
      });
    } catch {
      res.status(500).json({ error: 'Failed to update appointment.' });
    }
  });

  // Availability management
  app.get('/api/admin/availability', requireAdmin, async (_req, res) => {
    try {
      const settings = await db.all<Record<string, unknown>>('SELECT * FROM availability_settings');
      const blockedDates = await db.all<Record<string, unknown>>('SELECT * FROM blocked_dates ORDER BY date ASC');
      const blockedSlots = await db.all<Record<string, unknown>>('SELECT * FROM blocked_slots ORDER BY date ASC, time_slot ASC');
      res.json({
        settings: settings.map((s) => ({
          mode: s.mode,
          enabledDays: JSON.parse(String(s.enabled_days_json)),
          startTime: s.start_time,
          endTime: s.end_time,
          slotDurationMinutes: s.slot_duration_minutes,
        })),
        blockedDates,
        blockedSlots,
      });
    } catch {
      res.status(500).json({ error: 'Failed to fetch availability settings.' });
    }
  });

  app.put('/api/admin/availability', requireAdmin, async (req, res) => {
    try {
      const schema = z.object({
        mode: z.enum(['in_person', 'online_video']),
        enabledDays: z.array(z.number().int().min(0).max(6)),
        startTime: z.string().regex(/^\d{2}:\d{2}$/),
        endTime: z.string().regex(/^\d{2}:\d{2}$/),
        slotDurationMinutes: z.coerce.number().int().min(10).max(90),
      });
      const parsed = schema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: 'Invalid schedule configuration.' });
        return;
      }

      const d = parsed.data;
      const now = new Date().toISOString();
      await db.run(
        `UPDATE availability_settings
         SET enabled_days_json = ?, start_time = ?, end_time = ?, slot_duration_minutes = ?, updated_at = ?
         WHERE mode = ?`,
        [JSON.stringify(d.enabledDays), d.startTime, d.endTime, d.slotDurationMinutes, now, d.mode]
      );
      res.json({ ok: true });
    } catch {
      res.status(500).json({ error: 'Failed to save schedule settings.' });
    }
  });

  app.post('/api/admin/blocked-dates', requireAdmin, async (req, res) => {
    try {
      const schema = z.object({
        date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
        mode: z.enum(['in_person', 'online_video', 'all']),
        reason: z.string().max(200).optional(),
      });
      const parsed = schema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: 'Invalid blocked date input.' });
        return;
      }
      const d = parsed.data;
      const existing = await db.get<{ id: number }>(
        'SELECT id FROM blocked_dates WHERE date = ? AND mode = ?',
        [d.date, d.mode]
      );
      if (!existing) {
        await db.run(
          'INSERT INTO blocked_dates (date, mode, reason, created_at) VALUES (?, ?, ?, ?)',
          [d.date, d.mode, d.reason || 'Unavailable', new Date().toISOString()]
        );
      }
      res.status(201).json({ ok: true });
    } catch {
      res.status(500).json({ error: 'Failed to block date.' });
    }
  });

  app.delete('/api/admin/blocked-dates/:id', requireAdmin, async (req, res) => {
    try {
      await db.run('DELETE FROM blocked_dates WHERE id = ?', [Number(req.params.id)]);
      res.json({ ok: true });
    } catch {
      res.status(500).json({ error: 'Failed to remove blocked date.' });
    }
  });

  app.post('/api/admin/blocked-slots', requireAdmin, async (req, res) => {
    try {
      const schema = z.object({
        date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
        timeSlot: z.string().regex(/^\d{2}:\d{2}$/),
        mode: z.enum(['in_person', 'online_video', 'all']),
        reason: z.string().max(200).optional(),
      });
      const parsed = schema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: 'Invalid blocked slot input.' });
        return;
      }
      const d = parsed.data;
      const existing = await db.get<{ id: number }>(
        'SELECT id FROM blocked_slots WHERE date = ? AND time_slot = ? AND mode = ?',
        [d.date, d.timeSlot, d.mode]
      );
      if (!existing) {
        await db.run(
          'INSERT INTO blocked_slots (date, time_slot, mode, reason, created_at) VALUES (?, ?, ?, ?, ?)',
          [d.date, d.timeSlot, d.mode, d.reason || 'Blocked by doctor', new Date().toISOString()]
        );
      }
      res.status(201).json({ ok: true });
    } catch {
      res.status(500).json({ error: 'Failed to block time slot.' });
    }
  });

  app.delete('/api/admin/blocked-slots/:id', requireAdmin, async (req, res) => {
    try {
      await db.run('DELETE FROM blocked_slots WHERE id = ?', [Number(req.params.id)]);
      res.json({ ok: true });
    } catch {
      res.status(500).json({ error: 'Failed to unblock slot.' });
    }
  });

  // Content management (Site Config & Health Articles)
  app.put('/api/admin/config', requireAdmin, async (req, res) => {
    try {
      const { config } = req.body as { config: Record<string, unknown> };
      if (!config || typeof config !== 'object') {
        res.status(400).json({ error: 'Invalid configuration object.' });
        return;
      }
      const now = new Date().toISOString();
      await db.run(
        'UPDATE site_config SET value_json = ?, updated_at = ? WHERE key = ?',
        [JSON.stringify(config), now, 'main']
      );
      res.json({ ok: true, config });
    } catch {
      res.status(500).json({ error: 'Failed to update site configuration.' });
    }
  });

  app.get('/api/admin/articles', requireAdmin, async (_req, res) => {
    try {
      const rows = await db.all<Record<string, unknown>>('SELECT * FROM health_articles ORDER BY id DESC');
      res.json({
        articles: rows.map((a) => ({
          id: a.id,
          slug: a.slug,
          title: a.title,
          category: a.category,
          summary: a.summary,
          content: a.content,
          imageUrl: a.image_url,
          readTime: a.read_time,
          featured: Boolean(a.featured),
          published: Boolean(a.published),
          reviewStatus: a.review_status,
        })),
      });
    } catch {
      res.status(500).json({ error: 'Failed to load articles.' });
    }
  });

  app.post('/api/admin/articles', requireAdmin, async (req, res) => {
    try {
      const schema = z.object({
        title: z.string().trim().min(3),
        category: z.string().trim().min(2),
        summary: z.string().trim().min(10),
        content: z.string().trim().min(20),
        imageUrl: z.string().trim().min(1),
        readTime: z.string().trim().default('4 min read'),
        featured: z.boolean().default(false),
        published: z.boolean().default(true),
        reviewStatus: z.string().trim().default('Educational Resource — General Awareness'),
      });
      const parsed = schema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: 'Invalid article fields.' });
        return;
      }
      const d = parsed.data;
      const baseSlug = d.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
      const slug = `${baseSlug}-${crypto.randomBytes(2).toString('hex')}`;
      const now = new Date().toISOString();

      await db.run(
        `INSERT INTO health_articles
         (slug, title, category, summary, content, image_url, read_time, featured, published, review_status, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          slug,
          d.title,
          d.category,
          d.summary,
          d.content,
          d.imageUrl,
          d.readTime,
          d.featured ? 1 : 0,
          d.published ? 1 : 0,
          d.reviewStatus,
          now,
          now,
        ]
      );
      res.status(201).json({ ok: true, slug });
    } catch {
      res.status(500).json({ error: 'Failed to create article.' });
    }
  });

  app.put('/api/admin/articles/:id', requireAdmin, async (req, res) => {
    try {
      const id = Number(req.params.id);
      const schema = z.object({
        title: z.string().trim().min(3),
        category: z.string().trim().min(2),
        summary: z.string().trim().min(10),
        content: z.string().trim().min(20),
        imageUrl: z.string().trim().min(1),
        readTime: z.string().trim(),
        featured: z.boolean(),
        published: z.boolean(),
        reviewStatus: z.string().trim(),
      });
      const parsed = schema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: 'Invalid article update.' });
        return;
      }
      const d = parsed.data;
      await db.run(
        `UPDATE health_articles
         SET title = ?, category = ?, summary = ?, content = ?, image_url = ?, read_time = ?, featured = ?, published = ?, review_status = ?, updated_at = ?
         WHERE id = ?`,
        [
          d.title,
          d.category,
          d.summary,
          d.content,
          d.imageUrl,
          d.readTime,
          d.featured ? 1 : 0,
          d.published ? 1 : 0,
          d.reviewStatus,
          new Date().toISOString(),
          id,
        ]
      );
      res.json({ ok: true });
    } catch {
      res.status(500).json({ error: 'Failed to update article.' });
    }
  });

  app.delete('/api/admin/articles/:id', requireAdmin, async (req, res) => {
    try {
      await db.run('DELETE FROM health_articles WHERE id = ?', [Number(req.params.id)]);
      res.json({ ok: true });
    } catch {
      res.status(500).json({ error: 'Failed to delete article.' });
    }
  });

  app.get('/api/admin/messages', requireAdmin, async (_req, res) => {
    try {
      const rows = await db.all<Record<string, unknown>>('SELECT * FROM contact_messages ORDER BY id DESC');
      res.json({ messages: rows });
    } catch {
      res.status(500).json({ error: 'Failed to fetch contact messages.' });
    }
  });

  app.patch('/api/admin/messages/:id', requireAdmin, async (req, res) => {
    try {
      const status = req.body?.status === 'read' ? 'read' : 'unread';
      await db.run('UPDATE contact_messages SET status = ? WHERE id = ?', [status, Number(req.params.id)]);
      res.json({ ok: true });
    } catch {
      res.status(500).json({ error: 'Failed to update message status.' });
    }
  });

  // Production static serving (if dist exists)
  const distDir = path.resolve(process.cwd(), 'dist');
  if (fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api') || req.path.startsWith('/ws')) {
        next();
        return;
      }
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const server = http.createServer(app);
  attachVideoSignaling(server, db);

  server.listen(PORT, () => {
    console.log(`Dr. Kanugula Sudheer API & Signaling server listening on http://localhost:${PORT}`);
  });
}

main().catch((err) => {
  console.error('Fatal server startup error:', err);
  process.exit(1);
});
