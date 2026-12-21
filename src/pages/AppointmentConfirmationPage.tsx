import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  CalendarPlus,
  CheckCircle2,
  Clock,
  Loader2,
  MapPin,
  Phone,
  RefreshCw,
  Search,
  Video,
} from 'lucide-react';
import { SEOHead } from '../components/SEOHead';
import { useSiteConfig } from '../context/SiteConfigContext';
import { api } from '../services/api';
import { AppointmentRecord } from '../types';

function formatReadableDate(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d, 12, 0, 0)).toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

function formatTime12h(hhmm: string): string {
  const [hStr, mStr] = hhmm.split(':');
  const h = Number(hStr);
  const period = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${mStr} ${period}`;
}

function downloadICS(appt: AppointmentRecord, doctorName: string, location: string) {
  const [y, m, d] = appt.appointmentDate.split('-');
  const [hh, mm] = appt.timeSlot.split(':');
  const start = `${y}${m}${d}T${hh}${mm}00`;
  const endDt = new Date(Number(y), Number(m) - 1, Number(d), Number(hh), Number(mm) + 20);
  const end = `${endDt.getFullYear()}${String(endDt.getMonth() + 1).padStart(2, '0')}${String(
    endDt.getDate()
  ).padStart(2, '0')}T${String(endDt.getHours()).padStart(2, '0')}${String(
    endDt.getMinutes()
  ).padStart(2, '0')}00`;

  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Dr. Kanugula Sudheer//Appointment//EN',
    'BEGIN:VEVENT',
    `UID:${appt.bookingRef}@drsudheer.clinic`,
    `DTSTART:${start}`,
    `DTEND:${end}`,
    `SUMMARY:Consultation with ${doctorName} (${appt.bookingRef})`,
    `DESCRIPTION:Type: ${appt.consultationType === 'online_video' ? 'Online Video Consultation' : 'In-Person Clinic Visit'
    }\\nRef: ${appt.bookingRef}`,
    `LOCATION:${appt.consultationType === 'online_video' ? 'Online Video Room' : location}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${appt.bookingRef}.ics`;
  a.click();
  URL.revokeObjectURL(url);
}

export const AppointmentConfirmationPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { config } = useSiteConfig();

  const refParam = searchParams.get('ref') || '';
  const sigParam = searchParams.get('sig') || '';

  const [lookupRef, setLookupRef] = useState(refParam);
  const [lookupPhone, setLookupPhone] = useState('');
  const [appointment, setAppointment] = useState<AppointmentRecord | null>(null);
  const [loading, setLoading] = useState(Boolean(refParam && sigParam));
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (refParam && sigParam) {
      setLoading(true);
      api
        .getAppointmentConfirmation({ ref: refParam, sig: sigParam })
        .then((res) => {
          setAppointment(res.appointment);
          setError(null);
        })
        .catch((err: Error) => setError(err.message))
        .finally(() => setLoading(false));
    }
  }, [refParam, sigParam]);

  const handleManualLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lookupRef.trim() || !lookupPhone.trim()) {
      setError('Please enter both your booking reference and registered mobile number.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await api.getAppointmentConfirmation({
        ref: lookupRef.trim().toUpperCase(),
        phone: lookupPhone.trim(),
      });
      setAppointment(res.appointment);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Appointment not found.');
      setAppointment(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <SEOHead
        title={`Appointment Confirmation | ${config.doctor.name}`}
        description="View your verified appointment booking reference, scheduled date, time, and consultation instructions."
        canonicalPath="/appointment-confirmation"
        noindex
      />

      <section className="bg-[#F8FAF9] py-12 sm:py-16 min-h-[80vh]">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 space-y-8">
          {loading && (
            <div className="rounded-3xl bg-white p-12 text-center shadow-soft hairline-border space-y-3">
              <Loader2 className="h-8 w-8 animate-spin text-[#1C7770] mx-auto" />
              <p className="text-sm text-[#71817E]">Retrieving your appointment confirmation...</p>
            </div>
          )}

          {!loading && !appointment && (
            <div className="rounded-3xl bg-white p-7 sm:p-10 shadow-editorial hairline-border space-y-6">
              <div className="space-y-2">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#1C7770]">
                  Booking Lookup
                </p>
                <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#123C3A]">
                  Retrieve Your Appointment Details
                </h1>
                <p className="text-sm text-[#71817E]">
                  Enter your booking reference (e.g. KS-2026-XXXXXX) and registered mobile number to check status or access your confirmed video room link.
                </p>
              </div>

              {error && (
                <div className="rounded-2xl bg-red-50 border border-red-200 p-4 text-sm text-red-800 flex items-start gap-2.5">
                  <AlertCircle className="h-5 w-5 text-red-600 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleManualLookup} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#123C3A] mb-1.5">
                    Booking Reference
                  </label>
                  <input
                    type="text"
                    value={lookupRef}
                    onChange={(e) => setLookupRef(e.target.value)}
                    placeholder="KS-2026-XXXXXX"
                    className="w-full rounded-xl border border-[#123C3A]/20 bg-[#F8FAF9] px-4 py-3 text-sm uppercase"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#123C3A] mb-1.5">
                    Registered Mobile Number
                  </label>
                  <input
                    type="tel"
                    value={lookupPhone}
                    onChange={(e) => setLookupPhone(e.target.value)}
                    placeholder="10-digit mobile number"
                    className="w-full rounded-xl border border-[#123C3A]/20 bg-[#F8FAF9] px-4 py-3 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-full bg-[#123C3A] px-7 py-3.5 text-sm font-semibold text-white hover:bg-[#1C7770] transition-colors"
                >
                  <Search className="h-4 w-4 text-[#B9E4D8]" />
                  <span>Find Appointment</span>
                </button>
              </form>
            </div>
          )}

          {!loading && appointment && (
            <div className="rounded-3xl bg-white p-7 sm:p-10 shadow-editorial hairline-border space-y-8">
              {/* Success Header */}
              <div className="text-center space-y-3 border-b border-[#123C3A]/10 pb-8">
                <div className="mx-auto h-16 w-16 rounded-full bg-[#EDF5F3] flex items-center justify-center">
                  <CheckCircle2 className="h-9 w-9 text-[#1C7770]" />
                </div>
                <span className="inline-block rounded-full bg-[#EDF5F3] px-4 py-1 text-xs font-bold uppercase tracking-wider text-[#123C3A]">
                  Status: {appointment.status}
                </span>
                {appointment.paymentStatus === 'paid' && (
                  <span className="ml-2 inline-block rounded-full bg-emerald-50 border border-emerald-200 px-4 py-1 text-xs font-bold text-emerald-800">
                    Paid ₹{appointment.paymentAmountInr || 0} via Razorpay
                  </span>
                )}
                {(appointment.paymentStatus === 'refunded' || appointment.paymentStatus === 'refund_pending') && (
                  <span className="ml-2 inline-block rounded-full bg-amber-50 border border-amber-200 px-4 py-1 text-xs font-bold text-amber-800">
                    Refund {appointment.paymentStatus === 'refunded' ? 'Processed' : 'Pending'}
                  </span>
                )}
                <h1 className="font-heading text-3xl sm:text-4xl font-extrabold text-[#123C3A]">
                  Appointment Request Recorded
                </h1>
                <p className="text-sm text-[#71817E]">
                  Booking Reference:{' '}
                  <strong className="text-[#123C3A] font-mono text-base">{appointment.bookingRef}</strong>
                  {appointment.razorpayPaymentId && (
                    <>
                      {' '}• Payment ID:{' '}
                      <span className="font-mono text-xs text-[#123C3A]">{appointment.razorpayPaymentId}</span>
                    </>
                  )}
                </p>
              </div>

              {/* Details Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
                <div className="rounded-2xl bg-[#F8FAF9] p-5 hairline-border space-y-1">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#71817E]">
                    Consultation Type
                  </p>
                  <p className="font-heading text-base font-bold text-[#123C3A] flex items-center gap-2">
                    {appointment.consultationType === 'online_video' ? (
                      <Video className="h-4 w-4 text-[#1C7770]" />
                    ) : (
                      <MapPin className="h-4 w-4 text-[#1C7770]" />
                    )}
                    {appointment.consultationType === 'online_video'
                      ? 'Online Video Consultation'
                      : 'In-Person Clinic Visit'}
                  </p>
                </div>

                <div className="rounded-2xl bg-[#F8FAF9] p-5 hairline-border space-y-1">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#71817E]">
                    Date & Time
                  </p>
                  <p className="font-heading text-base font-bold text-[#123C3A]">
                    {formatReadableDate(appointment.appointmentDate)}
                  </p>
                  <p className="text-sm font-semibold text-[#1C7770] flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5" />
                    {formatTime12h(appointment.timeSlot)}
                  </p>
                </div>

                <div className="space-y-1">
                  <p className="text-xs uppercase tracking-wider text-[#71817E]">Patient Name</p>
                  <p className="font-semibold text-[#123C3A]">
                    {appointment.patientName} ({appointment.patientAge} yrs, {appointment.patientGender})
                  </p>
                </div>

                <div className="space-y-1">
                  <p className="text-xs uppercase tracking-wider text-[#71817E]">Contact</p>
                  <p className="font-semibold text-[#123C3A]">{appointment.patientPhone}</p>
                </div>
              </div>

              {/* Next Steps / Online Joining Instructions */}
              {appointment.consultationType === 'online_video' ? (
                <div className="rounded-2xl bg-[#123C3A] text-white p-6 space-y-3">
                  <h2 className="font-heading text-lg font-bold flex items-center gap-2">
                    <Video className="h-5 w-5 text-[#B9E4D8]" />
                    Online Video Joining Instructions
                  </h2>
                  {appointment.status === 'confirmed' && appointment.videoRoomCode && appointment.videoPatientToken ? (
                    <div className="space-y-4">
                      <p className="text-sm text-white/85">
                        Your online consultation is confirmed and your private video room is ready. Join a few minutes prior to your scheduled time.
                      </p>
                      <Link
                        to={`/video-room/${appointment.videoRoomCode}?token=${appointment.videoPatientToken}`}
                        className="inline-flex items-center gap-2 rounded-full bg-[#B9E4D8] px-6 py-3 text-sm font-bold text-[#123C3A] hover:bg-white transition-colors"
                      >
                        <Video className="h-4 w-4" />
                        <span>Enter Private Video Room</span>
                      </Link>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <p className="text-sm text-white/80 leading-relaxed">
                        Your appointment is currently awaiting confirmation from the clinic. Once confirmed, you can enter your private video room right here or on the{' '}
                        <Link to="/video-consultation" className="underline text-[#B9E4D8]">
                          Video Consultation
                        </Link>{' '}
                        page using booking reference{' '}
                        <strong className="text-[#B9E4D8]">{appointment.bookingRef}</strong> and your registered mobile number.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setLoading(true);
                          api
                            .getAppointmentConfirmation({
                              ref: appointment.bookingRef,
                              sig: sigParam || undefined,
                              phone: lookupPhone || appointment.patientPhone,
                            })
                            .then((res) => setAppointment(res.appointment))
                            .catch(() => {})
                            .finally(() => setLoading(false));
                        }}
                        className="inline-flex items-center gap-2 rounded-full border border-white/25 px-5 py-2.5 text-xs font-semibold text-white hover:bg-white/10 transition-colors"
                      >
                        <RefreshCw className="h-3.5 w-3.5 text-[#B9E4D8]" />
                        <span>Refresh Confirmation Status</span>
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="rounded-2xl bg-[#EDF5F3] p-6 space-y-2 text-sm text-[#123C3A]">
                  <p className="font-heading font-bold">Next Steps for Your Clinic Visit</p>
                  <p className="text-[#172B2A]/85">
                    Please arrive 10 minutes ahead of your time slot with any previous prescriptions or laboratory reports. Location: {config.clinic.clinicAddress}.
                  </p>
                </div>
              )}

              {/* Actions */}
              <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-[#123C3A]/10">
                <button
                  type="button"
                  onClick={() => downloadICS(appointment, config.doctor.name, config.clinic.clinicAddress)}
                  className="inline-flex items-center gap-2 rounded-full border border-[#123C3A]/20 px-5 py-2.5 text-sm font-semibold text-[#123C3A] hover:bg-[#F8FAF9]"
                >
                  <CalendarPlus className="h-4 w-4 text-[#1C7770]" />
                  <span>Add to Calendar (.ics)</span>
                </button>

                <a
                  href={`tel:${config.doctor.phone}`}
                  className="inline-flex items-center gap-2 rounded-full bg-[#F8FAF9] px-5 py-2.5 text-sm font-semibold text-[#1C7770] hover:text-[#123C3A]"
                >
                  <Phone className="h-4 w-4" />
                  <span>Contact Clinic: {config.doctor.phone}</span>
                </a>
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
};
