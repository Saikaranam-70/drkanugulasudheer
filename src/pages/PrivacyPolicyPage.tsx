import React from 'react';
import { SEOHead } from '../components/SEOHead';
import { useSiteConfig } from '../context/SiteConfigContext';

export const PrivacyPolicyPage: React.FC = () => {
  const { config } = useSiteConfig();

  return (
    <>
      <SEOHead
        title={`Privacy Policy | ${config.doctor.name}`}
        description="Patient privacy policy covering appointment details, online video consultation privacy, data retention, and rights in India."
      />

      <section className="bg-white py-14 sm:py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="space-y-3 border-b border-[#123C3A]/10 pb-8">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#1C7770]">
              Legal & Compliance
            </p>
            <h1 className="font-heading text-3xl sm:text-4xl font-extrabold text-[#123C3A]">
              Privacy Policy
            </h1>
            <p className="text-sm text-[#71817E]">
              Aligned with Indian healthcare privacy principles including the Digital Personal Data Protection Act, 2023 (DPDP Act) and Telemedicine Practice Guidelines. Please have this policy reviewed by legal counsel prior to production launch.
            </p>
          </div>

          <div className="space-y-6 text-sm sm:text-base leading-relaxed text-[#172B2A]/85">
            <section className="space-y-2">
              <h2 className="font-heading text-xl font-bold text-[#123C3A]">1. Patient & Appointment Information Collected</h2>
              <p>
                When you book an appointment or submit an enquiry on this website for {config.doctor.name}, we collect only the information necessary to schedule and deliver your consultation: full name, mobile number, optional email address, age, gender, visit type, and your stated reason for consultation.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-heading text-xl font-bold text-[#123C3A]">2. Purpose of Data Collection</h2>
              <p>
                Your personal and appointment details are used strictly for scheduling in-person or online video consultations, verifying your identity prior to entering a private consultation room, coordinating rescheduling or clinic updates, and maintaining clinical administration records.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-heading text-xl font-bold text-[#123C3A]">3. Data Storage, Payments & Security</h2>
              <p>
                Appointment records are stored in a protected backend database with role-based administrative access restricted to authorized clinic personnel. Online consultation pre-payments are processed via Razorpay using PCI-DSS compliant encryption; this clinic and the Plus Sixty app never store your card numbers, CVV, or UPI PINs. Access tokens for online consultation rooms are generated uniquely per confirmed booking and are never listed publicly.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-heading text-xl font-bold text-[#123C3A]">4. Video Consultation Privacy</h2>
              <p>
                Online video consultations use encrypted WebRTC peer-to-peer media transport. Video and audio streams are not recorded or stored on this platform. Only patients holding a confirmed appointment and valid room verification may enter a private video consultation room.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-heading text-xl font-bold text-[#123C3A]">5. Data Retention</h2>
              <p>
                Appointment logs and enquiry records are retained only for as long as necessary to support medical continuity, scheduling administration, and applicable Indian healthcare regulatory obligations.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-heading text-xl font-bold text-[#123C3A]">6. Patient Rights</h2>
              <p>
                In accordance with the Digital Personal Data Protection Act, 2023, you may request access to, correction of, or deletion of your personal contact and booking details (subject to statutory medical recordkeeping requirements) by contacting the practice directly.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-heading text-xl font-bold text-[#123C3A]">7. Contact Details</h2>
              <p>
                For privacy questions or data requests, contact {config.doctor.name} ({config.doctor.qualifications}) at{' '}
                <strong>{config.doctor.phone}</strong>, {config.doctor.location}.
              </p>
            </section>
          </div>
        </div>
      </section>
    </>
  );
};
