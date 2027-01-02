import React from 'react';
import { Link } from 'react-router-dom';
import { CreditCard, MapPin, Phone, RefreshCw, ShieldCheck } from 'lucide-react';
import { SEOHead } from '../components/SEOHead';
import { useSiteConfig } from '../context/SiteConfigContext';

export const RefundPolicyPage: React.FC = () => {
  const { config } = useSiteConfig();

  return (
    <>
      <SEOHead
        title={`Refund & Cancellation Policy | Plus Sixty — ${config.doctor.name}`}
        description={`Official refund, cancellation, and rescheduling policy for online pre-paid clinic visits and video consultations with ${config.doctor.name}.`}
      />

      <section className="bg-white py-14 sm:py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="space-y-3 border-b border-[#123C3A]/10 pb-8">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#1C7770]">
              Payment & Booking Compliance
            </p>
            <h1 className="font-heading text-3xl sm:text-4xl font-extrabold text-[#123C3A]">
              Refund & Cancellation Policy
            </h1>
            <p className="text-sm text-[#71817E]">
              Transparent pre-payment, rescheduling, and refund terms for {config.clinic.clinicName} ({config.doctor.name}, {config.doctor.qualifications}).
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-2xl bg-[#F8FAF9] p-5 hairline-border space-y-1.5">
              <RefreshCw className="h-5 w-5 text-[#1C7770]" />
              <p className="font-heading text-sm font-bold text-[#123C3A]">5–7 Working Days</p>
              <p className="text-xs text-[#71817E]">Standard Razorpay refund timeline to original payment source.</p>
            </div>
            <div className="rounded-2xl bg-[#F8FAF9] p-5 hairline-border space-y-1.5">
              <CreditCard className="h-5 w-5 text-[#1C7770]" />
              <p className="font-heading text-sm font-bold text-[#123C3A]">100% Clinic Refunds</p>
              <p className="text-xs text-[#71817E]">Full automatic refund if a slot is declined or cancelled by the clinic.</p>
            </div>
            <div className="rounded-2xl bg-[#F8FAF9] p-5 hairline-border space-y-1.5">
              <ShieldCheck className="h-5 w-5 text-[#1C7770]" />
              <p className="font-heading text-sm font-bold text-[#123C3A]">Razorpay Secured</p>
              <p className="text-xs text-[#71817E]">PCI-DSS compliant checkout via UPI, Cards & NetBanking.</p>
            </div>
          </div>

          <div className="space-y-6 text-sm sm:text-base leading-relaxed text-[#172B2A]/85">
            <section className="space-y-2">
              <h2 className="font-heading text-xl font-bold text-[#123C3A]">1. Online Pre-Payment & Confirmation</h2>
              <p>
                All online pre-payments for In-Person Clinic Visits (Visakhapatnam) and Online Video Consultations are processed securely in INR via Razorpay. Upon successful payment verification, your booking reference is generated immediately and submitted for clinical confirmation.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-heading text-xl font-bold text-[#123C3A]">2. Patient-Initiated Cancellation</h2>
              <p>Cancel in My Visits or call the clinic before the appointment. At least 24 hours before the start, the refund is 100%. With less than 24 hours remaining, the refund is 50% (₹350 for clinic or ₹250 for video at current fees). A missed appointment without cancellation receives no refund.</p>
              <p>
                Patients using the <strong>Plus Sixty</strong> mobile app can also cancel upcoming bookings directly from the <strong>My Visits</strong> tab prior to the consultation start time.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-heading text-xl font-bold text-[#123C3A]">3. Clinic Cancellation or Slot Unavailability</h2>
              <p>
                If an emergency arises at the clinic, if a slot becomes unavailable due to a booking conflict during checkout, or if the doctor cannot accommodate the requested time slot, 100% of the paid consultation fee is refunded automatically to your original UPI account, card, or bank account.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-heading text-xl font-bold text-[#123C3A]">4. Rescheduling & Video Technical Disruptions</h2>
              <p>Contact the clinic at least 12 hours ahead to reschedule once free of charge, subject to availability. The clinic may reschedule for emergencies or doctor unavailability. Arrive 10 minutes early or join video 5 minutes early. After a 15-minute grace period you may need another booking.</p>
              <p>
                If a confirmed video consultation experiences significant connectivity disruption from either end before clinical advice can be completed, the clinic will reschedule the session at no extra charge or issue a refund upon request.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-heading text-xl font-bold text-[#123C3A]">5. Refund Mode & Processing Time</h2>
              <p>
                Approved refunds are never issued in cash for online transactions; they are credited strictly back to the original payment instrument via Razorpay within <strong>5–7 working days</strong> (exact posting depends on your bank or UPI app). If a payment was debited during a network failure without creating a booking, Razorpay automatically reconciles and reverses the amount within 5–7 working days.
              </p>
            </section>

            <section className="rounded-2xl bg-[#F8FAF9] p-6 border border-[#123C3A]/15 space-y-2">
              <h2 className="font-heading text-lg font-bold text-[#123C3A]">6. Payment Support & Clinic Contact</h2>
              <p className="text-sm text-[#172B2A]/85 flex items-center gap-2">
                <Phone className="h-4 w-4 text-[#1C7770] shrink-0" />
                <span>
                  Phone / WhatsApp Helpdesk: <strong>{config.doctor.phone}</strong> • Email:{' '}
                  <a
                    href={`mailto:${config.doctor.email || 'plussixty9@gmail.com'}`}
                    className="text-[#1C7770] font-semibold underline"
                  >
                    {config.doctor.email || 'plussixty9@gmail.com'}
                  </a>
                </span>
              </p>
              <p className="text-sm text-[#71817E] flex items-start gap-2">
                <MapPin className="h-4 w-4 text-[#1C7770] shrink-0 mt-0.5" />
                <span>{config.clinic.clinicAddress}</span>
              </p>
              <div className="pt-2">
                <Link to="/contact" className="text-xs font-semibold text-[#1C7770] hover:underline">
                  Raise a payment or booking enquiry →
                </Link>
              </div>
            </section>
          </div>
        </div>
      </section>
    </>
  );
};
