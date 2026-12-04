import React, { useEffect, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  CalendarCheck,
  Camera,
  CheckCircle2,
  Laptop,
  Loader2,
  Lock,
  Mic,
  ShieldCheck,
  Video,
  VideoOff,
  Wifi,
} from 'lucide-react';
import { SEOHead } from '../components/SEOHead';
import { VideoCallRoom } from '../components/VideoCallRoom';
import { useSiteConfig } from '../context/SiteConfigContext';
import { api } from '../services/api';

interface VerifiedRoomSession {
  role: 'patient' | 'doctor';
  wsToken: string;
  room: {
    roomCode: string;
    bookingRef: string;
    patientName: string;
    appointmentDate: string;
    timeSlot: string;
  };
}

export const VideoConsultationPage: React.FC = () => {
  const { roomCode } = useParams<{ roomCode?: string }>();
  const [searchParams] = useSearchParams();
  const { config } = useSiteConfig();

  const tokenParam = searchParams.get('token') || '';
  const roleParam = searchParams.get('role') === 'doctor' ? 'doctor' : 'patient';

  const [bookingRef, setBookingRef] = useState('');
  const [phone, setPhone] = useState('');
  const [verifying, setVerifying] = useState(Boolean(roomCode));
  const [error, setError] = useState<string | null>(null);
  const [session, setSession] = useState<VerifiedRoomSession | null>(null);

  // Pre-call embedded Camera & Microphone test studio
  const previewVideoRef = useRef<HTMLVideoElement | null>(null);
  const previewStreamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number | null>(null);

  const [testingDevices, setTestingDevices] = useState(false);
  const [testError, setTestError] = useState<string | null>(null);
  const [audioLevel, setAudioLevel] = useState(0);

  const stopDeviceTest = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
    if (audioContextRef.current) {
      audioContextRef.current.close().catch(() => { });
      audioContextRef.current = null;
    }
    if (previewStreamRef.current) {
      previewStreamRef.current.getTracks().forEach((t) => t.stop());
      previewStreamRef.current = null;
    }
    if (previewVideoRef.current) {
      previewVideoRef.current.srcObject = null;
    }
    setTestingDevices(false);
    setAudioLevel(0);
  };

  useEffect(() => {
    return () => {
      stopDeviceTest();
    };
  }, []);

  const startDeviceTest = async () => {
    setTestError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: 'user' },
        audio: true,
      });
      previewStreamRef.current = stream;
      setTestingDevices(true);

      setTimeout(() => {
        if (previewVideoRef.current) {
          previewVideoRef.current.srcObject = stream;
        }
      }, 40);

      // Real-time microphone level meter
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        const ctx = new AudioCtx();
        audioContextRef.current = ctx;
        const source = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 256;
        source.connect(analyser);
        const data = new Uint8Array(analyser.frequencyBinCount);
        const tick = () => {
          analyser.getByteFrequencyData(data);
          const avg = data.reduce((a, b) => a + b, 0) / data.length;
          setAudioLevel(Math.min(100, Math.round((avg / 64) * 100)));
          rafRef.current = requestAnimationFrame(tick);
        };
        tick();
      }
    } catch (err) {
      setTestError(
        err instanceof Error
          ? err.message
          : 'Please allow browser camera and microphone permissions to test your setup.'
      );
    }
  };

  useEffect(() => {
    if (roomCode) {
      stopDeviceTest();
      setVerifying(true);
      setError(null);
      api
        .verifyVideoRoom({
          roomCode,
          token: tokenParam || undefined,
          role: roleParam,
        })
        .then((res) => {
          setSession({
            role: res.role,
            wsToken: res.wsToken,
            room: res.room,
          });
        })
        .catch((err: Error) => {
          setError(err.message);
        })
        .finally(() => setVerifying(false));
    }
  }, [roomCode, tokenParam, roleParam]);

  const handleJoinByBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!bookingRef.trim() || !phone.trim()) {
      setError('Enter both your confirmed booking reference and registered mobile number.');
      return;
    }
    stopDeviceTest();
    setVerifying(true);
    try {
      const res = await api.verifyVideoRoom({
        bookingRef: bookingRef.trim().toUpperCase(),
        phone: phone.trim(),
        role: 'patient',
      });
      setSession({
        role: res.role,
        wsToken: res.wsToken,
        room: res.room,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to verify appointment.');
    } finally {
      setVerifying(false);
    }
  };

  return (
    <>
      <SEOHead
        title={`Online Video Consultation | ${config.doctor.name}`}
        description="Consult Dr. Kanugula Sudheer remotely through an encrypted, appointment-verified private video consultation room built directly into the website."
      />

      {/* Active Verified In-Website Video Consultation Room */}
      {session ? (
            <section className="bg-[#F8FAF9] py-8 sm:py-12 min-h-[84vh]">
              <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-5">
                <VideoCallRoom
                  roomCode={session.room.roomCode}
                  role={session.role}
                  wsToken={session.wsToken}
                  bookingRef={session.room.bookingRef}
                  patientName={session.room.patientName}
                  appointmentDate={session.room.appointmentDate}
                  timeSlot={session.room.timeSlot}
                  onExit={() => setSession(null)}
                />
              </div>
            </section>
            ) : (
        <>
              {/* Editorial Hero + Embedded Room Verification & Live Camera Check */}
              <section className="bg-[#F8FAF9] border-b border-[#123C3A]/10 py-14 sm:py-20">
                    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
                      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 items-center">
                        <div className="lg:col-span-6 space-y-6">
                          <span className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-1.5 text-xs font-bold uppercase tracking-[0.16em] text-[#1C7770] border border-[#123C3A]/10">
                            <Video className="h-3.5 w-3.5" />
                            Built-In Private Video Room
                          </span>

                          <h1 className="font-heading text-4xl sm:text-5xl font-extrabold text-[#123C3A] leading-[1.08]">
                            Expert Medical Guidance, Wherever You Are.
                          </h1>

                          <p className="text-base sm:text-lg text-[#71817E] leading-relaxed">
                            {config.consultations.onlineOverview}
                          </p>

                          <div className="flex flex-wrap gap-3.5">
                            <Link
                              to="/book-appointment?type=online_video"
                              className="inline-flex items-center gap-2 rounded-full bg-[#123C3A] px-7 py-4 text-sm font-semibold text-white hover:bg-[#1C7770] transition-colors"
                            >
                              <CalendarCheck className="h-4 w-4 text-[#B9E4D8]" />
                              <span>Book Video Consultation</span>
                            </Link>
                            <Link
                              to="/admin"
                              className="inline-flex items-center gap-2 rounded-full border border-[#123C3A]/20 bg-white px-6 py-4 text-sm font-semibold text-[#123C3A] hover:bg-[#EDF5F3] transition-colors"
                            >
                              <span>Doctor Console</span>
                            </Link>
                          </div>
                        </div>

                        {/* Join Confirmed Video Consultation Card */}
                        <div className="lg:col-span-6">
                          <div className="rounded-[28px] bg-white p-7 sm:p-9 shadow-editorial hairline-border space-y-5">
                            <div className="flex items-center gap-3">
                              <div className="h-11 w-11 rounded-2xl bg-[#123C3A] text-[#B9E4D8] flex items-center justify-center">
                                <Lock className="h-5 w-5" />
                              </div>
                              <div>
                                <h2 className="font-heading text-xl font-bold text-[#123C3A]">
                                  Enter Your Video Consultation Room
                                </h2>
                                <p className="text-xs text-[#71817E]">
                                  Runs directly inside this website — no external apps required
                                </p>
                              </div>
                            </div>

                            {verifying && (
                              <div className="flex items-center gap-2.5 text-sm text-[#1C7770] py-3">
                                <Loader2 className="h-4 w-4 animate-spin" />
                                <span>Verifying appointment access...</span>
                              </div>
                            )}

                            {error && (
                              <div className="rounded-2xl bg-red-50 border border-red-200 p-4 text-sm text-red-800 flex items-start gap-2.5">
                                <AlertCircle className="h-5 w-5 text-red-600 shrink-0 mt-0.5" />
                                <span>{error}</span>
                              </div>
                            )}

                            <form onSubmit={handleJoinByBooking} className="space-y-4">
                              <div>
                                <label className="block text-xs font-bold uppercase tracking-wider text-[#123C3A] mb-1.5">
                                  Booking Reference
                                </label>
                                <input
                                  type="text"
                                  value={bookingRef}
                                  onChange={(e) => setBookingRef(e.target.value)}
                                  placeholder="e.g. KS-2026-A1B2C3"
                                  className="w-full rounded-xl border border-[#123C3A]/20 bg-[#F8FAF9] px-4 py-3 text-sm uppercase focus:border-[#1C7770] focus:bg-white focus:outline-none"
                                />
                              </div>

                              <div>
                                <label className="block text-xs font-bold uppercase tracking-wider text-[#123C3A] mb-1.5">
                                  Registered Mobile Number
                                </label>
                                <input
                                  type="tel"
                                  value={phone}
                                  onChange={(e) => setPhone(e.target.value)}
                                  placeholder="10-digit mobile number"
                                  className="w-full rounded-xl border border-[#123C3A]/20 bg-[#F8FAF9] px-4 py-3 text-sm focus:border-[#1C7770] focus:bg-white focus:outline-none"
                                />
                              </div>

                              <button
                                type="submit"
                                disabled={verifying}
                                className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#123C3A] px-6 py-3.5 text-sm font-semibold text-white hover:bg-[#1C7770] disabled:opacity-60 transition-colors"
                              >
                                <span>Verify & Enter Waiting Room</span>
                                <ArrowRight className="h-4 w-4 text-[#B9E4D8]" />
                              </button>
                            </form>
                          </div>
                        </div>
                      </div>

                      {/* Embedded Pre-Call Camera & Mic Check Studio */}
                      <div className="rounded-[28px] bg-white p-6 sm:p-8 shadow-soft hairline-border grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                        <div className="lg:col-span-6 space-y-4">
                          <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#1C7770]">
                            <Camera className="h-4 w-4" />
                            Pre-Call Device Check
                          </span>
                          <h2 className="font-heading text-2xl font-bold text-[#123C3A]">
                            Test Your Camera & Microphone Before Joining
                          </h2>
                          <p className="text-sm text-[#71817E] leading-relaxed">
                            Check your video framing and microphone input directly in your browser before your consultation starts. Nothing is recorded or transmitted during this local test.
                          </p>

                          {testError && (
                            <div className="rounded-xl bg-red-50 border border-red-200 p-3 text-xs text-red-700">
                              {testError}
                            </div>
                          )}

                          {testingDevices && (
                            <div className="space-y-2 pt-1">
                              <div className="flex items-center justify-between text-xs font-semibold text-[#123C3A]">
                                <span className="inline-flex items-center gap-1.5">
                                  <Mic className="h-3.5 w-3.5 text-[#1C7770]" />
                                  Microphone Input Level
                                </span>
                                <span>{audioLevel > 5 ? 'Working' : 'Speak to test'}</span>
                              </div>
                              <div className="h-2.5 w-full rounded-full bg-[#EDF4F2] overflow-hidden">
                                <div
                                  className="h-full bg-[#1C7770] transition-all duration-100"
                                  style={{ width: `${audioLevel}%` }}
                                />
                              </div>
                            </div>
                          )}

                          <div className="pt-2">
                            {!testingDevices ? (
                              <button
                                type="button"
                                onClick={startDeviceTest}
                                className="inline-flex items-center gap-2 rounded-full bg-[#EDF5F3] px-6 py-3 text-sm font-semibold text-[#123C3A] hover:bg-[#B9E4D8]/60 transition-colors"
                              >
                                <Video className="h-4 w-4 text-[#1C7770]" />
                                <span>Start Camera & Mic Test</span>
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={stopDeviceTest}
                                className="inline-flex items-center gap-2 rounded-full border border-[#123C3A]/20 px-6 py-3 text-sm font-semibold text-[#123C3A] hover:bg-[#F8FAF9] transition-colors"
                              >
                                <VideoOff className="h-4 w-4 text-rose-600" />
                                <span>Stop Preview</span>
                              </button>
                            )}
                          </div>
                        </div>

                        <div className="lg:col-span-6">
                          <div className="aspect-video rounded-2xl overflow-hidden bg-[#123C3A] flex items-center justify-center relative">
                            {testingDevices ? (
                              <video
                                ref={previewVideoRef}
                                autoPlay
                                muted
                                playsInline
                                className="h-full w-full object-cover -scale-x-100"
                              />
                            ) : (
                              <div className="text-center p-6 space-y-2 text-white/75">
                                <Video className="h-8 w-8 text-[#B9E4D8] mx-auto opacity-80" />
                                <p className="text-sm font-medium text-white">Local Camera Preview</p>
                                <p className="text-xs text-white/60">
                                  Click “Start Camera & Mic Test” to verify your setup
                                </p>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </section>

                  {/* Benefits, Requirements & Privacy */}
                  <section className="bg-white py-16 sm:py-24">
                    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 gap-12 lg:grid-cols-12 items-center">
                      <div className="lg:col-span-5">
                        <div className="overflow-hidden rounded-3xl shadow-soft hairline-border aspect-[16/11]">
                          <img
                            src="/images/generated/consultation-video.jpg"
                            alt="Online video consultation workspace"
                            className="h-full w-full object-cover"
                            loading="lazy"
                          />
                        </div>
                      </div>

                      <div className="lg:col-span-7 space-y-8">
                        <div className="space-y-2">
                          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#1C7770]">
                            How Online Video Consultations Work
                          </p>
                          <h2 className="font-heading text-3xl font-bold text-[#123C3A]">
                            Thoughtful Follow-Ups & Medical Guidance Without Travel
                          </h2>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                          <div className="space-y-2">
                            <CheckCircle2 className="h-5 w-5 text-[#1C7770]" />
                            <h3 className="font-heading text-base font-bold text-[#123C3A]">Key Benefits</h3>
                            <p className="text-sm text-[#71817E] leading-relaxed">
                              Ideal for reviewing blood test results, adjusting ongoing diabetes or blood pressure plans, and seeking timely medical advice from home.
                            </p>
                          </div>

                          <div className="space-y-2">
                            <Laptop className="h-5 w-5 text-[#1C7770]" />
                            <h3 className="font-heading text-base font-bold text-[#123C3A]">
                              Technical Requirements
                            </h3>
                            <p className="text-sm text-[#71817E] leading-relaxed">
                              A phone, tablet, or laptop with working camera, microphone, modern browser (Chrome, Safari, Edge), and reliable Wi-Fi or 4G/5G.
                            </p>
                          </div>

                          <div className="space-y-2">
                            <Wifi className="h-5 w-5 text-[#1C7770]" />
                            <h3 className="font-heading text-base font-bold text-[#123C3A]">
                              Verification & Waiting Room
                            </h3>
                            <p className="text-sm text-[#71817E] leading-relaxed">
                              Once your booking is confirmed, verify with your reference and mobile number to enter the private waiting room until Dr. Sudheer joins.
                            </p>
                          </div>

                          <div className="space-y-2">
                            <ShieldCheck className="h-5 w-5 text-[#1C7770]" />
                            <h3 className="font-heading text-base font-bold text-[#123C3A]">
                              Privacy Protection
                            </h3>
                            <p className="text-sm text-[#71817E] leading-relaxed">
                              Room links are private, token-protected, and never exposed publicly. Video streams connect directly between doctor and patient.
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </section>
                </>
      )}
              </>
              );
};
