import React from 'react';

interface LogoProps {
  className?: string;
  inverted?: boolean;
}

export const Logo: React.FC<LogoProps> = ({ className = '', inverted = false }) => {
  return (
    <span className={`inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 ${className}`}>
      <svg
        width="32"
        height="32"
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          width="36"
          height="36"
          rx="8"
          fill={inverted ? '#FFFFFF' : '#0F294A'}
        />
        {/* Helmet / Skilled worker emblem + connecting link */}
        <path
          d="M10 17C10 12.5817 13.5817 9 18 9C22.4183 9 26 12.5817 26 17H10Z"
          fill={inverted ? '#0F294A' : '#FFFFFF'}
        />
        <rect
          x="8.5"
          y="16.5"
          width="19"
          height="2.5"
          rx="1.25"
          fill="#16A34A"
        />
        <path
          d="M12 22.5C13.6 24.8 15.7 26 18 26C20.3 26 22.4 24.8 24 22.5"
          stroke={inverted ? '#0F294A' : '#FFFFFF'}
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      </svg>
      <span
        className={`font-display text-lg font-extrabold tracking-tight ${
          inverted ? 'text-white' : 'text-[#0F294A]'
        }`}
      >
        KAAMCONNECT
      </span>
    </span>
  );
};
