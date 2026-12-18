import React, { useState } from 'react';
import { ShieldCheck, UserRound } from 'lucide-react';

interface DoctorPortraitProps {
  variant: 'hero' | 'intro' | 'about';
  className?: string;
}

/**
 * Displays the authentic official photograph `/images/doctor-profile.jpeg`
 * without distortion, AI modification, or replacement.
 */
export const DoctorPortrait: React.FC<DoctorPortraitProps> = ({ variant, className = '' }) => {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#EDF4F2] text-[#71817E] border border-[#123C3A]/10 rounded-[28px] p-10 ${className}`}
        role="img"
        aria-label="Dr. Kanugula Sudheer portrait placeholder"
      >
        <UserRound className="h-14 w-14 text-[#1C7770]/60 mb-3" />
        <p className="text-sm font-medium text-[#123C3A]">Dr. Kanugula Sudheer</p>
        <p className="text-xs text-[#71817E] mt-0.5">MD (General Medicine), FIAMS</p>
      </div>
    );
  }

  if (variant === 'hero') {
    return (
      <div className={`relative ${className}`}>
        {/* Decorative Mint Halo & Organic Wave Accents matching editorial composition */}
        <div
          className="pointer-events-none absolute -right-6 top-1/2 -translate-y-1/2 h-72 w-72 sm:h-80 sm:w-80 rounded-full bg-[#B9E4D8]/45 -z-10"
          aria-hidden="true"
        />
        <svg
          viewBox="0 0 260 120"
          fill="none"
          className="pointer-events-none absolute -right-10 -bottom-8 w-56 text-[#1C7770]/25 -z-10"
          aria-hidden="true"
        >
          <path d="M10 95C65 40 120 110 185 55C215 30 240 20 255 12" stroke="currentColor" strokeWidth="1.2" />
          <path d="M10 105C70 50 125 118 190 65C220 40 242 30 255 24" stroke="currentColor" strokeWidth="1" />
          <path d="M10 115C75 60 130 124 195 75C225 50 245 40 255 36" stroke="currentColor" strokeWidth="0.8" />
        </svg>

        {/* Crisp White Framed Portrait Card */}
        <div className="relative rounded-[30px] bg-white p-2.5 sm:p-3 shadow-[0_24px_60px_-18px_rgba(18,60,58,0.18)] border border-[#123C3A]/8">
          <div className="relative overflow-hidden rounded-[22px] aspect-[4/4.2] sm:aspect-[5/5.1] bg-[#EDF3F1]">
            <img
              src="/images/doctor-profile.jpeg"
              alt="Dr. Kanugula Sudheer, MD (General Medicine), FIAMS, seated at his consultation desk"
              onError={() => setFailed(true)}
              className="h-full w-full object-cover object-[58%_20%] transition-transform duration-700"
              loading="eager"
            />

            {/* Floating Top-Left Verification Pill */}
            <div className="absolute top-3.5 left-3.5 sm:top-4 sm:left-4 rounded-2xl bg-white/95 backdrop-blur-md px-3.5 py-2 shadow-md border border-[#123C3A]/8 flex items-center gap-2.5">
              <span className="h-7 w-7 rounded-full bg-[#E6F4F0] text-[#1C7770] flex items-center justify-center shrink-0">
                <ShieldCheck className="h-4 w-4" />
              </span>
              <div className="leading-tight">
                <span className="block text-[10px] font-medium text-[#71817E]">General Medicine</span>
                <span className="block font-heading text-xs font-bold text-[#123C3A]">
                  In-Person & Video Care
                </span>
              </div>
            </div>

            {/* Bottom Gradient Overlay */}
            <div
              className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#122D2C]/85 via-[#122D2C]/35 to-transparent"
              aria-hidden="true"
            />

            {/* Bottom Overlay Text */}
            <div className="absolute bottom-4 left-4 right-4 sm:bottom-5 sm:left-5 sm:right-5 flex items-end justify-between gap-3 text-white">
              <div>
                <p className="font-heading text-base sm:text-xl font-bold tracking-tight text-white">
                  Dr. Kanugula Sudheer
                </p>
                <p className="text-xs sm:text-sm text-[#B9E4D8] font-medium">
                  MD (General Medicine), FIAMS
                </p>
              </div>
              <span className="inline-flex items-center rounded-full bg-white/18 backdrop-blur-md px-3.5 py-1 text-xs font-semibold text-white border border-white/25">
                Visakhapatnam
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (variant === 'about') {
    return (
      <div className={`relative ${className}`}>
        <div className="relative overflow-hidden rounded-[28px] bg-white p-3 shadow-editorial hairline-border">
          <div className="overflow-hidden rounded-[20px] aspect-[3/2] bg-[#EDF3F1]">
            <img
              src="/images/doctor-profile.jpeg"
              alt="Dr. Kanugula Sudheer reviewing clinical notes at his medical desk"
              onError={() => setFailed(true)}
              className="h-full w-full object-cover object-[54%_28%]"
              loading="eager"
            />
          </div>
          <div className="mt-3 px-2 pb-1 flex flex-wrap items-center justify-between gap-2 text-xs text-[#71817E]">
            <span className="font-medium text-[#123C3A]">Official Physician Portrait</span>
            <span>General Medicine • Visakhapatnam, Andhra Pradesh</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden rounded-[24px] bg-white p-2.5 shadow-soft hairline-border ${className}`}>
      <div className="overflow-hidden rounded-[18px] aspect-[4/4.4] bg-[#EDF3F1]">
        <img
          src="/images/doctor-profile.jpeg"
          alt="Dr. Kanugula Sudheer, General Medicine Physician"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover object-[57%_18%]"
          loading="lazy"
        />
      </div>
    </div>
  );
};
