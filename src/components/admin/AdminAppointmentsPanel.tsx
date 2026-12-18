import React, { useState } from 'react';
import {
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Eye,
  Filter,
  Search,
  Video,
  X,
  XCircle,
} from 'lucide-react';
import { api } from '../../services/api';
import { AppointmentRecord, AppointmentStatus } from '../../types';

interface AdminAppointmentsPanelProps {
  appointments: AppointmentRecord[];
  onRefresh: () => Promise<void>;
  search: string;
  setSearch: (v: string) => void;
  dateFilter: string;
  setDateFilter: (v: string) => void;
  typeFilter: string;
  setTypeFilter: (v: string) => void;
  statusFilter: string;
  setStatusFilter: (v: string) => void;
}

const STATUS_BADGES: Record<AppointmentStatus, string> = {
  pending: 'bg-amber-50 text-amber-800 border-amber-200',
  confirmed: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  completed: 'bg-slate-100 text-slate-700 border-slate-200',
  cancelled: 'bg-rose-50 text-rose-700 border-rose-200',
  rejected: 'bg-red-50 text-red-700 border-red-200',
};

export const AdminAppointmentsPanel: React.FC<AdminAppointmentsPanelProps> = ({
  appointments,
  onRefresh,
  search,
  setSearch,
  dateFilter,
  setDateFilter,
  typeFilter,
  setTypeFilter,
  statusFilter,
  setStatusFilter,
}) => {
  const [selected, setSelected] = useState<AppointmentRecord | null>(null);
  const [rescheduleDate, setRescheduleDate] = useState('');
  const [rescheduleTime, setRescheduleTime] = useState('');
  const [notes, setNotes] = useState('');
  const [busyId, setBusyId] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const openDetails = (appt: AppointmentRecord) => {
    setSelected(appt);
    setRescheduleDate(appt.appointmentDate);
    setRescheduleTime(appt.timeSlot);
    setNotes(appt.notes || '');
    setFeedback(null);
  };

  const updateStatus = async (id: number, status: AppointmentStatus) => {
    setBusyId(id);
    setFeedback(null);
    try {
      await api.adminUpdateAppointment(id, { status });
      await onRefresh();
      if (selected?.id === id) {
        setSelected((prev) => (prev ? { ...prev, status } : null));
      }
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Update failed.');
    } finally {
      setBusyId(null);
    }
  };

  const handleSaveRescheduleAndNotes = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected?.id) return;
    setBusyId(selected.id);
    setFeedback(null);
    try {
      const res = await api.adminUpdateAppointment(selected.id, {
        appointmentDate: rescheduleDate,
        timeSlot: rescheduleTime,
        notes,
      });
      await onRefresh();
      if (res.appointment) setSelected(res.appointment);
      setFeedback('Appointment details updated.');
    } catch (err) {
      setFeedback(err instanceof Error ? err.message : 'Failed to reschedule.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-5">
      {/* Filters */}
      <div className="rounded-2xl bg-white p-4 border border-slate-200 flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search patient name, phone, booking ref..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 py-2 text-sm focus:bg-white focus:border-[#1C7770] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
            <Filter className="h-3.5 w-3.5" />
          </div>
          <input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700"
          />
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700"
          >
            <option value="all">All Types</option>
            <option value="in_person">In-Person</option>
            <option value="online_video">Online Video</option>
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700"
          >
            <option value="all">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
            <option value="rejected">Rejected</option>
          </select>
          {(search || dateFilter || typeFilter !== 'all' || statusFilter !== 'all') && (
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setDateFilter('');
                setTypeFilter('all');
                setStatusFilter('all');
              }}
              className="text-xs font-semibold text-[#1C7770] hover:underline px-2"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500">
                <th className="py-3.5 px-4 font-semibold">Ref & Patient</th>
                <th className="py-3.5 px-4 font-semibold">Schedule</th>
                <th className="py-3.5 px-4 font-semibold">Type</th>
                <th className="py-3.5 px-4 font-semibold">Status</th>
                <th className="py-3.5 px-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {appointments.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-slate-500 text-sm">
                    No appointments match the selected filters.
                  </td>
                </tr>
              ) : (
                appointments.map((appt) => (
                  <tr key={appt.id} className="hover:bg-slate-50/70">
                    <td className="py-3.5 px-4">
                      <div className="font-mono text-xs font-semibold text-[#1C7770]">
                        {appt.bookingRef}
                      </div>
                      <div className="font-semibold text-slate-900">{appt.patientName}</div>
                      <div className="text-xs text-slate-500">
                        {appt.patientPhone} • {appt.patientAge}y {appt.patientGender}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div className="font-medium text-slate-900 flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5 text-slate-400" />
                        {appt.appointmentDate}
                      </div>
                      <div className="text-xs text-slate-500 flex items-center gap-1.5 mt-0.5">
                        <Clock className="h-3.5 w-3.5 text-slate-400" />
                        {appt.timeSlot} ({appt.visitType})
                      </div>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      {appt.consultationType === 'online_video' ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 text-teal-800 px-2.5 py-1 text-xs font-semibold">
                          <Video className="h-3 w-3" /> Video
                        </span>
                      ) : (
                        <span className="inline-flex items-center rounded-full bg-slate-100 text-slate-700 px-2.5 py-1 text-xs font-semibold">
                          In-Person
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${
                          STATUS_BADGES[appt.status]
                        }`}
                      >
                        {appt.status}
                      </span>
                      {appt.paymentStatus === 'paid' && (
                        <div className="mt-1 text-[11px] font-semibold text-emerald-700">
                          Paid ₹{appt.paymentAmountInr || 0}
                        </div>
                      )}
                      {(appt.paymentStatus === 'refunded' || appt.paymentStatus === 'refund_pending') && (
                        <div className="mt-1 text-[11px] font-semibold text-amber-700">
                          {appt.paymentStatus === 'refunded' ? 'Refunded' : 'Refund Pending'}
                        </div>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        {appt.status === 'pending' && appt.id && (
                          <>
                            <button
                              type="button"
                              disabled={busyId === appt.id}
                              onClick={() => updateStatus(appt.id!, 'confirmed')}
                              title="Approve Appointment"
                              className="rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 inline-flex items-center gap-1"
                            >
                              <Check className="h-3.5 w-3.5" /> Approve
                            </button>
                            <button
                              type="button"
                              disabled={busyId === appt.id}
                              onClick={() => updateStatus(appt.id!, 'rejected')}
                              title="Reject Appointment"
                              className="rounded-lg bg-rose-50 text-rose-700 border border-rose-200 px-2.5 py-1.5 text-xs font-semibold hover:bg-rose-100 inline-flex items-center gap-1"
                            >
                              <XCircle className="h-3.5 w-3.5" /> Reject
                            </button>
                          </>
                        )}
                        {appt.status === 'confirmed' && appt.id && (
                          <button
                            type="button"
                            disabled={busyId === appt.id}
                            onClick={() => updateStatus(appt.id!, 'completed')}
                            className="rounded-lg bg-[#123C3A] px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-[#1C7770] inline-flex items-center gap-1"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" /> Complete
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => openDetails(appt)}
                          className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 inline-flex items-center gap-1"
                        >
                          <Eye className="h-3.5 w-3.5" /> Details
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Appointment Details & Reschedule Drawer/Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-xl border border-slate-200 space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between border-b border-slate-100 pb-4">
              <div>
                <span className="font-mono text-xs font-bold text-[#1C7770]">
                  {selected.bookingRef}
                </span>
                <h3 className="text-lg font-bold text-slate-900">{selected.patientName}</h3>
                <p className="text-xs text-slate-500">
                  {selected.patientPhone}
                  {selected.patientEmail ? ` • ${selected.patientEmail}` : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs bg-slate-50 p-4 rounded-xl">
              <div>
                <span className="text-slate-500 block">Age & Gender</span>
                <span className="font-semibold text-slate-900">
                  {selected.patientAge} yrs • {selected.patientGender}
                </span>
              </div>
              <div>
                <span className="text-slate-500 block">Visit & Mode</span>
                <span className="font-semibold text-slate-900">
                  {selected.visitType} •{' '}
                  {selected.consultationType === 'online_video' ? 'Online Video' : 'In-Person'}
                </span>
              </div>
              <div className="col-span-2">
                <span className="text-slate-500 block">Reason for Consultation</span>
                <span className="font-medium text-slate-800">{selected.reason}</span>
              </div>
            </div>

            {feedback && (
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-xs font-medium text-emerald-800">
                {feedback}
              </div>
            )}

            <form onSubmit={handleSaveRescheduleAndNotes} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Reschedule Date
                  </label>
                  <input
                    type="date"
                    value={rescheduleDate}
                    onChange={(e) => setRescheduleDate(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Time Slot (HH:MM)
                  </label>
                  <input
                    type="time"
                    value={rescheduleTime}
                    onChange={(e) => setRescheduleTime(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Clinical / Admin Notes
                </label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Optional internal notes..."
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
                <div className="flex flex-wrap gap-2">
                  {selected.id && selected.status !== 'cancelled' && (
                    <button
                      type="button"
                      onClick={() => updateStatus(selected.id!, 'cancelled')}
                      className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                    >
                      Cancel Appointment
                    </button>
                  )}
                  {selected.id && selected.status !== 'confirmed' && (
                    <button
                      type="button"
                      onClick={() => updateStatus(selected.id!, 'confirmed')}
                      className="rounded-xl bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                    >
                      Approve
                    </button>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={busyId === selected.id}
                  className="rounded-xl bg-[#123C3A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1C7770]"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
