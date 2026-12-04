import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { AlertCircle, ArrowLeft, ArrowRight, CalendarCheck, CheckCircle2 } from 'lucide-react';
import { SEOHead } from '../components/SEOHead';
import { useSiteConfig } from '../context/SiteConfigContext';

export const SpecialitiesPage: React.FC = () => {
  const { slug } = useParams<{ slug?: string }>();
  const { config } = useSiteConfig();
  const services = config.services;

  if (slug) {
    const selected = services.find((s) => s.slug === slug);
    if (!selected) {
      return (
        <section className="mx-auto max-w-4xl px-4 py-20 text-center space-y-4">
          <h1 className="font-heading text-3xl font-bold text-[#123C3A]">Speciality Not Found</h1>
          <p className="text-[#71817E]">The requested consultation area could not be found.</p>
          <Link
            to="/specialities"
            className="inline-flex items-center gap-2 rounded-full bg-[#123C3A] px-6 py-3 text-sm font-semibold text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to All Specialities
          </Link>
        </section>
      );
    }

    return (
      <>
        <SEOHead
          title={`${selected.title} | ${config.doctor.name}`}
          description={selected.shortDescription}
        />

        <section className="bg-[#F8FAF9] border-b border-[#123C3A]/10 py-12 sm:py-16">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-6">
            <Link
              to="/specialities"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#1C7770] hover:text-[#123C3A]"
            >
              <ArrowLeft className="h-4 w-4" />
              All General Medicine Areas
            </Link>

            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 items-center">
              <div className="lg:col-span-6 space-y-4">
                <span className="inline-block text-xs font-bold uppercase tracking-[0.16em] text-[#1C7770]">
                  General Medicine Consultation Area
                </span>
                <h1 className="font-heading text-3xl sm:text-5xl font-extrabold text-[#123C3A] leading-tight">
                  {selected.title}
                </h1>
                <p className="text-base sm:text-lg text-[#71817E] leading-relaxed">
                  {selected.shortDescription}
                </p>
                <div className="pt-2">
                  <Link
                    to="/book-appointment"
                    className="inline-flex items-center gap-2 rounded-full bg-[#123C3A] px-7 py-3.5 text-sm font-semibold text-white hover:bg-[#1C7770] transition-colors"
                  >
                    <CalendarCheck className="h-4 w-4 text-[#B9E4D8]" />
                    <span>Book Appointment for {selected.title}</span>
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="overflow-hidden rounded-3xl bg-white p-2.5 shadow-editorial hairline-border">
                  <div className="aspect-[4/3] overflow-hidden rounded-2xl bg-[#EDF4F2]">
                    <img
                      src={selected.imageUrl}
                      alt={selected.title}
                      className="h-full w-full object-cover"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-white py-16 sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7 space-y-6">
              <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#123C3A]">
                Clinical Overview
              </h2>
              <p className="text-base sm:text-lg leading-relaxed text-[#172B2A]/85">
                {selected.overview}
              </p>

              <div className="rounded-2xl bg-[#F8FAF9] p-5 border border-[#123C3A]/10 flex items-start gap-3">
                <AlertCircle className="h-5 w-5 text-[#1C7770] shrink-0 mt-0.5" />
                <p className="text-xs sm:text-sm text-[#71817E] leading-relaxed">
                  Educational note: Each patient’s evaluation depends on age, medical history, physical exam findings, and diagnostic reports. Consult {config.doctor.name} for individualized medical advice.
                </p>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-3xl bg-[#F8FAF9] p-7 hairline-border space-y-5">
                <h3 className="font-heading text-xl font-bold text-[#123C3A]">
                  When to Seek Medical Advice
                </h3>
                <ul className="space-y-3.5">
                  {selected.whenToSeekAdvice.map((point) => (
                    <li key={point} className="flex items-start gap-3 text-sm text-[#172B2A]/85 leading-relaxed">
                      <CheckCircle2 className="h-4 w-4 text-[#1C7770] shrink-0 mt-1" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
                <div className="pt-3 border-t border-[#123C3A]/10">
                  <Link
                    to="/book-appointment"
                    className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#123C3A] px-6 py-3.5 text-sm font-semibold text-white hover:bg-[#1C7770] transition-colors"
                  >
                    <span>Schedule Consultation</span>
                    <ArrowRight className="h-4 w-4 text-[#B9E4D8]" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      </>
    );
  }

  return (
    <>
      <SEOHead
        title={`General Medicine Specialities | ${config.doctor.name}`}
        description="Explore General Medicine consultation areas including fever & infections, diabetes, hypertension, thyroid care, digestive health, respiratory illnesses, and preventive health checkups."
      />

      {/* Header */}
      <section className="bg-[#F8FAF9] border-b border-[#123C3A]/10 py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-4">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#1C7770]">
              General Medicine Services
            </p>
            <h1 className="font-heading text-4xl sm:text-5xl font-extrabold text-[#123C3A] leading-tight">
              Consultation Areas in General Medicine
            </h1>
            <p className="text-base sm:text-lg text-[#71817E] leading-relaxed">
              Dr. Kanugula Sudheer provides primary and internal adult medical consultations across acute illnesses, chronic metabolic conditions, and preventive health guidance.
            </p>
          </div>
        </div>
      </section>

      {/* Alternating Editorial Service Sections (Not uniform cards) */}
      <section className="bg-white py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 divide-y divide-[#123C3A]/10">
          {services.map((service, index) => {
            const reversed = index % 2 === 1;
            return (
              <article
                key={service.slug}
                className="py-12 sm:py-16 grid grid-cols-1 gap-10 lg:grid-cols-12 items-center"
              >
                <div className={`lg:col-span-5 ${reversed ? 'lg:order-2' : ''}`}>
                  <div className="overflow-hidden rounded-3xl bg-[#F8FAF9] p-2 shadow-soft hairline-border">
                    <div className="aspect-[4/3] overflow-hidden rounded-2xl bg-[#EDF4F2]">
                      <img
                        src={service.imageUrl}
                        alt={service.title}
                        className="h-full w-full object-cover"
                        loading="lazy"
                      />
                    </div>
                  </div>
                </div>

                <div className={`lg:col-span-7 space-y-5 ${reversed ? 'lg:order-1' : ''}`}>
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-bold uppercase tracking-widest text-[#1C7770]">
                      0{index + 1}
                    </span>
                    <span className="h-px w-8 bg-[#123C3A]/20" />
                    <span className="text-xs font-medium text-[#71817E]">General Medicine</span>
                  </div>

                  <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#123C3A]">
                    {service.title}
                  </h2>

                  <p className="text-base text-[#172B2A]/85 leading-relaxed">
                    {service.overview}
                  </p>

                  <div className="rounded-2xl bg-[#F8FAF9] p-5 hairline-border space-y-2.5">
                    <h3 className="font-heading text-xs font-bold uppercase tracking-wider text-[#123C3A]">
                      When to seek medical advice
                    </h3>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {service.whenToSeekAdvice.map((item) => (
                        <li key={item} className="flex items-start gap-2 text-xs sm:text-sm text-[#71817E]">
                          <CheckCircle2 className="h-4 w-4 text-[#1C7770] shrink-0 mt-0.5" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 pt-1">
                    <Link
                      to="/book-appointment"
                      className="inline-flex items-center gap-2 rounded-full bg-[#123C3A] px-6 py-3 text-sm font-semibold text-white hover:bg-[#1C7770] transition-colors"
                    >
                      <span>Book Consultation</span>
                      <ArrowRight className="h-4 w-4 text-[#B9E4D8]" />
                    </Link>
                    <Link
                      to={`/specialities/${service.slug}`}
                      className="text-sm font-semibold text-[#1C7770] hover:text-[#123C3A]"
                    >
                      Read Detail Guide →
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </>
  );
};
