import { TermsContent } from './TermsPage';
import React, { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  Clock,
  Loader2,
  MapPin,
  ShieldCheck,
  User,
  Video,
} from 'lucide-react';
import { CalendarPicker } from '../components/CalendarPicker';
import { SEOHead } from '../components/SEOHead';
import { useSiteConfig } from '../context/SiteConfigContext';
import { api } from '../services/api';
import { CalendarDayStatus, ConsultationType, PaymentPublicConfig, SlotInfo } from '../types';

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
      on: (event: string, cb: (res: { error?: { description?: string } }) => void) => void;
    };
  }
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const existing = document.querySelector<HTMLScriptElement>('script[src="https://checkout.razorpay.com/v1/checkout.js"]');
    if (existing) {
      existing.addEventListener('load', () => resolve(true));
      existing.addEventListener('error', () => resolve(false));
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

function getInitialMonthStr(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

function formatReadableDate(dateStr: string): string {
  if (!dateStr) return '';
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d, 12, 0, 0)).toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

const STEPS = [
  'Consultation Type',
  'Select Date',
  'Select Time',
  'Patient Details',
  'Review & Confirm',
];

export const BookAppointmentPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { config } = useSiteConfig();

  const initialTypeParam = searchParams.get('type');
  const initialType: ConsultationType =
    initialTypeParam === 'online_video' ? 'online_video' : 'in_person';

  const [step, setStep] = useState<number>(initialTypeParam ? 2 : 1);
  const [consultationType, setConsultationType] = useState<ConsultationType>(initialType);
  const [monthStr, setMonthStr] = useState<string>(getInitialMonthStr());
  const [calendarDays, setCalendarDays] = useState<CalendarDayStatus[]>([]);
  const [loadingCalendar, setLoadingCalendar] = useState<boolean>(false);

  const [selectedDate, setSelectedDate] = useState<string>('');
  const [slots, setSlots] = useState<SlotInfo[]>([]);
  const [loadingSlots, setLoadingSlots] = useState<boolean>(false);
  const [selectedSlot, setSelectedSlot] = useState<string>('');
  const [selectedSlotLabel, setSelectedSlotLabel] = useState<string>('');

  const [patientName, setPatientName] = useState('');
  const [patientPhone, setPatientPhone] = useState('');
  const [patientEmail, setPatientEmail] = useState('');
  const [patientAge, setPatientAge] = useState('');
  const [patientGender, setPatientGender] = useState('Male');
  const [visitType, setVisitType] = useState('First Visit');
  const [reason, setReason] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [payConfig, setPayConfig] = useState<PaymentPublicConfig | null>(null);

  useEffect(() => {
    api.getPaymentConfig().then(setPayConfig).catch(() => {});
  }, []);

  // Fetch calendar availability whenever consultationType or month changes
  useEffect(() => {
    let cancelled = false;
    setLoadingCalendar(true);
    api
      .getCalendarMonth(monthStr, consultationType)
      .then((res) => {
        if (!cancelled) {
          setCalendarDays(res.days);
        }
      })
      .catch((err: Error) => {
        if (!cancelled) setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoadingCalendar(false);
      });
    return () => {
      cancelled = true;
    };
  }, [monthStr, consultationType]);

  // Fetch time slots whenever selectedDate or consultationType changes
  useEffect(() => {
    if (!selectedDate) {
      setSlots([]);
      return;
    }
    let cancelled = false;
    setLoadingSlots(true);
    setError(null);
    api
      .getSlotAvailability(selectedDate, consultationType)
      .then((res) => {
        if (!cancelled) {
          setSlots(res.slots);
        }
      })
      .catch((err: Error) => {
        if (!cancelled) setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoadingSlots(false);
      });
    return () => {
      cancelled = true;
    };
  }, [selectedDate, consultationType]);

  const handleSelectType = (type: ConsultationType) => {
    setConsultationType(type);
    setSelectedDate('');
    setSelectedSlot('');
    setSelectedSlotLabel('');
    setError(null);
    setStep(2);
  };

  const handleSelectDate = (dateStr: string) => {
    setSelectedDate(dateStr);
    setSelectedSlot('');
    setSelectedSlotLabel('');
    setError(null);
    setStep(3);
  };

  const handleSelectSlot = (slot: SlotInfo) => {
    if (!slot.available) return;
    setSelectedSlot(slot.time);
    setSelectedSlotLabel(slot.label);
    setError(null);
    setStep(4);
  };

  const validatePatientForm = (): boolean => {
    if (patientName.trim().length < 2) {
      setError('Please enter the patient’s full name.');
      return false;
    }
    const cleanPhone = patientPhone.replace(/\D/g, '');
    if (cleanPhone.length < 10 || cleanPhone.length > 13) {
      setError('Please enter a valid 10-digit mobile number.');
      return false;
    }
    const ageNum = Number(patientAge);
    if (!patientAge || Number.isNaN(ageNum) || ageNum < 0 || ageNum > 120) {
      setError('Please enter a valid age.');
      return false;
    }
    if (reason.trim().length < 3) {
      setError('Please enter a brief reason for your consultation.');
      return false;
    }
    setError(null);
    return true;
  };

  const handleReviewContinue = (e: React.FormEvent) => {
    e.preventDefault();
    if (validatePatientForm()) {
      setStep(5);
    }
  };

  const activeFeeInr = payConfig
    ? consultationType === 'online_video'
      ? payConfig.videoFeeInr
      : payConfig.inPersonFeeInr
    : consultationType === 'online_video' ? 500 : 700;
  const termsDialog = useRef<HTMLDialogElement>(null);
  const [reviewed, setReviewed] = useState(false);
  const [atEnd, setAtEnd] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [videoConsent, setVideoConsent] = useState(false);
  const consentReady = agreed && (consultationType !== 'online_video' || videoConsent);
  const requiresOnlinePayment = Boolean(payConfig?.enabled && activeFeeInr > 0);

  const handleConfirmBooking = async () => {
    if (!consentReady) return;
    setSubmitting(true);
    setError(null);
    try {
      if (requiresOnlinePayment) {
        const sdkLoaded = await loadRazorpayScript();
        if (!sdkLoaded || !window.Razorpay) {
          throw new Error('Unable to load Razorpay Checkout. Check your internet connection and retry.');
        }

        const order = await api.createPaymentOrder({
          consultationType,
          appointmentDate: selectedDate,
          timeSlot: selectedSlot,
          patientName: patientName.trim(),
          patientPhone: patientPhone.trim(),
          patientEmail: patientEmail.trim() || undefined,
        });

        await new Promise<void>((resolve, reject) => {
          const rzp = new window.Razorpay!({
            key: order.keyId,
            amount: order.amountPaise,
            currency: order.currency,
            name: order.clinicName || 'Plus Sixty — Dr. Kanugula Sudheer',
            description:
              consultationType === 'online_video'
                ? `Online Video Consultation (${selectedDate})`
                : `Visakhapatnam Clinic Visit (${selectedDate})`,
            order_id: order.orderId,
            prefill: {
              name: patientName.trim(),
              contact: patientPhone.trim(),
              email: patientEmail.trim() || undefined,
            },
            theme: { color: '#123C3A' },
            modal: {
              ondismiss: () => {
                setSubmitting(false);
                resolve();
              },
            },
            handler: async (resp: {
              razorpay_order_id?: string;
              razorpay_payment_id?: string;
              razorpay_signature?: string;
            }) => {
              try {
                const verified = await api.verifyAndBookPayment({
                  consultationType,
                  appointmentDate: selectedDate,
                  timeSlot: selectedSlot,
                  patientName: patientName.trim(),
                  patientPhone: patientPhone.trim(),
                  patientEmail: patientEmail.trim() || undefined,
                  patientAge: Number(patientAge),
                  patientGender,
                  reason: reason.trim(),
                  visitType,
                  razorpayOrderId: resp.razorpay_order_id || order.orderId,
                  razorpayPaymentId: resp.razorpay_payment_id || '',
                  razorpaySignature: resp.razorpay_signature || '',
                });
                const appt = verified.appointment;
                navigate(
                  `/appointment-confirmation?ref=${encodeURIComponent(appt.bookingRef)}&sig=${encodeURIComponent(
                    appt.lookupSig || ''
                  )}`
                );
                resolve();
              } catch (err) {
                reject(err);
              }
            },
          });

          rzp.on('payment.failed', (failed: { error?: { description?: string } }) => {
            reject(new Error(failed?.error?.description || 'Payment was not completed. Please try again.'));
          });
          rzp.open();
        });
        return;
      }

      const res = await api.createAppointment({
        consultationType,
        appointmentDate: selectedDate,
        timeSlot: selectedSlot,
        patientName: patientName.trim(),
        patientPhone: patientPhone.trim(),
        patientEmail: patientEmail.trim() || undefined,
        patientAge: Number(patientAge),
        patientGender,
        reason: reason.trim(),
        visitType,
      });

      const appt = res.appointment;
      navigate(
        `/appointment-confirmation?ref=${encodeURIComponent(appt.bookingRef)}&sig=${encodeURIComponent(
          appt.lookupSig || ''
        )}`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to confirm appointment.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <SEOHead
        title={`Book Appointment | ${config.doctor.name}`}
        description={`Schedule an in-person clinic visit in Sector 5, MVP Colony, Visakhapatnam or an online video consultation with ${config.doctor.name}.`}
      />

      <section className="bg-[#F8FAF9] py-10 sm:py-16 min-h-[82vh]">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 space-y-8">
          {/* Page Heading */}
          <div className="space-y-2">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#1C7770]">
              Live Schedule & Booking
            </p>
            <h1 className="font-heading text-3xl sm:text-4xl font-extrabold text-[#123C3A]">
              Book Your Appointment
            </h1>
            <p className="text-sm sm:text-base text-[#71817E]">
              {config.doctor.name} • {config.doctor.qualifications}
            </p>
          </div>

          {/* Step Indicator */}
          <div className="rounded-2xl bg-white p-3 sm:p-4 hairline-border shadow-xs overflow-x-auto">
            <div className="flex items-center justify-between min-w-[540px] gap-2">
              {STEPS.map((label, idx) => {
                const num = idx + 1;
                const active = step === num;
                const done = step > num;
                return (
                  <button
                    key={label}
                    type="button"
                    disabled={num > step}
                    onClick={() => num < step && setStep(num)}
                    className={`flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold transition-colors ${
                      active
                        ? 'bg-[#123C3A] text-white'
                        : done
                        ? 'bg-[#EDF5F3] text-[#123C3A] hover:bg-[#B9E4D8]/60'
                        : 'text-[#71817E] cursor-default'
                    }`}
                  >
                    <span
                      className={`h-5 w-5 rounded-full flex items-center justify-center text-[11px] font-bold ${
                        active
                          ? 'bg-[#B9E4D8] text-[#123C3A]'
                          : done
                          ? 'bg-[#1C7770] text-white'
                          : 'bg-[#E6ECEA] text-[#71817E]'
                      }`}
                    >
                      {done ? <Check className="h-3 w-3" /> : num}
                    </span>
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {error && (
            <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3.5 text-sm text-red-800 flex items-start gap-2.5">
              <AlertCircle className="h-5 w-5 text-red-600 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* STEP 1: CONSULTATION TYPE */}
          {step === 1 && (
            <div className="space-y-5">
              <h2 className="font-heading text-2xl font-bold text-[#123C3A]">
                Step 1: Select Consultation Type
              </h2>
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <button
                  type="button"
                  onClick={() => handleSelectType('in_person')}
                  className={`text-left rounded-3xl p-7 sm:p-8 transition-all border-2 flex flex-col justify-between space-y-6 ${
                    consultationType === 'in_person'
                      ? 'bg-white border-[#123C3A] shadow-editorial'
                      : 'bg-white border-transparent hairline-border hover:border-[#1C7770]/50'
                  }`}
                >
                  <div className="space-y-4">
                    <div className="h-12 w-12 rounded-2xl bg-[#EDF5F3] text-[#123C3A] flex items-center justify-center">
                      <MapPin className="h-6 w-6 text-[#1C7770]" />
                    </div>
                    <div>
                      <span className="text-xs font-bold uppercase tracking-wider text-[#1C7770]">
                        Clinic Visit
                      </span>
                      <h3 className="font-heading text-2xl font-bold text-[#123C3A] mt-1">
                        In-Person Consultation
                      </h3>
                    </div>
                    <p className="text-sm text-[#71817E] leading-relaxed">
                      Visit the clinic at Kaveraa Nilayam, Sector 5, MVP Colony, Visakhapatnam for a face-to-face physical examination and medical consultation.
                    </p>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-[#123C3A]/10 text-sm font-semibold text-[#123C3A]">
                    <span>{config.clinic.consultationFeeInPerson || 'Select Clinic Slot'}</span>
                    <ArrowRight className="h-4 w-4 text-[#1C7770]" />
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => handleSelectType('online_video')}
                  className={`text-left rounded-3xl p-7 sm:p-8 transition-all border-2 flex flex-col justify-between space-y-6 ${
                    consultationType === 'online_video'
                      ? 'bg-[#123C3A] text-white border-[#123C3A] shadow-editorial'
                      : 'bg-white border-transparent hairline-border hover:border-[#1C7770]/50'
                  }`}
                >
                  <div className="space-y-4">
                    <div
                      className={`h-12 w-12 rounded-2xl flex items-center justify-center ${
                        consultationType === 'online_video'
                          ? 'bg-white/10 text-[#B9E4D8]'
                          : 'bg-[#EDF5F3] text-[#1C7770]'
                      }`}
                    >
                      <Video className="h-6 w-6" />
                    </div>
                    <div>
                      <span
                        className={`text-xs font-bold uppercase tracking-wider ${
                          consultationType === 'online_video' ? 'text-[#B9E4D8]' : 'text-[#1C7770]'
                        }`}
                      >
                        Remote Appointment
                      </span>
                      <h3
                        className={`font-heading text-2xl font-bold mt-1 ${
                          consultationType === 'online_video' ? 'text-white' : 'text-[#123C3A]'
                        }`}
                      >
                        Online Video Consultation
                      </h3>
                    </div>
                    <p
                      className={`text-sm leading-relaxed ${
                        consultationType === 'online_video' ? 'text-white/80' : 'text-[#71817E]'
                      }`}
                    >
                      Consult remotely through a private, verified online video room from anywhere.
                    </p>
                  </div>
                  <div
                    className={`flex items-center justify-between pt-2 border-t text-sm font-semibold ${
                      consultationType === 'online_video'
                        ? 'border-white/15 text-[#B9E4D8]'
                        : 'border-[#123C3A]/10 text-[#123C3A]'
                    }`}
                  >
                    <span>{config.clinic.consultationFeeVideo || 'Select Video Slot'}</span>
                    <ArrowRight className="h-4 w-4" />
                  </div>
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: SELECT DATE */}
          {step === 2 && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-heading text-2xl font-bold text-[#123C3A]">
                    Step 2: Choose an Available Date
                  </h2>
                  <p className="text-sm text-[#71817E]">
                    Showing live availability for{' '}
                    <strong className="text-[#123C3A]">
                      {consultationType === 'online_video'
                        ? 'Online Video Consultation'
                        : 'In-Person Consultation'}
                    </strong>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1C7770] hover:text-[#123C3A]"
                >
                  <ArrowLeft className="h-4 w-4" /> Change Type
                </button>
              </div>

              <div className="max-w-xl">
                <CalendarPicker
                  monthStr={monthStr}
                  days={calendarDays}
                  selectedDate={selectedDate}
                  loading={loadingCalendar}
                  onMonthChange={setMonthStr}
                  onSelectDate={handleSelectDate}
                />
              </div>
            </div>
          )}

          {/* STEP 3: SELECT TIME */}
          {step === 3 && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-heading text-2xl font-bold text-[#123C3A]">
                    Step 3: Select Time Slot
                  </h2>
                  <p className="text-sm text-[#71817E]">
                    {consultationType === 'online_video' ? 'Online Video' : 'In-Person'} •{' '}
                    <strong className="text-[#123C3A]">{formatReadableDate(selectedDate)}</strong>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1C7770] hover:text-[#123C3A]"
                >
                  <ArrowLeft className="h-4 w-4" /> Change Date
                </button>
              </div>

              <div className="rounded-3xl bg-white p-6 sm:p-8 shadow-soft hairline-border">
                {loadingSlots ? (
                  <div className="flex items-center justify-center py-12 gap-3 text-[#71817E]">
                    <Loader2 className="h-5 w-5 animate-spin text-[#1C7770]" />
                    <span className="text-sm">Checking real-time slot availability...</span>
                  </div>
                ) : slots.length === 0 ? (
                  <div className="text-center py-10 space-y-3">
                    <p className="text-base font-medium text-[#123C3A]">
                      No slots are open on this date.
                    </p>
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="rounded-full bg-[#123C3A] px-5 py-2.5 text-sm font-semibold text-white"
                    >
                      Pick Another Date
                    </button>
                  </div>
                ) : (
                  <div className="space-y-5">
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                      {slots.map((slot) => {
                        const isSelected = selectedSlot === slot.time;
                        return (
                          <button
                            key={slot.time}
                            type="button"
                            disabled={!slot.available}
                            onClick={() => handleSelectSlot(slot)}
                            className={`rounded-2xl px-4 py-3.5 text-sm font-semibold transition-all border flex items-center justify-center gap-2 ${
                              isSelected
                                ? 'bg-[#123C3A] text-white border-[#123C3A]'
                                : slot.available
                                ? 'bg-[#F8FAF9] text-[#123C3A] border-[#123C3A]/15 hover:border-[#1C7770] hover:bg-[#EDF5F3]'
                                : 'bg-gray-50 text-gray-400 border-gray-200 cursor-not-allowed line-through'
                            }`}
                          >
                            <Clock className="h-3.5 w-3.5 opacity-70" />
                            <span>{slot.label}</span>
                          </button>
                        );
                      })}
                    </div>
                    <p className="text-xs text-[#71817E]">
                      Already booked or blocked time slots are disabled automatically to prevent double booking.
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* STEP 4: PATIENT INFORMATION */}
          {step === 4 && (
            <form onSubmit={handleReviewContinue} className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-heading text-2xl font-bold text-[#123C3A]">
                    Step 4: Patient Information
                  </h2>
                  <p className="text-sm text-[#71817E]">
                    {formatReadableDate(selectedDate)} at{' '}
                    <strong className="text-[#123C3A]">{selectedSlotLabel}</strong>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1C7770] hover:text-[#123C3A]"
                >
                  <ArrowLeft className="h-4 w-4" /> Change Time
                </button>
              </div>

              <div className="rounded-3xl bg-white p-6 sm:p-8 shadow-soft hairline-border grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#123C3A] mb-2">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={patientName}
                    onChange={(e) => setPatientName(e.target.value)}
                    placeholder="Enter patient's full name"
                    className="w-full rounded-xl border border-[#123C3A]/20 bg-[#F8FAF9] px-4 py-3 text-sm text-[#172B2A] focus:border-[#1C7770] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#123C3A] mb-2">
                    Mobile Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={patientPhone}
                    onChange={(e) => setPatientPhone(e.target.value)}
                    placeholder="10-digit mobile number"
                    className="w-full rounded-xl border border-[#123C3A]/20 bg-[#F8FAF9] px-4 py-3 text-sm text-[#172B2A] focus:border-[#1C7770] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#123C3A] mb-2">
                    Email (Optional)
                  </label>
                  <input
                    type="email"
                    value={patientEmail}
                    onChange={(e) => setPatientEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-[#123C3A]/20 bg-[#F8FAF9] px-4 py-3 text-sm text-[#172B2A] focus:border-[#1C7770] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#123C3A] mb-2">
                    Age (Years) *
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={120}
                    required
                    value={patientAge}
                    onChange={(e) => setPatientAge(e.target.value)}
                    placeholder="e.g. 42"
                    className="w-full rounded-xl border border-[#123C3A]/20 bg-[#F8FAF9] px-4 py-3 text-sm text-[#172B2A] focus:border-[#1C7770] focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#123C3A] mb-2">
                    Gender *
                  </label>
                  <select
                    value={patientGender}
                    onChange={(e) => setPatientGender(e.target.value)}
                    className="w-full rounded-xl border border-[#123C3A]/20 bg-[#F8FAF9] px-4 py-3 text-sm text-[#172B2A] focus:border-[#1C7770] focus:bg-white focus:outline-none"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                    <option value="Prefer not to say">Prefer not to say</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#123C3A] mb-2">
                    Visit Type *
                  </label>
                  <div className="grid grid-cols-2 gap-3 max-w-md">
                    {['First Visit', 'Follow-up'].map((vt) => (
                      <button
                        key={vt}
                        type="button"
                        onClick={() => setVisitType(vt)}
                        className={`rounded-xl py-2.5 px-4 text-sm font-semibold border transition-colors ${
                          visitType === vt
                            ? 'bg-[#123C3A] text-white border-[#123C3A]'
                            : 'bg-[#F8FAF9] text-[#172B2A] border-[#123C3A]/15'
                        }`}
                      >
                        {vt}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#123C3A] mb-2">
                    Reason for Consultation *
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="Briefly describe your symptoms, concern, or report review need"
                    className="w-full rounded-xl border border-[#123C3A]/20 bg-[#F8FAF9] px-4 py-3 text-sm text-[#172B2A] focus:border-[#1C7770] focus:bg-white focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2 flex items-center justify-end pt-2">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 rounded-full bg-[#123C3A] px-7 py-3.5 text-sm font-semibold text-white hover:bg-[#1C7770] transition-colors"
                  >
                    <span>Review Appointment</span>
                    <ArrowRight className="h-4 w-4 text-[#B9E4D8]" />
                  </button>
                </div>
              </div>
            </form>
          )}

          {/* STEP 5: REVIEW & CONFIRM */}
          {step === 5 && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-heading text-2xl font-bold text-[#123C3A]">
                  Step 5: Review Appointment Details
                </h2>
                <button
                  type="button"
                  onClick={() => setStep(4)}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1C7770] hover:text-[#123C3A]"
                >
                  <ArrowLeft className="h-4 w-4" /> Edit Details
                </button>
              </div>

              <div className="rounded-3xl bg-white p-6 sm:p-8 shadow-editorial hairline-border space-y-6">
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 border-b border-[#123C3A]/10 pb-6">
                  <div className="space-y-1">
                    <p className="text-xs font-bold uppercase tracking-wider text-[#71817E] flex items-center gap-1.5">
                      {consultationType === 'online_video' ? (
                        <Video className="h-3.5 w-3.5 text-[#1C7770]" />
                      ) : (
                        <MapPin className="h-3.5 w-3.5 text-[#1C7770]" />
                      )}
                      Consultation Type
                    </p>
                    <p className="font-heading text-lg font-bold text-[#123C3A]">
                      {consultationType === 'online_video'
                        ? 'Online Video Consultation'
                        : 'In-Person Clinic Consultation'}
                    </p>
                  </div>

                  <div className="space-y-1">
                    <p className="text-xs font-bold uppercase tracking-wider text-[#71817E] flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-[#1C7770]" />
                      Scheduled Date & Time
                    </p>
                    <p className="font-heading text-lg font-bold text-[#123C3A]">
                      {formatReadableDate(selectedDate)}
                    </p>
                    <p className="text-sm font-semibold text-[#1C7770]">{selectedSlotLabel}</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 text-sm">
                  <div>
                    <span className="text-xs uppercase tracking-wider text-[#71817E] block">
                      Patient Name
                    </span>
                    <span className="font-semibold text-[#123C3A] flex items-center gap-1.5 mt-0.5">
                      <User className="h-3.5 w-3.5 text-[#1C7770]" />
                      {patientName} ({patientAge} yrs, {patientGender})
                    </span>
                  </div>
                  <div>
                    <span className="text-xs uppercase tracking-wider text-[#71817E] block">
                      Contact Details
                    </span>
                    <span className="font-semibold text-[#123C3A] block mt-0.5">
                      {patientPhone}
                      {patientEmail ? ` • ${patientEmail}` : ''}
                    </span>
                  </div>
                  <div>
                    <span className="text-xs uppercase tracking-wider text-[#71817E] block">
                      Visit Type
                    </span>
                    <span className="font-semibold text-[#123C3A] block mt-0.5">{visitType}</span>
                  </div>
                  <div>
                    <span className="text-xs uppercase tracking-wider text-[#71817E] block">
                      Reason for Consultation
                    </span>
                    <span className="text-[#172B2A] block mt-0.5">{reason}</span>
                  </div>
                </div>

                <div className="rounded-2xl bg-[#F8FAF9] p-4 hairline-border flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#71817E]">
                  <div className="flex items-start gap-3">
                    <ShieldCheck className="h-5 w-5 text-[#1C7770] shrink-0" />
                    <p>
                      {requiresOnlinePayment
                        ? `Secure online pre-payment of ₹${activeFeeInr} via Razorpay (UPI, Cards, NetBanking). Cancel before your appointment starts for a 100% refund.`
                        : 'Your booking request is verified against real-time slot availability. Once submitted, the clinic confirms your slot and activates online video access when applicable.'}
                    </p>
                  </div>
                  <span className="font-heading text-base font-extrabold text-[#123C3A] shrink-0">
                    Fee: ₹{activeFeeInr}
                  </span>
                </div>

                <div className="rounded-2xl border border-[#123C3A]/15 p-4 text-[#123C3A]">
                  <label className="flex cursor-pointer items-start gap-3">
                    <input type="checkbox" className="mt-1 size-5 shrink-0 accent-[#1C7770]" checked={agreed}
                      onChange={e => {
                        if (!reviewed) termsDialog.current?.showModal();
                        else setAgreed(e.target.checked);
                      }} />
                    <span>I agree to the Terms & Conditions, Privacy Policy and Refund Policy.</span>
                  </label>
                  <div className="mt-3 flex flex-wrap gap-4 text-sm font-semibold text-[#1C7770]">
                    <button type="button" onClick={() => termsDialog.current?.showModal()}>Read terms</button>
                    <a href="/privacy-policy" target="_blank" rel="noopener">Privacy policy</a>
                    <a href="/refund-policy" target="_blank" rel="noopener">Refund policy</a>
                  </div>
                </div>
                <dialog ref={termsDialog} aria-labelledby="terms-heading"
                  className="m-auto w-[94vw] max-w-xl rounded-3xl bg-white text-[#123C3A] backdrop:bg-black/50">
                  <h2 id="terms-heading" className="p-5 text-xl font-bold">Terms & Conditions</h2>
                  <div tabIndex={0} className="max-h-[55dvh] space-y-3 overflow-y-auto px-4 leading-relaxed"
                    onScroll={({ currentTarget: el }) => setAtEnd(el.scrollHeight - el.clientHeight - el.scrollTop <= 3)}>
                    <TermsContent />
                  </div>
                  <div className="flex items-center justify-between gap-3 p-5">
                    <button type="button" onClick={() => termsDialog.current?.close()}>Close</button>
                    <button type="button" disabled={!atEnd && !reviewed}
                      className="rounded-full bg-[#123C3A] px-5 py-3 font-semibold text-white disabled:opacity-50"
                      onClick={() => {
                        setReviewed(true);
                        setAgreed(true);
                        termsDialog.current?.close();
                      }}>{atEnd || reviewed ? 'I agree' : 'Scroll to the end'}</button>
                  </div>
                </dialog>
                {consultationType === 'online_video' && (
                  <label className="block">
                    <input type="checkbox" checked={videoConsent} onChange={e => setVideoConsent(e.target.checked)} /> I consent to a video consultation and understand that an in-person examination may be needed.
                  </label>
                )}
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
                  <button
                    type="button"
                    onClick={() => setStep(4)}
                    className="text-sm font-semibold text-[#71817E] hover:text-[#123C3A]"
                  >
                    ← Back to Patient Information
                  </button>
                  <button
                    type="button"
                    disabled={submitting || !consentReady}
                    onClick={handleConfirmBooking}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-[#123C3A] px-8 py-4 text-sm font-bold text-white hover:bg-[#1C7770] disabled:opacity-60 transition-colors"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>{requiresOnlinePayment ? 'Processing Payment...' : 'Confirming Booking...'}</span>
                      </>
                    ) : (
                      <>
                        <span>
                          {requiresOnlinePayment
                            ? `Pay ₹${activeFeeInr} & Confirm Appointment`
                            : 'Confirm Appointment'}
                        </span>
                        <ArrowRight className="h-4 w-4 text-[#B9E4D8]" />
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
};
