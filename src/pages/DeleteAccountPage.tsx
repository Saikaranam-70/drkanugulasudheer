import React, { useState } from 'react';
import { AlertCircle, CheckCircle2, Loader2, Mail, ShieldAlert, Trash2 } from 'lucide-react';
import { SEOHead } from '../components/SEOHead';
import { useSiteConfig } from '../context/SiteConfigContext';
import { api } from '../services/api';

export const DeleteAccountPage: React.FC = () => {
  const { config } = useSiteConfig();

  const [step, setStep] = useState<'email' | 'otp' | 'done'>('email');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [devOtp, setDevOtp] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setBusy(true);
    try {
      const res = await api.requestPatientOtp(email.trim().toLowerCase());
      setDevOtp(res.devOtp || null);
      setNotice(res.message);
      setStep('otp');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send verification code.');
    } finally {
      setBusy(false);
    }
  };

  const handleVerifyAndDelete = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const verified = await api.verifyPatientOtp(email.trim().toLowerCase(), otp.trim());
      if (verified.isNewUser || !verified.token) {
        setError('No registered Plus Sixty patient account exists for this email address.');
        setBusy(false);
        return;
      }
      await api.deletePatientAccountWithToken(verified.token);
      setStep('done');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to verify code and delete account.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <SEOHead
        title={`Account & Data Deletion | Plus Sixty — ${config.doctor.name}`}
        description="Permanently delete your Plus Sixty patient account and personal profile data associated with Dr. Kanugula Sudheer's clinic."
        canonicalPath="/delete-account"
        noindex
      />

      <section className="bg-[#F8FAF9] py-14 sm:py-20 min-h-[75vh]">
        <div className="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="space-y-3">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#1C7770]">
              Google Play Data Safety Compliance
            </p>
            <h1 className="font-heading text-3xl sm:text-4xl font-extrabold text-[#123C3A]">
              Delete Plus Sixty Account & Data
            </h1>
            <p className="text-sm sm:text-base text-[#71817E]">
              Verify your registered email address with a one-time code to permanently delete your mobile app profile, OTP logs, and notification preferences. You can also delete your account directly inside the <strong>Plus Sixty</strong> app under <strong>Profile → Delete Account & Data</strong>.
            </p>
          </div>

          <div className="rounded-3xl bg-white p-6 sm:p-8 shadow-editorial hairline-border space-y-6">
            {error && (
              <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 flex items-start gap-2.5">
                <AlertCircle className="h-5 w-5 text-red-600 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {notice && step === 'otp' && (
              <div className="rounded-2xl bg-[#EDF5F3] border border-[#1C7770]/25 px-4 py-3 text-sm text-[#123C3A]">
                <p>{notice}</p>
                {devOtp && (
                  <p className="mt-1 font-bold text-[#1C7770]">Demo Verification Code: {devOtp}</p>
                )}
              </div>
            )}

            {step === 'email' && (
              <form onSubmit={handleRequestOtp} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#123C3A] mb-2">
                    Registered Patient Email *
                  </label>
                  <div className="relative">
                    <Mail className="h-4 w-4 text-[#71817E] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="w-full rounded-xl border border-[#123C3A]/20 bg-[#F8FAF9] pl-10 pr-4 py-3 text-sm text-[#172B2A] focus:border-[#1C7770] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={busy}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-[#123C3A] px-6 py-3.5 text-sm font-semibold text-white hover:bg-[#1C7770] disabled:opacity-60 transition-colors"
                >
                  {busy && <Loader2 className="h-4 w-4 animate-spin" />}
                  <span>Send Verification Code</span>
                </button>
              </form>
            )}

            {step === 'otp' && (
              <form onSubmit={handleVerifyAndDelete} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#123C3A] mb-2">
                    6-Digit Verification Code *
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    required
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                    placeholder="Enter 6-digit code"
                    className="w-full rounded-xl border border-[#123C3A]/20 bg-[#F8FAF9] px-4 py-3 text-sm text-[#172B2A] tracking-widest focus:border-[#1C7770] focus:bg-white focus:outline-none"
                  />
                </div>

                <div className="rounded-2xl bg-red-50 border border-red-200 p-4 flex items-start gap-2.5 text-xs text-red-900">
                  <ShieldAlert className="h-4 w-4 text-red-600 shrink-0 mt-0.5" />
                  <span>
                    Confirming deletion immediately removes your patient account, personal details, notification alerts, and active OTP codes. Statutory clinical appointment accounting records required by law may be retained only as required for tax/medical compliance.
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="submit"
                    disabled={busy || otp.length !== 6}
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-red-600 px-6 py-3.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60 transition-colors"
                  >
                    {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                    <span>Verify & Permanently Delete Account</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setStep('email');
                      setOtp('');
                      setError(null);
                    }}
                    className="text-sm font-semibold text-[#71817E] hover:text-[#123C3A] px-2"
                  >
                    Change email
                  </button>
                </div>
              </form>
            )}

            {step === 'done' && (
              <div className="text-center py-4 space-y-3">
                <CheckCircle2 className="h-12 w-12 text-[#1C7770] mx-auto" />
                <h2 className="font-heading text-xl font-bold text-[#123C3A]">
                  Account Permanently Deleted
                </h2>
                <p className="text-sm text-[#71817E]">
                  Your Plus Sixty patient profile, notification inbox, and verification tokens for <strong>{email}</strong> have been permanently deleted.
                </p>
              </div>
            )}
          </div>

          <div className="rounded-3xl bg-white p-6 sm:p-8 hairline-border space-y-4 text-sm text-[#172B2A]/85">
            <h2 className="font-heading text-lg font-bold text-[#123C3A]">
              Data Deletion & Retention Summary
            </h2>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>
                <strong>Deleted Immediately:</strong> Registered patient profile (name, email, phone, age, gender, blood group, city), notification inbox, and OTP verification records.
              </li>
              <li>
                <strong>Retained Strictly for Legal Compliance:</strong> Statutory appointment/payment accounting references (Razorpay order/payment IDs) where required under Indian tax or medical recordkeeping regulations.
              </li>
              <li>
                <strong>Timeline & Manual Assistance:</strong> Automated deletions above complete immediately upon OTP verification. You can also email{' '}
                <a
                  href={`mailto:${config.doctor.email || 'plussixty9@gmail.com'}?subject=Plus%20Sixty%20Account%20Deletion%20Request`}
                  className="text-[#1C7770] font-semibold underline"
                >
                  {config.doctor.email || 'plussixty9@gmail.com'}
                </a>{' '}
                (or call <strong>{config.doctor.phone}</strong>) for assisted deletion within 7 working days.
              </li>
            </ul>
          </div>
        </div>
      </section>
    </>
  );
};
