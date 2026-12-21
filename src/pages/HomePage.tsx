import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  CalendarCheck,
  Clock,
  Download,
  Heart,
  HeartHandshake,
  MapPin,
  Phone,
  ShieldCheck,
  Smartphone,
  Stethoscope,
  UserRound,
  Video,
} from 'lucide-react';
import { BrandMonogram } from '../components/BrandMonogram';
import { DoctorPortrait } from '../components/DoctorPortrait';
import { SEOHead } from '../components/SEOHead';
import {
  APK_FILENAME,
  APP_VERSION,
  HAS_LIVE_PLAY_STORE,
  PRIMARY_ANDROID_DOWNLOAD_URL,
} from '../config/appDownload';
import { useSiteConfig } from '../context/SiteConfigContext';
import { api } from '../services/api';
import { HealthArticle } from '../types';

const WHY_CHOOSE_CARDS = [
  {
    title: 'Patient First',
    description: 'Your health, questions, and comfort are always our top priority.',
    icon: UserRound,
    badgeBg: 'bg-[#E5F4EF]',
    iconColor: 'text-[#1C7770]',
  },
  {
    title: 'Clear Guidance',
    description: 'Thoughtful explanations of symptoms, labs, and treatment options.',
    icon: ShieldCheck,
    badgeBg: 'bg-[#123C3A]',
    iconColor: 'text-[#B9E4D8]',
  },
  {
    title: 'Timely Support',
    description: 'Real-time slot scheduling for clinic visits and follow-ups.',
    icon: Clock,
    badgeBg: 'bg-[#1C7770]',
    iconColor: 'text-white',
  },
  {
    title: 'Holistic Care',
    description: 'In-person and online consultations tailored to long-term wellness.',
    icon: Heart,
    badgeBg: 'bg-[#E5F4EF]',
    iconColor: 'text-[#1C7770]',
  },
];

const HOW_IT_WORKS = [
  {
    step: '01',
    title: 'Choose consultation type',
    text: 'Select either an in-person clinic visit or an online video consultation.',
  },
  {
    step: '02',
    title: 'Select date and time',
    text: 'Pick from live available dates and open appointment slots.',
  },
  {
    step: '03',
    title: 'Enter patient details',
    text: 'Share basic contact information and your primary reason for consultation.',
  },
  {
    step: '04',
    title: 'Confirm appointment',
    text: 'Receive your unique booking reference and preparation details immediately.',
  },
];

export const HomePage: React.FC = () => {
  const { config } = useSiteConfig();
  const [articles, setArticles] = useState<HealthArticle[]>([]);
  const [activeServiceIdx, setActiveServiceIdx] = useState(0);

  useEffect(() => {
    api
      .getArticles()
      .then((res) => setArticles(res.articles.slice(0, 3)))
      .catch(() => { });
  }, []);

  const services = config.services.slice(0, 8);
  const activeService = services[activeServiceIdx] || services[0];

  return (
    <>
      <SEOHead
        title={`Plus Sixty — ${config.doctor.name} | ${config.doctor.qualifications} — Visakhapatnam`}
        description={`Consult ${config.doctor.name}, ${config.doctor.qualifications} at Kaveraa Nilayam, MVP Colony, Visakhapatnam. Senior citizens deserve personal attention. Book clinic visits or video consultations.`}
      />

      {/* B. HERO SECTION */}
        <section className="relative overflow-hidden bg-gradient-to-b from-[#F5FAF8] via-[#F9FCFB] to-white border-b border-[#123C3A]/8">
          {/* Subtle Dot Grid Pattern */}
          <div
            className="pointer-events-none absolute inset-y-0 right-1/3 w-64 opacity-25"
            style={{
              backgroundImage: 'radial-gradient(#1C7770 1px, transparent 1px)',
              backgroundSize: '18px 18px',
            }}
            aria-hidden="true"
          />

              <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
                <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-12">
                  {/* Left Content */}
                  <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.45 }}
                    className="lg:col-span-6 space-y-6"
                  >
                      <div className="inline-flex items-center gap-2 rounded-full bg-[#E3F3EE] px-4 py-1.5 text-[11px] font-bold tracking-[0.14em] uppercase text-[#1C7770]">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#1C7770]" />
                        PLUS SIXTY • GENERAL MEDICINE
                      </div>

                        <h1 className="font-heading text-4xl sm:text-5xl lg:text-[56px] font-extrabold leading-[1.08] tracking-tight text-[#12262D]">
                          Senior Citizens Deserve{' '}
                          <span className="text-[#1C7770]">Personal</span> Attention.
                        </h1>

                          <p className="text-base sm:text-lg leading-relaxed text-[#5C6F6C] max-w-xl">
                            Assists senior citizens with chronic metabolic conditions through thoughtful, patient-focused care in Visakhapatnam and online.
                          </p>

                              {/* Signature Horizontal Doctor Identity Card */}
                              <div className="rounded-2xl border border-[#123C3A]/10 bg-white p-4 sm:p-5 max-w-lg shadow-[0_12px_32px_-12px_rgba(18,60,58,0.1)] flex items-center gap-4">
                                <div className="h-12 w-12 sm:h-14 sm:w-14 rounded-full bg-[#E8F5F1] flex items-center justify-center shrink-0">
                                  <Stethoscope className="h-6 w-6 text-[#1C7770]" />
                                </div>
                                <div className="min-w-0">
                                  <p className="font-heading text-base sm:text-lg font-bold text-[#123C3A]">
                                    {config.doctor.name}
                                  </p>
                                  <p className="text-xs sm:text-sm font-semibold text-[#1C7770]">
                                    {config.doctor.qualifications}
                                  </p>
                                  <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#71817E]">
                                    <span className="inline-flex items-center gap-1">
                                      <MapPin className="h-3.5 w-3.5 text-[#1C7770]" />
                                      {config.doctor.location}
                                    </span>
                                    <span className="text-[#123C3A]/20">|</span>
                                    <span className="inline-flex items-center gap-1">
                                      <Phone className="h-3.5 w-3.5 text-[#1C7770]" />
                                      {config.doctor.phone}
                                    </span>
                                    {config.doctor.yearsExperience && (
                                      <>
                                        <span className="text-[#123C3A]/20">|</span>
                                        <span>{config.doctor.yearsExperience}</span>
                                      </>
                                    )}
                                  </div>
                                </div>
                              </div>

                              {/* Dual CTA Buttons */}
                              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 pt-1">
                                <Link
                                  to="/book-appointment"
                                  className="inline-flex items-center justify-center gap-2.5 rounded-full bg-[#123C3A] px-7 py-4 text-sm font-semibold text-white shadow-[0_10px_24px_-8px_rgba(18,60,58,0.5)] hover:bg-[#1C7770] transition-all"
                                >
                                  <CalendarCheck className="h-4 w-4 text-[#B9E4D8]" />
                                  <span>Book an Appointment</span>
                                </Link>
                                <Link
                                  to="/video-consultation"
                                  className="inline-flex items-center justify-center gap-2.5 rounded-full border border-[#123C3A]/20 bg-white px-7 py-4 text-sm font-semibold text-[#123C3A] hover:border-[#1C7770] hover:bg-[#F2FAF7] transition-all"
                                >
                                  <Video className="h-4 w-4 text-[#1C7770]" />
                                  <span>Explore Online Consultation</span>
                                </Link>
                              </div>

                              <p className="text-xs sm:text-sm text-[#71817E] flex items-center gap-2 pt-1">
                                <ShieldCheck className="h-4 w-4 text-[#1C7770] shrink-0" />
                                <span>Focused on thoughtful, patient-centered medical care.</span>
                              </p>
                            </motion.div>

                            {/* Right Doctor Portrait Card */}
                            <motion.div
                              initial={{ opacity: 0, scale: 0.98 }}
                              animate={{ opacity: 1, scale: 1 }}
                              transition={{ duration: 0.5, delay: 0.08 }}
                              className="lg:col-span-6"
                            >
                              <DoctorPortrait variant="hero" className="mx-auto max-w-xl lg:max-w-[540px] lg:ml-auto" />
                            </motion.div>
                          </div>
                        </div>
                      </section>

                        {/* F. WHY CHOOSE US STRIP (Matching Clean 5-Column Asymmetric Showcase) */}
                        <section className="bg-white py-14 sm:py-16 border-b border-[#123C3A]/8">
                          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                                        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-center">
                                          <div className="lg:col-span-4 space-y-3">
                                            <div className="flex items-center gap-2.5 text-[11px] font-bold uppercase tracking-[0.16em] text-[#1C7770]">
                                              <span className="h-[1.5px] w-5 bg-[#1C7770]" />
                                              <span>WHY CHOOSE US</span>
                                            </div>
                                            <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-[#12262D] leading-tight">
                                              Compassionate Care.{' '}
                                              <span className="block">
                                                Trusted <span className="text-[#1C7770]">Expertise.</span>
                                              </span>
                                            </h2>
                                            <p className="text-sm text-[#71817E] leading-relaxed">
                                              Combining thoughtful clinical judgment, clear communication, and accessible clinic and video appointments.
                                            </p>
                                          </div>

                                          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                                            {WHY_CHOOSE_CARDS.map((card) => {
                                              const Icon = card.icon;
                                              return (
                                                <div
                                                  key={card.title}
                                                  className="rounded-2xl bg-[#FAFDFC] border border-[#123C3A]/8 p-5 text-center space-y-3 shadow-[0_8px_24px_-14px_rgba(18,60,58,0.12)] hover:border-[#1C7770]/30 transition-colors"
                                                >
                                                  <div
                                                    className={`mx-auto h-11 w-11 rounded-full ${card.badgeBg} flex items-center justify-center`}
                                                  >
                                                    <Icon className={`h-5 w-5 ${card.iconColor}`} />
                                                  </div>
                                                  <h3 className="font-heading text-sm font-bold text-[#123C3A]">{card.title}</h3>
                                                  <p className="text-xs text-[#71817E] leading-relaxed">{card.description}</p>
                                                </div>
                                        );
              })}
                                      </div>
                                    </div>
                                  </div>
                                </section>

                                {/* C. DOCTOR INTRODUCTION */}
                                <section className="bg-[#F8FAF9] py-16 sm:py-24">
                                  <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                                    <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-16">
                                      <div className="lg:col-span-5">
                                        <DoctorPortrait variant="intro" className="max-w-md mx-auto lg:mx-0" />
                                      </div>

                                      <div className="lg:col-span-7 space-y-6">
                                          <div className="flex items-center gap-2.5 text-xs font-bold uppercase tracking-[0.16em] text-[#1C7770]">
                                            <span className="h-[1.5px] w-5 bg-[#1C7770]" />
                                            <span>Meet Your Physician</span>
                                          </div>
                                          <h2 className="font-heading text-3xl sm:text-4xl font-extrabold text-[#123C3A] leading-tight">
                                            {config.doctor.name}
                                            <span className="block text-xl sm:text-2xl font-semibold text-[#1C7770] mt-2">
                                              {config.doctor.qualifications}
                                            </span>
                                          </h2>

                                          <p className="text-base sm:text-lg leading-relaxed text-[#172B2A]/85">
                                            {config.doctor.detailedBio}
                                          </p>

                                          <blockquote className="border-l-2 border-[#1C7770] pl-5 py-1 text-base italic text-[#71817E]">
                                            “{config.doctor.communicationPhilosophy}”
                                          </blockquote>

                                          <div className="pt-2">
                                            <Link
                                              to="/about"
                                              className="inline-flex items-center gap-2 rounded-full bg-white border border-[#123C3A]/15 px-6 py-3.5 text-sm font-semibold text-[#123C3A] hover:bg-[#E5F4EF] transition-colors shadow-xs"
                                            >
                                              <span>Read More About Doctor</span>
                                              <ArrowRight className="h-4 w-4 text-[#1C7770]" />
                                            </Link>
                                          </div>
                                      </div>
                                    </div>
                                  </div>
                                </section>

                                  {/* D. MEDICAL SERVICES (Interactive Editorial Showcase) */}
                                  <section className="bg-white py-16 sm:py-24 border-y border-[#123C3A]/8">
                                    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                                      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
                                        <div className="max-w-2xl space-y-3">
                                          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#1C7770]">
                                            General Medicine Consultation Areas
                                          </p>
                                            <h2 className="font-heading text-3xl sm:text-4xl font-extrabold text-[#123C3A]">
                                              Comprehensive Care Across{' '}
                                              <span className="text-[#1C7770]">Everyday & Chronic</span> Health
                                            </h2>
                                        </div>
                                        <Link
                                          to="/specialities"
                                          className="inline-flex items-center gap-2 text-sm font-semibold text-[#1C7770] hover:text-[#123C3A] transition-colors shrink-0"
                                        >
                                          <span>View All Specialities</span>
                                          <ArrowRight className="h-4 w-4" />
                                        </Link>
                                      </div>

                                      {services.length > 0 && activeService && (
                                        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
                                            <div className="lg:col-span-6 divide-y divide-[#123C3A]/8 rounded-3xl bg-[#F8FAF9] p-2 sm:p-4 hairline-border">
                                              {services.map((service, idx) => {
                                                const isActive = idx === activeServiceIdx;
                                                return (
                                                  <button
                                                    key={service.slug}
                                                    type="button"
                                                    onClick={() => setActiveServiceIdx(idx)}
                                                    className={`w-full text-left px-4 py-4 rounded-2xl transition-all flex items-center justify-between gap-4 ${isActive
                                                          ? 'bg-[#123C3A] text-white shadow-sm'
                                                          : 'hover:bg-white text-[#172B2A]'
                                                      }`}
                                                  >
                                                    <div>
                                                      <span
                                                        className={`font-heading text-base font-bold block ${isActive ? 'text-white' : 'text-[#123C3A]'
                                                          }`}
                                                      >
                                                        {service.title}
                                                      </span>
                                                      <span
                                                        className={`text-xs sm:text-sm line-clamp-1 mt-0.5 block ${isActive ? 'text-[#B9E4D8]' : 'text-[#71817E]'
                                                          }`}
                                                      >
                                                        {service.shortDescription}
                                                      </span>
                                                    </div>
                                                    <ArrowRight
                                                      className={`h-4 w-4 shrink-0 transition-transform ${isActive ? 'text-[#B9E4D8] translate-x-0.5' : 'text-[#71817E]'
                                                        }`}
                                                    />
                                                  </button>
                                                );
                                              })}
                                            </div>

                                            <div className="lg:col-span-6 lg:sticky lg:top-24 rounded-3xl bg-white overflow-hidden shadow-editorial hairline-border">
                                              <div className="aspect-[4/3] w-full overflow-hidden bg-[#EDF4F2]">
                                                <img
                                                  src={activeService.imageUrl}
                                                  alt={activeService.title}
                                                  className="h-full w-full object-cover"
                                                  loading="lazy"
                                                />
                                              </div>
                                              <div className="p-6 sm:p-8 space-y-4">
                                                <span className="inline-block text-xs font-bold uppercase tracking-wider text-[#1C7770]">
                                                  General Medicine Focus
                                                </span>
                                                <h3 className="font-heading text-2xl font-bold text-[#123C3A]">
                                                  {activeService.title}
                                                </h3>
                                                <p className="text-sm sm:text-base leading-relaxed text-[#71817E]">
                                                  {activeService.overview}
                                                </p>
                                                <div className="pt-2 flex flex-wrap items-center gap-4">
                                                  <Link
                                                    to={`/specialities/${activeService.slug}`}
                                                    className="inline-flex items-center gap-2 rounded-full bg-[#123C3A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1C7770] transition-colors"
                                                  >
                                                    <span>Explore Details</span>
                                                    <ArrowRight className="h-4 w-4 text-[#B9E4D8]" />
                                                  </Link>
                                                  <Link
                                                    to="/book-appointment"
                                                    className="text-sm font-semibold text-[#1C7770] hover:text-[#123C3A]"
                                                  >
                                                    Book Consultation →
                                                  </Link>
                                                </div>
                                              </div>
                                            </div>
                                          </div>
          )}
                                        </div>
      </section>

                                    {/* E. CONSULTATION OPTIONS */}
                                    <section className="bg-[#F8FAF9] py-16 sm:py-24">
                                      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
                                        <div className="max-w-2xl space-y-3">
                                          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#1C7770]">
                                            Flexible Access to Care
                                          </p>
                                            <h2 className="font-heading text-3xl sm:text-4xl font-extrabold text-[#123C3A]">
                                              Two Ways to <span className="text-[#1C7770]">Consult</span> with Dr. Sudheer
                                            </h2>
                                        </div>

                                        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
                                            <div className="group rounded-3xl overflow-hidden bg-white hairline-border shadow-soft flex flex-col">
                                              <div className="aspect-[16/10] overflow-hidden bg-[#E9F2EF]">
                                                <img
                                                  src="/images/generated/consultation-inperson.jpg"
                                                  alt="Modern private medical clinic consultation room"
                                                  className="h-full w-full object-cover group-hover:scale-[1.02] transition-transform duration-500"
                                                  loading="lazy"
                                                />
                                              </div>
                                              <div className="p-7 sm:p-9 flex-1 flex flex-col justify-between space-y-6">
                                                <div className="space-y-3">
                                                    <div className="inline-flex items-center gap-2 rounded-full bg-[#E8F5F1] px-3.5 py-1 text-xs font-semibold text-[#123C3A]">
                                                      <MapPin className="h-3.5 w-3.5 text-[#1C7770]" />
                                                      Visakhapatnam Clinic Visit
                                                    </div>
                                                    <h3 className="font-heading text-2xl font-bold text-[#123C3A]">
                                                      In-Person Consultation
                                                    </h3>
                                                    <p className="text-sm sm:text-base text-[#71817E] leading-relaxed">
                                                      Visit the clinic for a physical consultation, direct clinical examination, and face-to-face medical guidance.
                                                    </p>
                                                  </div>
                                                  <div>
                                                    <Link
                                                      to="/book-appointment?type=in_person"
                                                      className="inline-flex items-center gap-2 rounded-full bg-[#123C3A] px-6 py-3.5 text-sm font-semibold text-white hover:bg-[#1C7770] transition-colors"
                                                    >
                                                      <span>Book Clinic Appointment</span>
                                                      <ArrowRight className="h-4 w-4 text-[#B9E4D8]" />
                                                    </Link>
                                                  </div>
                                                </div>
                                              </div>

                                              <div className="group rounded-3xl overflow-hidden bg-[#123C3A] text-white flex flex-col shadow-editorial">
                                                <div className="aspect-[16/10] overflow-hidden bg-[#184B48]">
                                                  <img
                                                    src="/images/generated/consultation-video.jpg"
                                                    alt="Calm home workspace ready for online video medical consultation"
                                                    className="h-full w-full object-cover group-hover:scale-[1.02] transition-transform duration-500"
                                                    loading="lazy"
                                                  />
                                                </div>
                                                <div className="p-7 sm:p-9 flex-1 flex flex-col justify-between space-y-6">
                                                  <div className="space-y-3">
                                                    <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1 text-xs font-semibold text-[#B9E4D8] border border-white/15">
                                                      <Video className="h-3.5 w-3.5" />
                                                      Private Built-In Video Room
                                                    </div>
                                                    <h3 className="font-heading text-2xl font-bold text-white">
                                                      Video Consultation
                                                    </h3>
                                                    <p className="text-sm sm:text-base text-white/80 leading-relaxed">
                                                      Consult remotely through a secure online video appointment directly on this website for report reviews and follow-ups.
                                                    </p>
                                                  </div>
                                                  <div>
                                                    <Link
                                                      to="/book-appointment?type=online_video"
                                                      className="inline-flex items-center gap-2 rounded-full bg-[#B9E4D8] px-6 py-3.5 text-sm font-semibold text-[#123C3A] hover:bg-white transition-colors"
                                                    >
                                                      <span>Book Video Consultation</span>
                                                      <ArrowRight className="h-4 w-4" />
                                                    </Link>
                                                  </div>
                                                </div>
                                              </div>
                                            </div>
                                          </div>
                                        </section>

                                        {/* G. HOW IT WORKS */}
                                          <section className="bg-white py-16 sm:py-24 border-t border-[#123C3A]/8">
                                            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                                              <div className="text-center max-w-2xl mx-auto space-y-3 mb-14">
                                                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#1C7770]">
                                                  Simple Process
                                                </p>
                                                  <h2 className="font-heading text-3xl sm:text-4xl font-extrabold text-[#123C3A]">
                                                    How Appointment Booking Works
                                                  </h2>
                                              </div>

                                              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                                                {HOW_IT_WORKS.map((item) => (
                                                  <div
                                                    key={item.step}
                                                    className="rounded-3xl bg-[#F8FAF9] p-6 sm:p-7 hairline-border flex flex-col justify-between space-y-6"
                                                  >
                                                    <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#123C3A] font-heading text-sm font-bold text-[#B9E4D8]">
                                                      {item.step}
                                                    </span>
                                                    <div className="space-y-2">
                                                      <h3 className="font-heading text-lg font-bold text-[#123C3A]">{item.title}</h3>
                                                      <p className="text-sm text-[#71817E] leading-relaxed">{item.text}</p>
                                                    </div>
                                                  </div>
                                                ))}
                                              </div>
                                            </div>
                                          </section>

                                          {/* H. HEALTH AWARENESS */}
                                          {articles.length > 0 && (
                                            <section className="bg-[#F8FAF9] py-16 sm:py-24 border-t border-[#123C3A]/8">
                                              <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                                                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
                                                  <div className="space-y-2">
                                                    <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#1C7770]">
                                                      Patient Education
                                                    </p>
                                                      <h2 className="font-heading text-3xl sm:text-4xl font-extrabold text-[#123C3A]">
                                                        Health Awareness & Guides
                                                      </h2>
                                                  </div>
                                                  <Link
                                                    to="/health-resources"
                                                    className="inline-flex items-center gap-2 text-sm font-semibold text-[#1C7770] hover:text-[#123C3A]"
                                                  >
                                                    <span>Browse All Resources</span>
                                                    <ArrowRight className="h-4 w-4" />
                                                  </Link>
                                                </div>

                                                <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
                                                  {articles.map((article) => (
                                                    <Link
                                                      key={article.slug}
                                                      to={`/health-resources/${article.slug}`}
                                                      className="group rounded-3xl overflow-hidden bg-white shadow-soft hairline-border flex flex-col"
                                                    >
                                                      <div className="aspect-[16/10] overflow-hidden bg-[#EDF4F2]">
                                                        <img
                                                          src={article.imageUrl}
                                                          alt={article.title}
                                                          className="h-full w-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                                                          loading="lazy"
                                                        />
                                                      </div>
                                                      <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                                                        <div className="space-y-2.5">
                                                          <div className="flex items-center justify-between text-xs">
                                                            <span className="font-semibold text-[#1C7770]">{article.category}</span>
                                                            <span className="text-[#71817E] inline-flex items-center gap-1">
                                                              <Clock className="h-3 w-3" />
                                                              {article.readTime}
                                                            </span>
                                                          </div>
                                                          <h3 className="font-heading text-lg font-bold text-[#123C3A] group-hover:text-[#1C7770] transition-colors">
                                                            {article.title}
                                                          </h3>
                                                          <p className="text-sm text-[#71817E] line-clamp-2 leading-relaxed">
                                                            {article.summary}
                                                          </p>
                                                        </div>
                                                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#123C3A]">
                                                          Read Article <ArrowRight className="h-3.5 w-3.5 text-[#1C7770]" />
                                                        </span>
                                                      </div>
                                                    </Link>
                                                  ))}
                                                </div>
                                              </div>
                                            </section>
                                          )}

                                          {/* ANDROID APP DOWNLOAD SECTION */}
                                          <section className="mx-auto max-w-7xl px-4 pt-14 sm:px-6 lg:px-8">
                                            <div className="rounded-[28px] bg-[#F2F8F6] border border-[#123C3A]/12 p-7 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
                                              <div className="flex items-start gap-4 sm:gap-5 max-w-2xl">
                                                <BrandMonogram variant="dark" size="lg" />
                                                <div className="space-y-2">
                                                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#1C7770] inline-flex items-center gap-1.5">
                                                    <Smartphone className="h-3.5 w-3.5" />
                                                    Plus Sixty Mobile App (Android)
                                                  </p>
                                                  <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#123C3A]">
                                                    Book visits & join video calls from your phone.
                                                  </h2>
                                                  <p className="text-sm text-[#71817E] leading-relaxed">
                                                    {HAS_LIVE_PLAY_STORE
                                                      ? 'Install the official Plus Sixty Android app from Google Play for instant slot booking, reminders, and in-app video consultations.'
                                                      : `Download the official signed Plus Sixty Android APK (v${APP_VERSION}) directly while Google Play Store review is in progress.`}
                                                  </p>
                                                </div>
                                              </div>

                                              <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end gap-2.5 shrink-0">
                                                {HAS_LIVE_PLAY_STORE ? (
                                                  <a
                                                    href={PRIMARY_ANDROID_DOWNLOAD_URL}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="inline-flex items-center justify-center gap-2.5 rounded-full bg-[#123C3A] px-7 py-4 text-sm font-bold text-white hover:bg-[#1C7770] transition-colors shadow-sm"
                                                  >
                                                    <Download className="h-4 w-4 text-[#B9E4D8]" />
                                                    <span>Get on Google Play</span>
                                                  </a>
                                                ) : (
                                                  <a
                                                    href={PRIMARY_ANDROID_DOWNLOAD_URL}
                                                    download={APK_FILENAME}
                                                    className="inline-flex items-center justify-center gap-2.5 rounded-full bg-[#123C3A] px-7 py-4 text-sm font-bold text-white hover:bg-[#1C7770] transition-colors shadow-sm"
                                                  >
                                                    <Download className="h-4 w-4 text-[#B9E4D8]" />
                                                    <span>Download Android App (APK)</span>
                                                  </a>
                                                )}
                                                <span className="text-[11px] text-[#71817E] text-center lg:text-right">
                                                  {HAS_LIVE_PLAY_STORE
                                                    ? `Official Release • v${APP_VERSION}`
                                                    : `Signed Release APK • v${APP_VERSION} • Android 8.0+`}
                                                </span>
                                              </div>
                                            </div>
                                          </section>

                                          {/* I. FINAL CTA */}
                                          <section className="mx-auto max-w-7xl px-4 pt-14 sm:px-6 lg:px-8">
                                            <div className="relative overflow-hidden rounded-[32px] bg-[#123C3A] px-6 py-14 sm:px-12 sm:py-16 text-center text-white shadow-editorial">
                                              <div
                                                className="pointer-events-none absolute -top-24 -left-24 h-64 w-64 rounded-full bg-[#1C7770]/45 blur-3xl"
                                                aria-hidden="true"
                                              />
                                              <div
                                                className="pointer-events-none absolute -bottom-24 -right-24 h-64 w-64 rounded-full bg-[#B9E4D8]/20 blur-3xl"
                                                aria-hidden="true"
                                              />
                                              <div className="relative mx-auto max-w-2xl space-y-6">
                                                <HeartHandshake className="h-9 w-9 text-[#B9E4D8] mx-auto" />
                                                <h2 className="font-heading text-3xl sm:text-4xl font-bold text-white leading-tight">
                                                  Taking care of your health starts with the right consultation.
                                                </h2>
                                                <p className="text-sm sm:text-base text-white/80">
                                                  Schedule an in-person clinic appointment in MVP Colony, Visakhapatnam or book a private online video consultation with Dr. Kanugula Sudheer.
                                                </p>
                                                <div className="pt-2">
                                                  <Link
                                                    to="/book-appointment"
                                                    className="inline-flex items-center gap-2.5 rounded-full bg-[#B9E4D8] px-8 py-4 text-sm font-bold text-[#123C3A] hover:bg-white transition-colors"
                                                  >
                                                    <CalendarCheck className="h-4 w-4" />
                                                    <span>Schedule an Appointment</span>
                                                  </Link>
                                                </div>
                                              </div>
                                            </div>
                                          </section>
                                        </>
                                        );
};
