import React, { useState } from 'react';
import { UserRound } from 'lucide-react';

interface DoctorPortraitProps {
  variant: 'hero' | 'intro' | 'about';
  className?: string;
}

/**
 * Displays the authentic official photograph `/images/doctor-profile.jpeg`
 * without distortion, AI modification, or replacement. Different crops and
 * art-directed framing are used for Hero, Intro, and About compositions.
 */
export const DoctorPortrait: React.FC<DoctorPortraitProps> = ({ variant, className = '' }) => {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#EDF4F2] text-[#71817E] border border-[#123C3A]/10 ${className}`}
        role="img"
        aria-label="Dr. Kanugula Sudheer portrait placeholder"
      >
        <UserRound className="h-14 w-14 text-[#1C7770]/60 mb-3" />
        <p className="text-sm font-medium text-[#123C3A]">Dr. Kanugula Sudheer</p>
        <p className="text-xs text-[#71817E] mt-0.5">MBBS, MD (General Medicine)</p>
      </div>
    );
  }

  if (variant === 'hero') {
    return (
      <div className={`relative ${className}`}>
        {/* Subtle architectural backdrop halo */}
        <div
          className="absolute -inset-4 sm:-inset-6 rounded-[36px] bg-gradient-to-br from-[#B9E4D8]/45 via-[#E4F2EE]/60 to-transparent -z-10"
          aria-hidden="true"
        />
        <div
          className="absolute -top-3 -right-3 h-28 w-28 rounded-full border border-[#1C7770]/20 -z-10"
          aria-hidden="true"
        />
        <div className="relative overflow-hidden rounded-[28px] bg-white p-2 sm:p-2.5 shadow-editorial hairline-border">
          <div className="relative overflow-hidden rounded-[22px] aspect-[4/4.3] sm:aspect-[5/5.2] bg-[#EDF3F1]">
            <img
              src="/images/doctor-profile.jpeg"
              alt="Dr. Kanugula Sudheer, MBBS, MD (General Medicine), seated at his consultation desk"
              onError={() => setFailed(true)}
              className="h-full w-full object-cover object-[58%_22%] transition-transform duration-700"
              loading="eager"
            />
            <div
              className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#123C3A]/75 via-[#123C3A]/20 to-transparent"
              aria-hidden="true"
            />
            <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-3 text-white">
              <div>
                <p className="font-heading text-base sm:text-lg font-bold tracking-tight text-white">
                  Dr. Kanugula Sudheer
                </p>
                <p className="text-xs sm:text-sm text-[#B9E4D8] font-medium">
                  MBBS, MD (General Medicine)
                </p>
              </div>
              <span className="hidden sm:inline-flex items-center rounded-full bg-white/15 backdrop-blur-md px-3 py-1 text-xs font-medium text-white border border-white/20">
                Srikakulam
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
            <span>General Medicine • Srikakulam, Andhra Pradesh</span>
          </div>
        </div>
      </div>
    );
  }

  // 'intro' variant: calm vertical-leaning cropped portrait focus
  return (
    <div className={`relative overflow-hidden rounded-[24px] bg-white p-2 shadow-soft hairline-border ${className}`}>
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
