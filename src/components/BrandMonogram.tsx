import React from 'react';

interface BrandMonogramProps {
  variant?: 'dark' | 'light';
  size?: 'sm' | 'md' | 'lg';
}

export const BrandMonogram: React.FC<BrandMonogramProps> = ({ variant = 'dark', size = 'md' }) => {
  const dims = size === 'sm' ? 'h-9 w-9' : size === 'lg' ? 'h-12 w-12' : 'h-10 w-10';
  const bg = variant === 'dark' ? '#123C3A' : '#FFFFFF';
  const strokeMain = variant === 'dark' ? '#FFFFFF' : '#123C3A';
  const accent = variant === 'dark' ? '#B9E4D8' : '#1C7770';
  const borderStroke = variant === 'dark' ? 'rgba(185,228,216,0.32)' : 'rgba(18,60,58,0.16)';

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      className={`${dims} shrink-0`}
      aria-hidden="true"
    >
      <rect width="64" height="64" rx="16" fill={bg} />
      <rect x="4" y="4" width="56" height="56" rx="13" stroke={borderStroke} strokeWidth="1.5" />
      <path
        d="M18 20V44M18 32L29 20M22 28L30 44"
        stroke={strokeMain}
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M45 24.5C45 21.8 42.6 20 39.5 20C36.3 20 34 22 34 24.7C34 27.6 36.4 28.9 39.8 30.1C43.3 31.3 45.6 32.7 45.6 36.2C45.6 39.7 42.8 42 39.2 42C36.1 42 33.8 40.3 33.2 37.8"
        stroke={accent}
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <circle cx="48" cy="17" r="2.5" fill={accent} />
    </svg>
  );
};
