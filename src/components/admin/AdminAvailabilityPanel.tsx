import React, { useEffect, useState } from 'react';
import { CalendarOff, Clock, Plus, Save, Trash2 } from 'lucide-react';
import { api } from '../../services/api';
import { AvailabilitySetting, BlockedDateRecord, BlockedSlotRecord } from '../../types';

const DAY_LABELS = [
  { day: 0, short: 'Sun' },
  { day: 1, short: 'Mon' },
  { day: 2, short: 'Tue' },
  { day: 3, short: 'Wed' },
  { day: 4, short: 'Thu' },
  { day: 5, short: 'Fri' },
  { day: 6, short: 'Sat' },
];

export const AdminAvailabilityPanel: React.FC = () => {
  const [settings, setSettings] = useState<AvailabilitySetting[]>([]);
  const [blockedDates, setBlockedDates] = useState<BlockedDateRecord[]>([]);
  const [blockedSlots, setBlockedSlots] = useState<BlockedSlotRecord[]>([]);
  const [message, setMessage] = useState<string | null>(null);

  const [newBlockDate, setNewBlockDate] = useState('');
  const [newBlockDateMode, setNewBlockDateMode] = useState('all');
  const [newBlockDateReason, setNewBlockDateReason] = useState('');

  const [newBlockSlotDate, setNewBlockSlotDate] = useState('');
  const [newBlockSlotTime, setNewBlockSlotTime] = useState('10:00');
  const [newBlockSlotMode, setNewBlockSlotMode] = useState('in_person');
  const [newBlockSlotReason, setNewBlockSlotReason] = useState('');

  const load = async () => {
    const res = await api.adminGetAvailability();
    setSettings(res.settings);
    setBlockedDates(res.blockedDates);
    setBlockedSlots(res.blockedSlots);
  };

  useEffect(() => {
    load().catch(() => {});
  }, []);

  const toggleDay = (mode: string, dayNum: number) => {
    setSettings((prev) =>
      prev.map((s) => {
        if (s.mode !== mode) return s;
        const exists = s.enabledDays.includes(dayNum);
        const nextDays = exists
          ? s.enabledDays.filter((d) => d !== dayNum)
          : [...s.enabledDays, dayNum].sort();
        return { ...s, enabledDays: nextDays };
      })
    );
  };

  const updateSettingField = (mode: string, field: keyof AvailabilitySetting, value: string | number) => {
    setSettings((prev) =>
      prev.map((s) => (s.mode === mode ? { ...s, [field]: value } : s))
    );
  };

  const saveSchedule = async (setting: AvailabilitySetting) => {
    setMessage(null);
    await api.adminSaveAvailability(setting);
    setMessage(
      `Saved ${setting.mode === 'in_person' ? 'In-Person Clinic' : 'Online Video'} schedule.`
    );
  };

  const addBlockedDate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBlockDate) return;
    await api.adminAddBlockedDate({
      date: newBlockDate,
      mode: newBlockDateMode,
      reason: newBlockDateReason || 'Unavailable',
    });
    setNewBlockDate('');
    setNewBlockDateReason('');
    await load();
  };

  const addBlockedSlot = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBlockSlotDate || !newBlockSlotTime) return;
    await api.adminAddBlockedSlot({
      date: newBlockSlotDate,
      timeSlot: newBlockSlotTime,
      mode: newBlockSlotMode,
      reason: newBlockSlotReason || 'Blocked by doctor',
    });
    setNewBlockSlotReason('');
    await load();
  };

  return (
    <div className="space-y-6">
      {message && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm font-medium text-emerald-800">
          {message}
        </div>
      )}

      {/* Weekly Schedules */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {settings.map((setting) => (
          <div
            key={setting.mode}
            className="rounded-2xl bg-white p-6 border border-slate-200 space-y-5"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-heading text-base font-bold text-slate-900">
                  {setting.mode === 'in_person'
                    ? 'In-Person Clinic Availability'
                    : 'Online Video Availability'}
                </h3>
                <p className="text-xs text-slate-500">
                  Configure active days, working hours, and slot intervals
                </p>
              </div>
              <button
                type="button"
                onClick={() => saveSchedule(setting)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#123C3A] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#1C7770]"
              >
                <Save className="h-3.5 w-3.5" /> Save
              </button>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-2">
                Consultation Days
              </label>
              <div className="flex flex-wrap gap-1.5">
                {DAY_LABELS.map((item) => {
                  const active = setting.enabledDays.includes(item.day);
                  return (
                    <button
                      key={item.day}
                      type="button"
                      onClick={() => toggleDay(setting.mode, item.day)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold border transition-colors ${
                        active
                          ? 'bg-[#123C3A] text-white border-[#123C3A]'
                          : 'bg-slate-50 text-slate-600 border-slate-200'
                      }`}
                    >
                      {item.short}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Start</label>
                <input
                  type="time"
                  value={setting.startTime}
                  onChange={(e) => updateSettingField(setting.mode, 'startTime', e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">End</label>
                <input
                  type="time"
                  value={setting.endTime}
                  onChange={(e) => updateSettingField(setting.mode, 'endTime', e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Slot (mins)
                </label>
                <select
                  value={setting.slotDurationMinutes}
                  onChange={(e) =>
                    updateSettingField(setting.mode, 'slotDurationMinutes', Number(e.target.value))
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                >
                  <option value={15}>15 min</option>
                  <option value={20}>20 min</option>
                  <option value={30}>30 min</option>
                  <option value={45}>45 min</option>
                  <option value={60}>60 min</option>
                </select>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Block Dates & Individual Time Slots */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Block Dates */}
        <div className="rounded-2xl bg-white p-6 border border-slate-200 space-y-4">
          <div className="flex items-center gap-2">
            <CalendarOff className="h-4 w-4 text-[#1C7770]" />
            <h3 className="font-heading text-base font-bold text-slate-900">Block Specific Dates</h3>
          </div>

          <form onSubmit={addBlockedDate} className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <input
              type="date"
              required
              value={newBlockDate}
              onChange={(e) => setNewBlockDate(e.target.value)}
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
            />
            <select
              value={newBlockDateMode}
              onChange={(e) => setNewBlockDateMode(e.target.value)}
              className="rounded-xl border border-slate-200 px-3 py-2 text-xs"
            >
              <option value="all">Both Modes</option>
              <option value="in_person">In-Person Only</option>
              <option value="online_video">Online Video Only</option>
            </select>
            <div className="flex gap-2">
              <input
                type="text"
                value={newBlockDateReason}
                onChange={(e) => setNewBlockDateReason(e.target.value)}
                placeholder="Reason"
                className="flex-1 min-w-0 rounded-xl border border-slate-200 px-3 py-2 text-xs"
              />
              <button
                type="submit"
                className="rounded-xl bg-[#123C3A] px-3 py-2 text-xs font-semibold text-white hover:bg-[#1C7770]"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </form>

          <div className="divide-y divide-slate-100 max-h-56 overflow-y-auto">
            {blockedDates.length === 0 ? (
              <p className="text-xs text-slate-500 py-4">No dates currently blocked.</p>
            ) : (
              blockedDates.map((bd) => (
                <div key={bd.id} className="py-2.5 flex items-center justify-between text-xs">
                  <div>
                    <span className="font-semibold text-slate-900">{bd.date}</span>{' '}
                    <span className="text-slate-500">({bd.mode})</span>
                    {bd.reason && <span className="text-slate-500"> — {bd.reason}</span>}
                  </div>
                  <button
                    type="button"
                    onClick={() => api.adminRemoveBlockedDate(bd.id).then(load)}
                    className="text-rose-600 hover:text-rose-800 p-1"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Block Individual Time Slots */}
        <div className="rounded-2xl bg-white p-6 border border-slate-200 space-y-4">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-[#1C7770]" />
            <h3 className="font-heading text-base font-bold text-slate-900">
              Block Individual Time Slots
            </h3>
          </div>

          <form onSubmit={addBlockedSlot} className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <input
              type="date"
              required
              value={newBlockSlotDate}
              onChange={(e) => setNewBlockSlotDate(e.target.value)}
              className="rounded-xl border border-slate-200 px-2.5 py-2 text-xs"
            />
            <input
              type="time"
              required
              value={newBlockSlotTime}
              onChange={(e) => setNewBlockSlotTime(e.target.value)}
              className="rounded-xl border border-slate-200 px-2.5 py-2 text-xs"
            />
            <select
              value={newBlockSlotMode}
              onChange={(e) => setNewBlockSlotMode(e.target.value)}
              className="rounded-xl border border-slate-200 px-2.5 py-2 text-xs"
            >
              <option value="in_person">In-Person</option>
              <option value="online_video">Online Video</option>
              <option value="all">Both</option>
            </select>
            <button
              type="submit"
              className="rounded-xl bg-[#123C3A] px-3 py-2 text-xs font-semibold text-white hover:bg-[#1C7770] inline-flex items-center justify-center gap-1"
            >
              <Plus className="h-3.5 w-3.5" /> Block
            </button>
          </form>

          <div className="divide-y divide-slate-100 max-h-56 overflow-y-auto">
            {blockedSlots.length === 0 ? (
              <p className="text-xs text-slate-500 py-4">No individual slots blocked.</p>
            ) : (
              blockedSlots.map((bs) => (
                <div key={bs.id} className="py-2.5 flex items-center justify-between text-xs">
                  <div>
                    <span className="font-semibold text-slate-900">
                      {bs.date} @ {bs.time_slot}
                    </span>{' '}
                    <span className="text-slate-500">({bs.mode})</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => api.adminRemoveBlockedSlot(bs.id).then(load)}
                    className="text-rose-600 hover:text-rose-800 p-1"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
