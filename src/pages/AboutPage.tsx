import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, CalendarCheck, Compass, GraduationCap, MessageSquareHeart, ShieldCheck, Video } from 'lucide-react';
import { DoctorPortrait } from '../components/DoctorPortrait';
import { SEOHead } from '../components/SEOHead';
import { useSiteConfig } from '../context/SiteConfigContext';

export const AboutPage: React.FC = () => {
  const { config } = useSiteConfig();

  return (
    <>
      <SEOHead
        title={`About ${config.doctor.name} | ${config.doctor.qualifications}`}
        description={`Learn about ${config.doctor.name}, ${config.doctor.qualifications}, practicing General Medicine in ${config.doctor.location}.`}
      />

      {/* 1. Editorial Hero Section */}
      <section className="bg-[#F8FAF9] border-b border-[#123C3A]/10 py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 items-center">
            <div className="lg:col-span-5 space-y-5">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#1C7770]">
                Physician Profile
              </p>
              <h1 className="font-heading text-4xl sm:text-5xl font-extrabold text-[#123C3A] leading-[1.1]">
                {config.doctor.name}
              </h1>
              <p className="text-lg font-semibold text-[#1C7770]">
                {config.doctor.qualifications}
              </p>
              <p className="text-base leading-relaxed text-[#71817E]">
                {config.doctor.shortBio}
              </p>
              <div className="pt-2 flex flex-wrap gap-3">
                <Link
                  to="/book-appointment"
                  className="inline-flex items-center gap-2 rounded-full bg-[#123C3A] px-6 py-3.5 text-sm font-semibold text-white hover:bg-[#1C7770] transition-colors"
                >
                  <CalendarCheck className="h-4 w-4 text-[#B9E4D8]" />
                  <span>Book Consultation</span>
                </Link>
                <Link
                  to="/consultations"
                  className="inline-flex items-center gap-2 rounded-full border border-[#123C3A]/20 bg-white px-6 py-3.5 text-sm font-semibold text-[#123C3A] hover:bg-[#EDF5F3] transition-colors"
                >
                  <span>Consultation Options</span>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7">
              <DoctorPortrait variant="about" />
            </div>
          </div>
        </div>
      </section>

      {/* 2. Magazine Introduction & Qualifications */}
      <section className="bg-white py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="lg:col-span-4 space-y-6">
              <div className="rounded-3xl bg-[#F8FAF9] p-7 hairline-border space-y-5">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-[#123C3A] text-[#B9E4D8] flex items-center justify-center">
                    <GraduationCap className="h-5 w-5" />
                  </div>
                  <h2 className="font-heading text-lg font-bold text-[#123C3A]">
                    Medical Qualifications
                  </h2>
                </div>
                <dl className="space-y-4 text-sm">
                  <div className="border-b border-[#123C3A]/10 pb-3">
                    <dt className="text-xs uppercase tracking-wider text-[#71817E]">Degrees</dt>
                    <dd className="font-semibold text-[#123C3A] mt-1">{config.doctor.qualifications}</dd>
                  </div>
                  <div className="border-b border-[#123C3A]/10 pb-3">
                    <dt className="text-xs uppercase tracking-wider text-[#71817E]">Specialization</dt>
                    <dd className="font-semibold text-[#123C3A] mt-1">{config.doctor.specialization}</dd>
                  </div>
                  <div className="border-b border-[#123C3A]/10 pb-3">
                    <dt className="text-xs uppercase tracking-wider text-[#71817E]">Location</dt>
                    <dd className="font-semibold text-[#123C3A] mt-1">{config.doctor.location}</dd>
                  </div>
                  {config.doctor.yearsExperience && (
                    <div className="border-b border-[#123C3A]/10 pb-3">
                      <dt className="text-xs uppercase tracking-wider text-[#71817E]">Experience</dt>
                      <dd className="font-semibold text-[#123C3A] mt-1">{config.doctor.yearsExperience}</dd>
                    </div>
                  )}
                  {config.doctor.hospitalAffiliations && (
                    <div className="border-b border-[#123C3A]/10 pb-3">
                      <dt className="text-xs uppercase tracking-wider text-[#71817E]">Affiliations</dt>
                      <dd className="font-semibold text-[#123C3A] mt-1">{config.doctor.hospitalAffiliations}</dd>
                    </div>
                  )}
                  {config.doctor.registrationNumber && (
                    <div>
                      <dt className="text-xs uppercase tracking-wider text-[#71817E]">Medical Registration</dt>
                      <dd className="font-semibold text-[#123C3A] mt-1">{config.doctor.registrationNumber}</dd>
                    </div>
                  )}
                </dl>
              </div>
            </div>

            {/* 3. General Medicine Overview & Approach */}
            <div className="lg:col-span-8 space-y-10">
              <div className="space-y-4">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#1C7770]">
                  About General Medicine
                </p>
                <h2 className="font-heading text-3xl font-bold text-[#123C3A]">
                  Seeing the Whole Patient, Not Just One Lab Value
                </h2>
                <p className="text-base sm:text-lg leading-relaxed text-[#172B2A]/85">
                  {config.doctor.detailedBio}
                </p>
                <p className="text-base leading-relaxed text-[#71817E]">
                  Internal / General Medicine focuses on diagnosing and managing complex or overlapping adult medical conditions—from sudden fevers and seasonal infections to long-term care for diabetes, hypertension, thyroid disorders, digestive issues, and preventive risk screening. Rather than treating symptoms in isolation, a General Medicine evaluation connects medical history, clinical findings, and daily habits into one coherent plan.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div className="rounded-3xl bg-[#F8FAF9] p-7 hairline-border space-y-3">
                  <Compass className="h-6 w-6 text-[#1C7770]" />
                  <h3 className="font-heading text-xl font-bold text-[#123C3A]">Medical Approach</h3>
                  <p className="text-sm leading-relaxed text-[#71817E]">
                    Structured clinical history, rational and targeted diagnostic testing, and practical treatment decisions aligned with established medical standards.
                  </p>
                </div>

                <div className="rounded-3xl bg-[#F8FAF9] p-7 hairline-border space-y-3">
                  <MessageSquareHeart className="h-6 w-6 text-[#1C7770]" />
                  <h3 className="font-heading text-xl font-bold text-[#123C3A]">
                    Communication Philosophy
                  </h3>
                  <p className="text-sm leading-relaxed text-[#71817E]">
                    {config.doctor.communicationPhilosophy}
                  </p>
                </div>
              </div>

              {/* 4. Consultation Options Summary */}
              <div className="rounded-3xl bg-[#123C3A] p-8 sm:p-10 text-white space-y-6">
                <div className="flex items-center gap-3 text-[#B9E4D8] text-xs font-bold uppercase tracking-wider">
                  <BookOpen className="h-4 w-4" />
                  <span>Consultation Availability</span>
                </div>
                <h3 className="font-heading text-2xl sm:text-3xl font-bold text-white">
                  Clinic Visits & Secure Online Video Care
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm text-white/80">
                  <div className="space-y-1.5">
                    <p className="font-semibold text-white flex items-center gap-2">
                      <ShieldCheck className="h-4 w-4 text-[#B9E4D8]" />
                      In-Person Clinic Consultation
                    </p>
                    <p>{config.consultations.inPersonOverview}</p>
                  </div>
                  <div className="space-y-1.5">
                    <p className="font-semibold text-white flex items-center gap-2">
                      <Video className="h-4 w-4 text-[#B9E4D8]" />
                      Online Video Consultation
                    </p>
                    <p>{config.consultations.onlineOverview}</p>
                  </div>
                </div>
                <div className="pt-2">
                  <Link
                    to="/book-appointment"
                    className="inline-flex items-center gap-2 rounded-full bg-[#B9E4D8] px-7 py-3.5 text-sm font-bold text-[#123C3A] hover:bg-white transition-colors"
                  >
                    <span>Book an Appointment</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
