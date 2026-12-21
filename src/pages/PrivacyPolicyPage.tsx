import React from 'react';
import { Link } from 'react-router-dom';
import { SEOHead } from '../components/SEOHead';
import { useSiteConfig } from '../context/SiteConfigContext';

export const PrivacyPolicyPage: React.FC = () => {
  const { config } = useSiteConfig();
  const supportEmail = config.doctor.email || 'plussixty9@gmail.com';

  return (
    <>
      <SEOHead
        title={`Privacy Policy | Plus Sixty — ${config.doctor.name}`}
        description="Official privacy policy for Plus Sixty and Dr. Kanugula Sudheer Clinic covering patient data collected, Razorpay, Brevo, WebRTC video privacy, and DPDP Act 2023 rights."
        canonicalPath="/privacy-policy"
      />

      <section className="bg-white py-14 sm:py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="space-y-3 border-b border-[#123C3A]/10 pb-8">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#1C7770]">
              Legal & Compliance • Effective Date: December 21, 2026
            </p>
            <h1 className="font-heading text-3xl sm:text-4xl font-extrabold text-[#123C3A]">
              Privacy Policy
            </h1>
            <p className="text-sm text-[#71817E]">
              Published by <strong>{config.clinic.clinicName}</strong> ({config.doctor.name},{' '}
              {config.doctor.qualifications}) in alignment with the Digital Personal Data Protection
              Act, 2023 (DPDP Act) and Telemedicine Practice Guidelines in India.
            </p>
          </div>

          <div className="space-y-6 text-sm sm:text-base leading-relaxed text-[#172B2A]/85">
            <section className="space-y-2">
              <h2 className="font-heading text-xl font-bold text-[#123C3A]">
                1. Legal Entity & Developer Contact
              </h2>
              <p>
                Plus Sixty (website at <strong>https://plussixty.in</strong> and Android mobile
                application <code>com.drsudheer.clinic</code>) is operated by{' '}
                <strong>{config.clinic.clinicName}</strong> ({config.doctor.name},{' '}
                {config.doctor.qualifications}), located at {config.clinic.clinicAddress}. For privacy
                enquiries or data grievances, email{' '}
                <a href={`mailto:${supportEmail}`} className="text-[#1C7770] font-semibold underline">
                  {supportEmail}
                </a>{' '}
                or call <strong>{config.doctor.phone}</strong>.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-heading text-xl font-bold text-[#123C3A]">
                2. Personal Data Collected
              </h2>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>
                  <strong>Account & Profile Information:</strong> Email address (for OTP login), full
                  name, mobile number, age, gender, and optional blood group & city.
                </li>
                <li>
                  <strong>Appointment & Clinical Intake Information:</strong> Preferred consultation
                  type (clinic visit or video consultation), date/time slot, visit type, and reason for
                  consultation.
                </li>
                <li>
                  <strong>Location Data:</strong> We do <strong>not</strong> collect GPS, precise
                  device coordinates, or background location. Any city entered in your profile is
                  strictly voluntary.
                </li>
                <li>
                  <strong>Camera & Microphone Access:</strong> Used only while you actively participate
                  in an encrypted, appointment-verified WebRTC video consultation.
                </li>
              </ul>
            </section>

            <section className="space-y-2">
              <h2 className="font-heading text-xl font-bold text-[#123C3A]">
                3. Third-Party SDKs & Service Providers
              </h2>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>
                  <strong>Razorpay (Payments):</strong> Consultation pre-payments in INR are processed
                  by Razorpay under PCI-DSS security standards. Plus Sixty never collects or stores
                  card numbers, CVV, or UPI PINs, storing only payment reference and order IDs.
                </li>
                <li>
                  <strong>Brevo (Transactional Email):</strong> Used strictly to deliver 6-digit
                  one-time verification (OTP) sign-in codes to your registered email address.
                </li>
                <li>
                  <strong>WebRTC Peer-to-Peer Transport:</strong> Used for encrypted live audio/video
                  consultations inside verified rooms; calls are never recorded.
                </li>
                <li>
                  <strong>Android WorkManager:</strong> Schedules local appointment reminders on your
                  device without uploading tracking telemetry.
                </li>
              </ul>
            </section>

            <section className="space-y-2">
              <h2 className="font-heading text-xl font-bold text-[#123C3A]">
                4. Data Storage, Security & Sharing
              </h2>
              <p>
                All communications between the mobile app, website, and clinic servers are encrypted
                over HTTPS/TLS. Patient details are accessible only to authorized clinic staff and
                treating physician {config.doctor.name} for delivering consultations. We never sell, rent,
                or share patient data with advertisers or data brokers.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-heading text-xl font-bold text-[#123C3A]">
                5. Data Retention & Account Deletion Rights
              </h2>
              <p>
                You may update or permanently delete your account and personal profile anytime inside
                the Plus Sixty app (<strong>Profile → Delete Account & Data</strong>) or via our public
                web portal at{' '}
                <Link to="/delete-account" className="text-[#1C7770] font-semibold underline">
                  https://plussixty.in/delete-account
                </Link>
                . Statutory billing/tax transaction IDs or medical recordkeeping logs required under
                Indian law may be retained solely for legal compliance.
              </p>
            </section>
          </div>
        </div>
      </section>
    </>
  );
};
