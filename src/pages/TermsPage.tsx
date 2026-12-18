import React from 'react';
import { Link } from 'react-router-dom';
import { SEOHead } from '../components/SEOHead';
import { useSiteConfig } from '../context/SiteConfigContext';

export const TermsPage: React.FC = () => {
  const { config } = useSiteConfig();

  return (
    <>
      <SEOHead
        title={`Terms & Conditions | ${config.doctor.name}`}
        description="Appointment booking terms, cancellation and rescheduling policies, online video consultation terms, and emergency disclaimer."
      />

      <section className="bg-white py-14 sm:py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="space-y-3 border-b border-[#123C3A]/10 pb-8">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#1C7770]">
              Practice Terms
            </p>
            <h1 className="font-heading text-3xl sm:text-4xl font-extrabold text-[#123C3A]">
              Terms & Conditions
            </h1>
            <p className="text-sm text-[#71817E]">
              Terms governing appointment scheduling and online video consultations with {config.doctor.name}.
            </p>
          </div>

          <div className="space-y-6 text-sm sm:text-base leading-relaxed text-[#172B2A]/85">
            <section className="space-y-2">
              <h2 className="font-heading text-xl font-bold text-[#123C3A]">1. Appointment Booking Terms</h2>
              <p>
                Submitting a booking request reserves a time slot subject to review and confirmation by the clinic. Patients are requested to provide accurate age, contact details, and consultation reasons.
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
              <h2 className="font-heading text-xl font-bold text-[#123C3A]">3. Rescheduling Policy</h2>
              <p>{config.clinic.reschedulingPolicy}</p>
            </section>

            <section className="space-y-2">
              <h2 className="font-heading text-xl font-bold text-[#123C3A]">4. Online Video Consultation Conditions</h2>
              <p>
                Online video consultations are conducted in accordance with Telemedicine Practice Guidelines in India. Video rooms are accessible only for confirmed appointments and are intended for non-emergency consultations, follow-ups, and report reviews where physical examination is not immediately required. If Dr. Sudheer determines during a video call that an in-person physical examination is necessary, you will be advised to visit the clinic or a nearby hospital.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-heading text-xl font-bold text-[#123C3A]">5. Technical Requirements</h2>
              <p>
                Patients joining an online video consultation are responsible for ensuring a stable internet connection, an updated web browser, and working microphone/camera permissions in a quiet, private setting.
              </p>
            </section>

            <section className="rounded-2xl bg-[#F8FAF9] p-6 border border-[#123C3A]/15 space-y-2">
              <h2 className="font-heading text-lg font-bold text-[#123C3A]">6. Medical Emergency Disclaimer</h2>
              <p className="text-sm text-[#71817E]">
                This website and its online video consultation service are NOT for medical emergencies. For chest pain, sudden breathlessness, severe trauma, stroke symptoms, high-risk pregnancy complications, or acute loss of consciousness, seek immediate in-person emergency care at the nearest hospital.
              </p>
            </section>
          </div>
        </div>
      </section>
    </>
  );
};
