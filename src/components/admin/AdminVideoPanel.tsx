import React, { useState } from 'react';
import { Check, Copy, ExternalLink, Lock, ShieldOff, Video } from 'lucide-react';
import { api, getStoredAdminToken } from '../../services/api';
import { AppointmentRecord } from '../../types';
import { VideoCallRoom } from '../VideoCallRoom';

interface AdminVideoPanelProps {
  appointments: AppointmentRecord[];
  onRefresh: () => Promise<void>;
}

export const AdminVideoPanel: React.FC<AdminVideoPanelProps> = ({ appointments, onRefresh }) => {
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [activeRoom, setActiveRoom] = useState<AppointmentRecord | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);

  const onlineAppointments = appointments.filter((a) => a.consultationType === 'online_video');

  const handleActivateRoom = async (appt: AppointmentRecord) => {
    if (!appt.id) return;
    setBusyId(appt.id);
    try {
      await api.adminUpdateAppointment(appt.id, {
        status: 'confirmed',
        createVideoRoom: true,
        videoRoomStatus: 'ready',
      });
      await onRefresh();
    } finally {
      setBusyId(null);
    }
  };

  const handleRevokeRoom = async (appt: AppointmentRecord) => {
    if (!appt.id) return;
    setBusyId(appt.id);
    try {
      await api.adminUpdateAppointment(appt.id, {
        videoRoomStatus: 'revoked',
      });
      await onRefresh();
    } finally {
      setBusyId(null);
    }
  };

  const copyPatientLink = async (appt: AppointmentRecord) => {
    if (!appt.videoRoomCode || !appt.videoPatientToken || !appt.id) return;
    const link = `${window.location.origin}/video-room/${appt.videoRoomCode}?token=${appt.videoPatientToken}`;
    await navigator.clipboard.writeText(link);
    setCopiedId(appt.id);
    setTimeout(() => setCopiedId(null), 2200);
  };

  const adminToken = getStoredAdminToken() || '';

  return (
    <div className="space-y-6">
      {activeRoom && activeRoom.videoRoomCode && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-heading text-base font-bold text-slate-900">
              Active Doctor Video Consultation
            </h3>
            <button
              type="button"
              onClick={() => setActiveRoom(null)}
              className="text-xs font-semibold text-slate-600 hover:text-slate-900"
            >
              Close Room View
            </button>
          </div>
          <VideoCallRoom
            roomCode={activeRoom.videoRoomCode}
            role="doctor"
            wsToken={adminToken}
            bookingRef={activeRoom.bookingRef}
            patientName={activeRoom.patientName}
            appointmentDate={activeRoom.appointmentDate}
            timeSlot={activeRoom.timeSlot}
            onExit={async () => {
              if (activeRoom.id) {
                await api.adminUpdateAppointment(activeRoom.id, { videoRoomStatus: 'ended' });
                await onRefresh();
              }
              setActiveRoom(null);
            }}
          />
        </div>
      )}

      <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-heading text-base font-bold text-slate-900">
              Online Video Consultation Rooms
            </h3>
            <p className="text-xs text-slate-500">
              Private meeting rooms are restricted to confirmed appointments with valid tokens.
            </p>
          </div>
        </div>

        <div className="divide-y divide-slate-100">
          {onlineAppointments.length === 0 ? (
            <div className="p-10 text-center text-sm text-slate-500">
              No online video appointments scheduled yet.
            </div>
          ) : (
            onlineAppointments.map((appt) => {
              const isReady =
                appt.status === 'confirmed' &&
                (appt.videoRoomStatus === 'ready' || appt.videoRoomStatus === 'live');
              return (
                <div
                  key={appt.id}
                  className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-slate-50/70"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-[#1C7770]">
                        {appt.bookingRef}
                      </span>
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold capitalize text-slate-700">
                        Appt: {appt.status}
                      </span>
                      <span className="rounded-full bg-teal-50 px-2.5 py-0.5 text-[11px] font-semibold text-teal-800">
                        Room: {appt.videoRoomStatus}
                      </span>
                    </div>
                    <p className="font-semibold text-slate-900">
                      {appt.patientName} ({appt.patientPhone})
                    </p>
                    <p className="text-xs text-slate-500">
                      {appt.appointmentDate} at {appt.timeSlot} • {appt.reason}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {!isReady && appt.status !== 'cancelled' && appt.status !== 'rejected' && (
                      <button
                        type="button"
                        disabled={busyId === appt.id}
                        onClick={() => handleActivateRoom(appt)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#123C3A] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#1C7770]"
                      >
                        <Lock className="h-3.5 w-3.5 text-[#B9E4D8]" />
                        <span>Approve & Activate Room</span>
                      </button>
                    )}

                    {isReady && (
                      <>
                        <button
                          type="button"
                          onClick={() => setActiveRoom(appt)}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                        >
                          <Video className="h-3.5 w-3.5" />
                          <span>Join as Doctor</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => copyPatientLink(appt)}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          {copiedId === appt.id ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-emerald-600" />
                              <span>Copied Link</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" />
                              <span>Copy Patient Link</span>
                            </>
                          )}
                        </button>

                        <a
                          href={`/video-room/${appt.videoRoomCode}?role=doctor`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                          title="Open in new tab"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>

                        <button
                          type="button"
                          onClick={() => handleRevokeRoom(appt)}
                          className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                        >
                          <ShieldOff className="h-3.5 w-3.5" />
                          <span>Revoke</span>
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
