import React from 'react';
import { Link } from 'react-router-dom';
import { SEOHead } from '../components/SEOHead';
import { useSiteConfig } from '../context/SiteConfigContext';

export const TermsPage: React.FC = () => {
  const { config } = useSiteConfig();
  const supportEmail = config.doctor.email || 'plussixty9@gmail.com';

  return (
    <>
      <SEOHead
        title={`Terms & Conditions | Plus Sixty — ${config.doctor.name}`}
        description="Terms and conditions governing clinic bookings, online video consultations, Razorpay pre-payments, acceptable use, and Indian governing law for Plus Sixty."
        canonicalPath="/terms-and-conditions"
      />

      <section className="bg-white py-14 sm:py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="space-y-3 border-b border-[#123C3A]/10 pb-8">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#1C7770]">
              Practice Terms • Effective Date: December 21, 2026
            </p>
            <h1 className="font-heading text-3xl sm:text-4xl font-extrabold text-[#123C3A]">
              Terms & Conditions
            </h1>
            <p className="text-sm text-[#71817E]">
              Terms governing appointment scheduling and online video consultations with{' '}
              {config.clinic.clinicName} ({config.doctor.name}, {config.doctor.qualifications}).
            </p>
          </div>

          <div className="space-y-6 text-sm sm:text-base leading-relaxed text-[#172B2A]/85">
            <section className="space-y-2">
              <h2 className="font-heading text-xl font-bold text-[#123C3A]">1. Scope of Service & Booking</h2>
              <p>
                Plus Sixty enables adult and senior patients to book in-person consultations in MVP
                Colony, Visakhapatnam and encrypted online video consultations with {config.doctor.name}.
                Patients agree to provide accurate identity, age, contact details, and symptom notes.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-heading text-xl font-bold text-[#123C3A]">2. Pre-Payment, Cancellation & Refund Policy</h2>
              <p>{config.clinic.cancellationPolicy}</p>
              <p className="text-sm text-[#71817E]">
                Full terms available on our{' '}
                <Link to="/refund-policy" className="text-[#1C7770] font-semibold underline">
                  Refund & Cancellation Policy
                </Link>{' '}
                and{' '}
                <Link to="/pricing" className="text-[#1C7770] font-semibold underline">
                  Consultation Fees
                </Link>{' '}
                pages.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-heading text-xl font-bold text-[#123C3A]">3. Rescheduling & Acceptable Use</h2>
              <p>{config.clinic.reschedulingPolicy}</p>
              <p>
                Users must not impersonate another person, misuse booking slots, attempt unauthorized
                access to clinic servers, or record/redistribute private consultation rooms.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-heading text-xl font-bold text-[#123C3A]">4. Online Video Consultation Conditions</h2>
              <p>
                Online video consultations follow Indian Telemedicine Practice Guidelines and are
                restricted to non-emergency follow-ups, report reviews, and general medical guidance.
                If Dr. Sudheer determines an in-person examination is required, you will be advised to
                visit the Visakhapatnam clinic or a nearby hospital.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-heading text-xl font-bold text-[#123C3A]">5. Limitation of Liability & Governing Law</h2>
              <p>
                To the extent permitted under Indian law, {config.clinic.clinicName} is not liable for
                delays caused by patient internet outages, third-party payment network downtime, or
                inaccurate patient disclosures. These terms are governed by the laws of{' '}
                <strong>India</strong>, with exclusive jurisdiction of courts in{' '}
                <strong>Visakhapatnam, Andhra Pradesh</strong>. Contact{' '}
                <a href={`mailto:${supportEmail}`} className="text-[#1C7770] font-semibold underline">
                  {supportEmail}
                </a>{' '}
                or <strong>{config.doctor.phone}</strong> for support.
              </p>
            </section>

            <section className="rounded-2xl bg-[#F8FAF9] p-6 border border-[#123C3A]/15 space-y-2">
              <h2 className="font-heading text-lg font-bold text-[#123C3A]">6. Medical Emergency Disclaimer</h2>
              <p className="text-sm text-[#71817E]">
                This website, mobile app, and online video consultation service are NOT for medical
                emergencies. For chest pain, sudden breathlessness, severe trauma, stroke symptoms, or
                loss of consciousness, proceed immediately to the nearest hospital emergency department.
              </p>
            </section>
          </div>
        </div>
      </section>
    </>
  );
};
