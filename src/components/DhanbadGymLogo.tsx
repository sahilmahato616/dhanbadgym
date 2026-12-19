import React from 'react';

interface LogoProps {
  compact?: boolean;
  className?: string;
  logoUrl?: string;
  siteName?: string;
}

export const DhanbadGymLogo: React.FC<LogoProps> = ({
  compact = false,
  className = '',
  logoUrl,
  siteName,
}) => {
  const fullName = (siteName || 'DHANBAD GYM – WORLD CLASS').trim();
  const hasCustomLogo = Boolean(logoUrl && logoUrl.trim());
  const firstParts = fullName.split('–');
  const mainTitle = firstParts[0]?.trim() || 'DHANBAD GYM';
  const subTitle = firstParts[1]?.trim() || 'WORLD CLASS';

  return (
    <div
      className={`inline-flex items-center ${compact ? 'gap-2 xl:gap-2.5' : 'gap-3'} shrink-0 select-none ${className}`}
    >
      {hasCustomLogo ? (
        <img
          src={logoUrl}
          alt={fullName}
          className={`${compact ? 'h-8 w-8' : 'h-10 w-10'} object-contain bg-[#111111] border border-white/20 shrink-0`}
        />
      ) : (
        <svg
          width={compact ? 30 : 42}
          height={compact ? 30 : 42}
          viewBox="0 0 64 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          className="shrink-0"
        >
          <path
            d="M32 4L56 12V31C56 45.8 45.4 56.2 32 60C18.6 56.2 8 45.8 8 31V12L32 4Z"
            fill="#111111"
            stroke="#C7C7C7"
            strokeWidth="2.5"
          />
          <path
            d="M32 9L50 15.2V30.5C50 42.2 41.8 50.6 32 54C22.2 50.6 14 42.2 14 30.5V15.2L32 9Z"
            fill="#080808"
            stroke="#E50920"
            strokeWidth="1.5"
          />
          <rect x="13" y="29.5" width="38" height="5" fill="#C7C7C7" />
          <rect x="15" y="22" width="4" height="20" rx="1" fill="#FFFFFF" />
          <rect x="10" y="25" width="3.5" height="14" rx="1" fill="#E50920" />
          <rect x="45" y="22" width="4" height="20" rx="1" fill="#FFFFFF" />
          <rect x="50.5" y="25" width="3.5" height="14" rx="1" fill="#E50920" />
          <path d="M22 40L32 48L42 40L39.5 37.5L32 43.5L24.5 37.5L22 40Z" fill="#E50920" />
        </svg>
      )}

      <div className="flex flex-col leading-none">
        {mainTitle === 'DHANBAD GYM' ? (
          <span
            className={`font-display font-bold tracking-wider text-white whitespace-nowrap ${
              compact ? 'text-base xl:text-lg' : 'text-xl'
            }`}
          >
            DHANBAD <span className="text-[#E50920]">GYM</span>
          </span>
        ) : (
          <span
            className={`font-display font-bold tracking-wider text-white whitespace-nowrap ${
              compact ? 'text-base xl:text-lg' : 'text-xl'
            }`}
          >
            {mainTitle}
          </span>
        )}
        {!compact && (
          <span className="text-[10px] font-semibold tracking-[0.26em] text-[#C7C7C7] uppercase mt-0.5 whitespace-nowrap">
            {subTitle}
          </span>
        )}
      </div>
    </div>
  );
};
