import React from 'react';

interface BrandMarkProps {
  inverted?: boolean;
  onClick?: () => void;
}

export const BrandMark: React.FC<BrandMarkProps> = ({ inverted = false, onClick }) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center gap-2.5 whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#19B6A4] rounded-md cursor-pointer"
    >
      <span
        className={`flex h-8 w-8 items-center justify-center rounded-lg ${
          inverted ? 'bg-white/10 border border-white/15' : 'bg-[#102A43]'
        }`}
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <rect
            x="3"
            y="3"
            width="18"
            height="18"
            rx="4"
            stroke="#19B6A4"
            strokeWidth="1.75"
          />
          <path
            d="M12 7.5V16.5M7.5 12H16.5"
            stroke="#FFFFFF"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      </span>
      <span
        className={`font-display text-[17px] font-semibold tracking-[-0.02em] ${
          inverted ? 'text-white' : 'text-[#102A43]'
        }`}
      >
        MediVault <span className="text-[#19B6A4]">AI</span>
      </span>
    </button>
  );
};
