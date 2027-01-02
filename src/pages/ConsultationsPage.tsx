import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  Laptop,
  Lock,
  MapPin,
  ShieldCheck,
  Stethoscope,
  Video,
} from 'lucide-react';
import { SEOHead } from '../components/SEOHead';
import { useSiteConfig } from '../context/SiteConfigContext';

export const ConsultationsPage: React.FC = () => {
  const { config } = useSiteConfig();

  return (
    <>
      <SEOHead
        title={`Consultation Options | ${config.doctor.name}`}
        description="Choose between an in-person clinic visit in Sector 5, MVP Colony, Visakhapatnam or a secure online video consultation with Dr. Kanugula Sudheer."
      />

      <section className="bg-[#F8FAF9] border-b border-[#123C3A]/10 py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-4">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#1C7770]">
              Consultation Modes
            </p>
            <h1 className="font-heading text-4xl sm:text-5xl font-extrabold text-[#123C3A] leading-tight">
              Choose the Consultation Format That Fits Your Need
            </h1>
            <p className="text-base sm:text-lg text-[#71817E] leading-relaxed">
              Whether you require a thorough physical examination at the clinic or convenient remote guidance for follow-ups and lab reviews, both options receive attentive, personal care.
            </p>
          </div>
        </div>
      </section>

      {/* SECTION 1: PHYSICAL CONSULTATION (Light Editorial Asymmetric Layout) */}
      <section className="bg-white py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 items-center">
            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-[28px] bg-[#F8FAF9] p-3 shadow-editorial hairline-border">
                <div className="aspect-[16/11] overflow-hidden rounded-[20px]">
                  <img
                    src="/images/generated/consultation-inperson.jpg"
                    alt="In-person medical clinic consultation room"
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 space-y-6">
              <span className="inline-flex items-center gap-2 rounded-full bg-[#EDF5F3] px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-[#123C3A]">
                <Stethoscope className="h-3.5 w-3.5 text-[#1C7770]" />
                Option 01 • In-Person Visit
              </span>

              <h2 className="font-heading text-3xl sm:text-4xl font-bold text-[#123C3A]">
                Physical Clinic Consultation
              </h2>

              <p className="text-base text-[#71817E] leading-relaxed">
                {config.consultations.inPersonOverview}
              </p>

              <div className="space-y-3 pt-1">
                <h3 className="font-heading text-sm font-bold uppercase tracking-wider text-[#123C3A]">
                  How it works
                </h3>
                <ul className="space-y-2.5 text-sm text-[#172B2A]/85">
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="h-4 w-4 text-[#1C7770] shrink-0 mt-0.5" />
                    <span>Select “In-Person Consultation” and pick an available clinic time slot online.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="h-4 w-4 text-[#1C7770] shrink-0 mt-0.5" />
                    <span>Bring any previous prescriptions, blood reports, or home monitoring logs.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="h-4 w-4 text-[#1C7770] shrink-0 mt-0.5" />
                    <span>Receive a direct physical evaluation and clear written treatment guidance.</span>
                  </li>
                </ul>
              </div>

              <div className="rounded-2xl bg-[#F8FAF9] p-5 hairline-border space-y-1.5">
                <p className="text-xs font-bold uppercase tracking-wider text-[#1C7770] flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5" /> Clinic Location Information
                </p>
                <p className="text-sm font-medium text-[#123C3A]">{config.clinic.clinicAddress}</p>
                <p className="text-xs text-[#71817E]">{config.clinic.clinicHoursNote}</p>
                {config.clinic.consultationFeeInPerson && (
                  <p className="text-xs font-semibold text-[#123C3A] pt-1">
                    Consultation Fee: {config.clinic.consultationFeeInPerson}
                  </p>
                )}
              </div>

              <div className="pt-2">
                <Link
                  to="/book-appointment?type=in_person"
                  className="inline-flex items-center gap-2 rounded-full bg-[#123C3A] px-7 py-3.5 text-sm font-semibold text-white hover:bg-[#1C7770] transition-colors"
                >
                  <CalendarCheck className="h-4 w-4 text-[#B9E4D8]" />
                  <span>Book In-Person Appointment</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: ONLINE VIDEO CONSULTATION (Full-Width Rich Deep-Teal Editorial Band) */}
      <section className="bg-[#123C3A] py-16 sm:py-24 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 items-center">
            <div className="lg:col-span-6 space-y-6 lg:order-1 order-2">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-[#B9E4D8] border border-white/15">
                <Video className="h-3.5 w-3.5" />
                Option 02 • Remote Video Care
              </span>

              <h2 className="font-heading text-3xl sm:text-4xl font-bold text-white">
                Online Video Consultation
              </h2>

              <p className="text-base text-white/80 leading-relaxed">
                {config.consultations.onlineOverview}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                <div className="rounded-2xl bg-white/8 border border-white/12 p-4 space-y-1.5">
                  <Laptop className="h-5 w-5 text-[#B9E4D8]" />
                  <h3 className="font-heading text-sm font-bold text-white">Requirements</h3>
                  <p className="text-xs text-white/75 leading-relaxed">
                    A smartphone, tablet, or laptop with camera, microphone, modern browser, and stable internet.
                  </p>
                </div>
                <div className="rounded-2xl bg-white/8 border border-white/12 p-4 space-y-1.5">
                  <Lock className="h-5 w-5 text-[#B9E4D8]" />
                  <h3 className="font-heading text-sm font-bold text-white">Private Access</h3>
                  <p className="text-xs text-white/75 leading-relaxed">
                    Only confirmed bookings receive private tokenized room access; rooms are never listed publicly.
                  </p>
                </div>
              </div>

              <div className="space-y-2 text-sm text-white/85">
                <p className="font-semibold text-[#B9E4D8] flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4" /> Booking & Joining Process
                </p>
                <p className="text-sm text-white/75 leading-relaxed">
                  Book an online video slot, await confirmation from the clinic, and enter the secure waiting room using your booking reference or private joining link at your scheduled time.
                </p>
                {config.clinic.consultationFeeVideo && (
                  <p className="text-xs font-semibold text-[#B9E4D8] pt-1">
                    Video Consultation Fee: {config.clinic.consultationFeeVideo}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link
                  to="/book-appointment?type=online_video"
                  className="inline-flex items-center gap-2 rounded-full bg-[#B9E4D8] px-7 py-3.5 text-sm font-bold text-[#123C3A] hover:bg-white transition-colors"
                >
                  <span>Book Video Consultation</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/video-consultation"
                  className="inline-flex items-center gap-2 rounded-full border border-white/25 px-6 py-3.5 text-sm font-semibold text-white hover:bg-white/10 transition-colors"
                >
                  <span>Join Existing Video Room</span>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6 lg:order-2 order-1">
              <div className="overflow-hidden rounded-[28px] bg-white/10 p-3 border border-white/15">
                <div className="aspect-[16/11] overflow-hidden rounded-[20px]">
                  <img
                    src="/images/generated/consultation-video.jpg"
                    alt="Home desk setup prepared for online video medical consultation"
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
