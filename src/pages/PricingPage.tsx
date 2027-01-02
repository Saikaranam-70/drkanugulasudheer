import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, CreditCard, MapPin, ShieldCheck, Video } from 'lucide-react';
import { SEOHead } from '../components/SEOHead';
import { useSiteConfig } from '../context/SiteConfigContext';
import { api } from '../services/api';
import { PaymentPublicConfig } from '../types';

export const PricingPage: React.FC = () => {
  const { config } = useSiteConfig();
  const [payCfg, setPayCfg] = useState<PaymentPublicConfig | null>(null);

  useEffect(() => {
    api.getPaymentConfig().then(setPayCfg).catch(() => {});
  }, []);

  const inPersonLabel =
    config.clinic.consultationFeeInPerson || (payCfg ? `₹${payCfg.inPersonFeeInr}` : '₹700');
  const videoLabel =
    config.clinic.consultationFeeVideo || (payCfg ? `₹${payCfg.videoFeeInr}` : '₹500');

  return (
    <>
      <SEOHead
        title={`Consultation Fees & Pricing | Plus Sixty — ${config.doctor.name}`}
        description={`Transparent consultation charges in INR for Visakhapatnam clinic visits and online video consultations with ${config.doctor.name}, ${config.doctor.qualifications}.`}
      />

      <section className="bg-[#F8FAF9] border-b border-[#123C3A]/10 py-14 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-4">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#1C7770]">
            Service Pricing & Payments
          </p>
          <h1 className="font-heading text-4xl sm:text-5xl font-extrabold text-[#123C3A]">
            Consultation Services & Fee Schedule
          </h1>
          <p className="text-base sm:text-lg text-[#71817E] max-w-3xl">
            Clear Indian Rupee (INR) consultation fees for senior citizen and adult General Medicine consultations with {config.doctor.name} ({config.doctor.qualifications}).
          </p>
        </div>
      </section>

      <section className="bg-white py-14 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
            {/* In-Person Plan */}
            <div className="rounded-3xl bg-[#F8FAF9] p-8 hairline-border flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2 rounded-full bg-[#E8F5F1] px-3.5 py-1 text-xs font-bold text-[#123C3A]">
                  <MapPin className="h-3.5 w-3.5 text-[#1C7770]" />
                  Sector 5, MVP Colony, Visakhapatnam
                </div>
                <h2 className="font-heading text-2xl font-bold text-[#123C3A]">
                  In-Person Clinic Consultation
                </h2>
                <div className="flex items-baseline gap-2">
                  <span className="font-heading text-4xl font-extrabold text-[#123C3A]">
                    {inPersonLabel}
                  </span>
                  <span className="text-sm text-[#71817E]">per visit (INR)</span>
                </div>
                <p className="text-sm text-[#71817E] leading-relaxed">
                  Direct physical evaluation at {config.clinic.clinicAddress}. Ideal for senior citizens, chronic metabolic condition management, blood pressure checks, and comprehensive clinical assessment.
                </p>
                <ul className="space-y-2.5 pt-2 text-sm text-[#172B2A]/85">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[#1C7770] shrink-0 mt-0.5" />
                    <span>20-minute dedicated physical examination & vitals review</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[#1C7770] shrink-0 mt-0.5" />
                    <span>Review of diabetes, thyroid, hypertension & lab reports</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[#1C7770] shrink-0 mt-0.5" />
                    <span>Full refund eligibility on eligible cancellations</span>
                  </li>
                </ul>
              </div>

              <Link
                to="/book-appointment?type=in_person"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#123C3A] px-6 py-3.5 text-sm font-semibold text-white hover:bg-[#1C7770] transition-colors"
              >
                <span>Book Clinic Visit</span>
                <ArrowRight className="h-4 w-4 text-[#B9E4D8]" />
              </Link>
            </div>

            {/* Online Video Plan */}
            <div className="rounded-3xl bg-[#123C3A] text-white p-8 shadow-editorial flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1 text-xs font-bold text-[#B9E4D8] border border-white/15">
                  <Video className="h-3.5 w-3.5" />
                  Encrypted Video Room
                </div>
                <h2 className="font-heading text-2xl font-bold text-white">
                  Online Video Consultation
                </h2>
                <div className="flex items-baseline gap-2">
                  <span className="font-heading text-4xl font-extrabold text-white">
                    {videoLabel}
                  </span>
                  <span className="text-sm text-white/70">per consultation (INR)</span>
                </div>
                <p className="text-sm text-white/80 leading-relaxed">
                  Consult face-to-face remotely from home via the Plus Sixty mobile app or web browser—ideal for senior citizen follow-ups, medication adjustments, and blood test reviews.
                </p>
                <ul className="space-y-2.5 pt-2 text-sm text-white/85">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[#B9E4D8] shrink-0 mt-0.5" />
                    <span>Private tokenized consultation room for confirmed patients</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[#B9E4D8] shrink-0 mt-0.5" />
                    <span>Works natively inside Android & web without extra downloads</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[#B9E4D8] shrink-0 mt-0.5" />
                    <span>Pre-paid Razorpay booking with 5–7 day refund protection</span>
                  </li>
                </ul>
              </div>

              <Link
                to="/book-appointment?type=online_video"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#B9E4D8] px-6 py-3.5 text-sm font-bold text-[#123C3A] hover:bg-white transition-colors"
              >
                <span>Book Video Consultation</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="rounded-3xl bg-[#F8FAF9] p-6 sm:p-8 hairline-border flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="flex items-start gap-4">
              <div className="h-11 w-11 rounded-2xl bg-[#123C3A] text-[#B9E4D8] flex items-center justify-center shrink-0">
                <CreditCard className="h-5 w-5" />
              </div>
              <div className="space-y-1">
                <p className="font-heading text-base font-bold text-[#123C3A] flex items-center gap-2">
                  Secure Pre-Payment via Razorpay (UPI, Cards & NetBanking)
                  <ShieldCheck className="h-4 w-4 text-[#1C7770]" />
                </p>
                <p className="text-xs sm:text-sm text-[#71817E]">
                  No hidden platform charges. View our{' '}
                  <Link to="/refund-policy" className="text-[#1C7770] font-semibold underline">
                    Refund & Cancellation Policy
                  </Link>
                  ,{' '}
                  <Link to="/terms" className="text-[#1C7770] font-semibold underline">
                    Terms & Conditions
                  </Link>
                  , and{' '}
                  <Link to="/privacy-policy" className="text-[#1C7770] font-semibold underline">
                    Privacy Policy
                  </Link>
                  .
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
