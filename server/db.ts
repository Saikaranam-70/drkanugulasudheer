import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import pg from 'pg';

export interface DbClient {
  isPostgres: boolean;
  all<T = Record<string, unknown>>(sql: string, params?: unknown[]): Promise<T[]>;
  get<T = Record<string, unknown>>(sql: string, params?: unknown[]): Promise<T | undefined>;
  run(sql: string, params?: unknown[]): Promise<{ changes: number; lastInsertRowid?: number | string }>;
  exec(sql: string): Promise<void>;
}

function toPgPlaceholders(sql: string): string {
  let idx = 0;
  return sql.replace(/\?/g, () => `$${++idx}`);
}

export async function createDatabase(): Promise<DbClient> {
  const databaseUrl = process.env.DATABASE_URL?.trim();

  if (databaseUrl) {
    const pool = new pg.Pool({ connectionString: databaseUrl });
    await pool.query('SELECT 1');
    return {
      isPostgres: true,
      async all<T>(sql: string, params: unknown[] = []): Promise<T[]> {
        const res = await pool.query(toPgPlaceholders(sql), params);
        return res.rows as T[];
      },
      async get<T>(sql: string, params: unknown[] = []): Promise<T | undefined> {
        const res = await pool.query(toPgPlaceholders(sql), params);
        return res.rows[0] as T | undefined;
      },
      async run(sql: string, params: unknown[] = []) {
        const res = await pool.query(toPgPlaceholders(sql), params);
        return { changes: res.rowCount ?? 0 };
      },
      async exec(sql: string) {
        await pool.query(sql);
      },
    };
  }

  const dataDir = path.resolve(process.cwd(), 'data');
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  const dbPath = path.join(dataDir, 'clinic.db');
  const sqlite = new DatabaseSync(dbPath);
  sqlite.exec('PRAGMA journal_mode = WAL;');
  sqlite.exec('PRAGMA foreign_keys = ON;');

  return {
    isPostgres: false,
    async all<T>(sql: string, params: unknown[] = []): Promise<T[]> {
      const stmt = sqlite.prepare(sql);
      return stmt.all(...(params as never[])) as T[];
    },
    async get<T>(sql: string, params: unknown[] = []): Promise<T | undefined> {
      const stmt = sqlite.prepare(sql);
      return stmt.get(...(params as never[])) as T | undefined;
    },
    async run(sql: string, params: unknown[] = []) {
      const stmt = sqlite.prepare(sql);
      const info = stmt.run(...(params as never[]));
      return {
        changes: Number(info.changes),
        lastInsertRowid: typeof info.lastInsertRowid === 'bigint' ? Number(info.lastInsertRowid) : info.lastInsertRowid,
      };
    },
    async exec(sql: string) {
      sqlite.exec(sql);
    },
  };
}

export async function initSchema(db: DbClient): Promise<void> {
  const autoInc = db.isPostgres ? 'SERIAL PRIMARY KEY' : 'INTEGER PRIMARY KEY AUTOINCREMENT';

  await db.exec(`
    CREATE TABLE IF NOT EXISTS admin_users (
      id ${autoInc},
      username TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'admin',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS site_config (
      key TEXT PRIMARY KEY,
      value_json TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS availability_settings (
      id ${autoInc},
      mode TEXT NOT NULL UNIQUE,
      enabled_days_json TEXT NOT NULL,
      start_time TEXT NOT NULL,
      end_time TEXT NOT NULL,
      slot_duration_minutes INTEGER NOT NULL DEFAULT 20,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS blocked_dates (
      id ${autoInc},
      date TEXT NOT NULL,
      mode TEXT NOT NULL,
      reason TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL,
      UNIQUE(date, mode)
    );

    CREATE TABLE IF NOT EXISTS blocked_slots (
      id ${autoInc},
      date TEXT NOT NULL,
      time_slot TEXT NOT NULL,
      mode TEXT NOT NULL,
      reason TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL,
      UNIQUE(date, time_slot, mode)
    );

    CREATE TABLE IF NOT EXISTS appointments (
      id ${autoInc},
      booking_ref TEXT NOT NULL UNIQUE,
      consultation_type TEXT NOT NULL,
      appointment_date TEXT NOT NULL,
      time_slot TEXT NOT NULL,
      patient_name TEXT NOT NULL,
      patient_phone TEXT NOT NULL,
      patient_email TEXT NOT NULL DEFAULT '',
      patient_age INTEGER NOT NULL,
      patient_gender TEXT NOT NULL,
      reason TEXT NOT NULL,
      visit_type TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      notes TEXT NOT NULL DEFAULT '',
      video_room_code TEXT NOT NULL DEFAULT '',
      video_patient_token TEXT NOT NULL DEFAULT '',
      video_room_status TEXT NOT NULL DEFAULT 'not_created',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS health_articles (
      id ${autoInc},
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      summary TEXT NOT NULL,
      content TEXT NOT NULL,
      image_url TEXT NOT NULL,
      read_time TEXT NOT NULL DEFAULT '4 min read',
      featured INTEGER NOT NULL DEFAULT 0,
      published INTEGER NOT NULL DEFAULT 1,
      review_status TEXT NOT NULL DEFAULT 'Educational Draft — Pending Clinical Sign-Off',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS contact_messages (
      id ${autoInc},
      name TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT NOT NULL DEFAULT '',
      message TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'unread',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS patients (
      id ${autoInc},
      email TEXT NOT NULL UNIQUE,
      full_name TEXT NOT NULL,
      phone TEXT NOT NULL,
      age INTEGER NOT NULL,
      gender TEXT NOT NULL,
      blood_group TEXT NOT NULL DEFAULT '',
      city TEXT NOT NULL DEFAULT '',
      video_credits INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS email_otps (
      id ${autoInc},
      email TEXT NOT NULL,
      otp_hash TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      attempts INTEGER NOT NULL DEFAULT 0,
      used INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS patient_notifications (
      id ${autoInc},
      patient_email TEXT NOT NULL DEFAULT '',
      patient_phone TEXT NOT NULL DEFAULT '',
      booking_ref TEXT NOT NULL DEFAULT '',
      category TEXT NOT NULL DEFAULT 'booking',
      title TEXT NOT NULL,
      body TEXT NOT NULL,
      action_tab TEXT NOT NULL DEFAULT 'visits',
      is_read INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS payment_orders (
      id ${autoInc},
      order_id TEXT NOT NULL UNIQUE,
      consultation_type TEXT NOT NULL,
      appointment_date TEXT NOT NULL,
      time_slot TEXT NOT NULL,
      patient_name TEXT NOT NULL,
      patient_phone TEXT NOT NULL,
      patient_email TEXT NOT NULL DEFAULT '',
      amount_paise INTEGER NOT NULL,
      currency TEXT NOT NULL DEFAULT 'INR',
      status TEXT NOT NULL DEFAULT 'created',
      payment_id TEXT NOT NULL DEFAULT '',
      booking_ref TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL
    );
  `);

  // Safe schema migrations for existing local SQLite or remote Postgres DBs
  const safeMigrations = [
    'ALTER TABLE appointments ADD COLUMN refund_policy_version INTEGER NOT NULL DEFAULT 1',
    'ALTER TABLE appointments ADD COLUMN refund_amount_paise INTEGER',
    "ALTER TABLE appointments ADD COLUMN payment_status TEXT NOT NULL DEFAULT 'unpaid'",
    'ALTER TABLE appointments ADD COLUMN payment_amount_inr INTEGER NOT NULL DEFAULT 0',
    "ALTER TABLE appointments ADD COLUMN razorpay_order_id TEXT NOT NULL DEFAULT ''",
    "ALTER TABLE appointments ADD COLUMN razorpay_payment_id TEXT NOT NULL DEFAULT ''",
    "ALTER TABLE appointments ADD COLUMN razorpay_signature TEXT NOT NULL DEFAULT ''",
  ];
  for (const sql of safeMigrations) {
    try {
      await db.exec(sql);
    } catch {
      // Column already exists
    }
  }
}
