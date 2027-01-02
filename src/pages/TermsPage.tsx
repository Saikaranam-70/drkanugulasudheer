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
              Practice Terms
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
            <section className="rounded-2xl p-5 bg-amber-50">
              <h2 className="text-lg font-bold text-[#123C3A]">1. Medical emergencies</h2>
              <p className="mt-2">Video consultations and clinic visits are not available for medical emergencies. Contact emergency services or go to the nearest hospital immediately. Do not wait for a booking or a reply.</p>
            </section>
            <section className="rounded-2xl p-5 bg-[#F8FAF9]">
              <h2 className="text-lg font-bold text-[#123C3A]">2. Fees and confirmation</h2>
              <p className="mt-2">A clinic visit costs ₹700 and a video consultation costs ₹500 per patient. Pay in advance through Razorpay. Your booking reference acknowledges payment. The clinic confirms availability separately. Medicines, tests and procedures may cost extra.</p>
            </section>
            <section className="rounded-2xl p-5 bg-[#F8FAF9]">
              <h2 className="text-lg font-bold text-[#123C3A]">3. Cancellations and refunds</h2>
              <p className="mt-2">Cancel in My Visits or call the clinic before the appointment. At least 24 hours before the start, the refund is 100%. With less than 24 hours remaining, the refund is 50% (₹350 for clinic or ₹250 for video at current fees). A missed appointment without cancellation receives no refund.</p>
            </section>
            <section className="rounded-2xl p-5 bg-[#F8FAF9]">
              <h2 className="text-lg font-bold text-[#123C3A]">4. Clinic cancellations and payment issues</h2>
              <p className="mt-2">If the clinic cancels or cannot offer your slot, you receive a full refund. Duplicate payments are refunded in full. If a technical problem prevents completion of a video consultation, contact the clinic for free rescheduling or a full refund. Approved refunds usually reach the original payment method within 5–7 working days.</p>
            </section>
            <section className="rounded-2xl p-5 bg-[#F8FAF9]">
              <h2 className="text-lg font-bold text-[#123C3A]">5. Rescheduling and arrival</h2>
              <p className="mt-2">Contact the clinic at least 12 hours ahead to reschedule once free of charge, subject to availability. The clinic may reschedule for emergencies or doctor unavailability. Arrive 10 minutes early or join video 5 minutes early. After a 15-minute grace period you may need another booking.</p>
            </section>
            <section className="rounded-2xl p-5 bg-[#F8FAF9]">
              <h2 className="text-lg font-bold text-[#123C3A]">6. Follow-up visits</h2>
              <p className="mt-2">With the doctor’s approval, one follow-up for the same condition within seven days is free. Contact the clinic before paying to arrange it. New concerns and later visits carry the applicable fee.</p>
            </section>
            <section className="rounded-2xl p-5 bg-[#F8FAF9]">
              <h2 className="text-lg font-bold text-[#123C3A]">7. Registration and patient information</h2>
              <p className="mt-2">By booking you accept these terms, the Privacy Policy and the Refund and Cancellation Policy. Give accurate identity, age, contact and medical details. Caregivers need the patient’s permission. Share symptoms, reports, medicines and allergies. Tell the doctor about worsening symptoms or adverse reactions.</p>
            </section>
            <section className="rounded-2xl p-5 bg-[#F8FAF9]">
              <h2 className="text-lg font-bold text-[#123C3A]">8. Video consent and privacy</h2>
              <p className="mt-2">Video visits require patient consent. The doctor may check identity and consent. Use a private space, stable internet, camera and microphone. Identify anyone present. Obtain everyone’s permission before recording, photographing or sharing the consultation.</p>
            </section>
            <section className="rounded-2xl p-5 bg-[#F8FAF9]">
              <h2 className="text-lg font-bold text-[#123C3A]">9. Medical advice</h2>
              <p className="mt-2">Video limits physical examination. The doctor may recommend an in-person visit, tests or specialist care. Prescribing depends on clinical judgment and applicable rules. A prescription or particular outcome cannot be guaranteed.</p>
            </section>
            <section className="rounded-2xl p-5 bg-[#F8FAF9]">
              <h2 className="text-lg font-bold text-[#123C3A]">10. Data and security</h2>
              <p className="mt-2">The clinic uses information for care, appointments and payments as described in the Privacy Policy. It may share necessary data with authorised providers or as required by law. You may request account deletion subject to medical record retention duties. Keep receipts and booking references. Contact the clinic before paying again if debited without a booking. Keep passwords, OTPs and UPI PINs private.</p>
            </section>
            <section className="rounded-2xl p-5 bg-[#F8FAF9]">
              <h2 className="text-lg font-bold text-[#123C3A]">11. Conduct and legal rights</h2>
              <p className="mt-2">Respect staff. Fraud, abuse, prescription misuse or unauthorised sharing may lead to account restrictions under applicable law. Technical interruptions may affect access. Indian law governs these terms and responsibility for service failures and care. Your statutory rights and access to competent courts and consumer forums remain protected.</p>
            </section>
            <section className="rounded-2xl p-5 bg-[#F8FAF9]">
              <h2 className="text-lg font-bold text-[#123C3A]">12. Updates and contact</h2>
              <p className="mt-2">Material changes will be communicated through the app or website. Review the policies and fee before booking. Call 9440412613 or visit Plus Sixty, Kaveraa Nilayam, 1st Line behind TTD Kalyan Mandapam, Sector 5, MVP Colony, Visakhapatnam, Andhra Pradesh.</p>
            </section>
            <p><Link className="underline" to="/privacy-policy">Privacy Policy</Link> · <Link className="underline" to="/refund-policy">Refund and Cancellation Policy</Link> · <a href={`mailto:${supportEmail}`}>{supportEmail}</a></p>
          </div>
        </div>
      </section>
    </>
  );
};
