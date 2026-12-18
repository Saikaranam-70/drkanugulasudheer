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
        d="M23.2 24.2C21.8 22.3 19.8 21.8 18 22C14.2 22.4 12.5 26.5 12.5 32.5V37.5C12.5 41.2 15.2 44 18.5 44C21.8 44 24.5 41.2 24.5 37.5C24.5 33.8 21.8 31 18.5 31C15.2 31 12.5 33.8 12.5 37.5"
        stroke={strokeMain}
        strokeWidth="2.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M34 22C37.3 22 40 24.7 40 28V38C40 41.3 37.3 44 34 44C30.7 44 28 41.3 28 38V28C28 24.7 30.7 22 34 22Z"
        stroke={strokeMain}
        strokeWidth="2.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M48.5 20.3V28.7M44.3 24.5H52.7"
        stroke={accent}
        strokeWidth="2.8"
        strokeLinecap="round"
      />
    </svg>
  );
};
