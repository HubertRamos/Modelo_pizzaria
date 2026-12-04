import React from 'react';

interface BrandLogoProps {
  className?: string;
  showText?: boolean;
  tone?: 'light' | 'dark';
  size?: 'sm' | 'md' | 'lg';
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  className = '',
  showText = true,
  tone = 'light',
  size = 'md',
}) => {
  const iconSize =
    size === 'sm' ? 'h-7 w-7 sm:h-8 sm:w-8' : size === 'lg' ? 'h-12 w-12' : 'h-9 w-9';
  const textSize =
    size === 'sm'
      ? 'text-base sm:text-xl'
      : size === 'lg'
        ? 'text-2xl sm:text-3xl'
        : 'text-xl';
  const textColor = tone === 'dark' ? 'text-[#1C1714]' : 'text-[#F5EFE6]';

  return (
    <span className={`inline-flex items-center gap-2 sm:gap-2.5 shrink-0 ${className}`}>
      <svg
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className={`${iconSize} shrink-0`}
      >
        <circle cx="20" cy="21" r="15" fill="#C83E2B" />
        <circle cx="20" cy="21" r="11.5" stroke="#F5EFE6" strokeOpacity="0.25" strokeWidth="1.2" />
        <path
          d="M20 6C17.8 9.2 15.2 10.6 12.2 10.8C15.2 11.4 17.6 12.6 20 14.5C22.4 12.6 24.8 11.4 27.8 10.8C24.8 10.6 22.2 9.2 20 6Z"
          fill="#D99B38"
        />
        <path
          d="M20 21L29.5 14.2M20 21L29.5 27.8M20 21H9"
          stroke="#F5EFE6"
          strokeOpacity="0.35"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      </svg>

      {showText && (
        <span
          className={`font-display font-semibold tracking-tight whitespace-nowrap leading-none ${textSize} ${textColor}`}
        >
          Tomato Pizzaria
        </span>
      )}
    </span>
  );
};
