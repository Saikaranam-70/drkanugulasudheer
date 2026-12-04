import { DbClient } from './db.js';

export type ConsultationMode = 'in_person' | 'online_video';

export interface AvailabilitySettingRow {
  id: number;
  mode: ConsultationMode;
  enabled_days_json: string;
  start_time: string;
  end_time: string;
  slot_duration_minutes: number;
  updated_at: string;
}

export interface SlotInfo {
  time: string;
  label: string;
  available: boolean;
  reason?: 'booked' | 'blocked' | 'past';
}

export function getTodayIST(): string {
  const now = new Date();
  const ist = new Date(now.toLocaleString('en-US', { timeZone: 'Asia/Kolkata' }));
  const y = ist.getFullYear();
  const m = String(ist.getMonth() + 1).padStart(2, '0');
  const d = String(ist.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getNowMinutesIST(): number {
  const now = new Date();
  const ist = new Date(now.toLocaleString('en-US', { timeZone: 'Asia/Kolkata' }));
  return ist.getHours() * 60 + ist.getMinutes();
}

export function parseTimeToMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

export function formatMinutesToHHMM(totalMinutes: number): string {
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function formatTimeLabel(hhmm: string): string {
  const [hStr, mStr] = hhmm.split(':');
  const h = Number(hStr);
  const period = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${mStr} ${period}`;
}

export function getDayOfWeekFromDateStr(dateStr: string): number {
  // dateStr is YYYY-MM-DD; compute UTC noon to avoid timezone shifts
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
  return dt.getUTCDay(); // 0=Sun..6=Sat
}

export async function getAvailabilityForDate(
  db: DbClient,
  dateStr: string,
  mode: ConsultationMode
): Promise<{
  date: string;
  mode: ConsultationMode;
  isAvailableDay: boolean;
  blockedReason?: string;
  slots: SlotInfo[];
}> {
  const today = getTodayIST();
  if (dateStr < today) {
    return { date: dateStr, mode, isAvailableDay: false, blockedReason: 'Past date', slots: [] };
  }

  const setting = await db.get<AvailabilitySettingRow>(
    'SELECT * FROM availability_settings WHERE mode = ?',
    [mode]
  );

  if (!setting) {
    return { date: dateStr, mode, isAvailableDay: false, blockedReason: 'Schedule not configured', slots: [] };
  }

  const enabledDays = JSON.parse(setting.enabled_days_json) as number[];
  const dow = getDayOfWeekFromDateStr(dateStr);

  if (!enabledDays.includes(dow)) {
    return {
      date: dateStr,
      mode,
      isAvailableDay: false,
      blockedReason: 'Consultations not scheduled on this day',
      slots: [],
    };
  }

  const blockedDate = await db.get<{ reason: string }>(
    "SELECT reason FROM blocked_dates WHERE date = ? AND (mode = ? OR mode = 'all')",
    [dateStr, mode]
  );

  if (blockedDate) {
    return {
      date: dateStr,
      mode,
      isAvailableDay: false,
      blockedReason: blockedDate.reason || 'Date unavailable',
      slots: [],
    };
  }

  const blockedSlotRows = await db.all<{ time_slot: string }>(
    "SELECT time_slot FROM blocked_slots WHERE date = ? AND (mode = ? OR mode = 'all')",
    [dateStr, mode]
  );
  const blockedSlotSet = new Set(blockedSlotRows.map((r) => r.time_slot));

  const bookedRows = await db.all<{ time_slot: string }>(
    "SELECT time_slot FROM appointments WHERE appointment_date = ? AND consultation_type = ? AND status NOT IN ('cancelled', 'rejected')",
    [dateStr, mode]
  );
  const bookedSet = new Set(bookedRows.map((r) => r.time_slot));

  const startMin = parseTimeToMinutes(setting.start_time);
  const endMin = parseTimeToMinutes(setting.end_time);
  const duration = Math.max(10, setting.slot_duration_minutes || 20);
  const nowMinutes = dateStr === today ? getNowMinutesIST() + 15 : -1;

  const slots: SlotInfo[] = [];
  for (let m = startMin; m + duration <= endMin; m += duration) {
    const time = formatMinutesToHHMM(m);
    const label = formatTimeLabel(time);
    let available = true;
    let reason: SlotInfo['reason'];

    if (dateStr === today && m <= nowMinutes) {
      available = false;
      reason = 'past';
    } else if (blockedSlotSet.has(time)) {
      available = false;
      reason = 'blocked';
    } else if (bookedSet.has(time)) {
      available = false;
      reason = 'booked';
    }

    slots.push({ time, label, available, reason });
  }

  return {
    date: dateStr,
    mode,
    isAvailableDay: slots.some((s) => s.available),
    slots,
  };
}

export async function getCalendarMonthStatus(
  db: DbClient,
  monthStr: string,
  mode: ConsultationMode
): Promise<{
  month: string;
  mode: ConsultationMode;
  days: Array<{ date: string; available: boolean; availableCount: number; reason?: string }>;
}> {
  const [yStr, mStr] = monthStr.split('-');
  const year = Number(yStr);
  const month = Number(mStr);
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();

  const days: Array<{ date: string; available: boolean; availableCount: number; reason?: string }> = [];
  for (let day = 1; day <= daysInMonth; day++) {
    const dateStr = `${yStr}-${mStr}-${String(day).padStart(2, '0')}`;
    const info = await getAvailabilityForDate(db, dateStr, mode);
    const availableCount = info.slots.filter((s) => s.available).length;
    days.push({
      date: dateStr,
      available: availableCount > 0,
      availableCount,
      reason: info.blockedReason,
    });
  }

  return { month: monthStr, mode, days };
}
