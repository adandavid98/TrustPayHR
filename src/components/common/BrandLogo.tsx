import React from 'react';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showSubtitle?: boolean;
  subtitleText?: string;
  className?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  size = 'md',
  showSubtitle = true,
  subtitleText = 'Nómina TSS • Contabilidad NIIF • Escáner IA • DGII',
  className = '',
}) => {
  const iconSizes = {
    sm: 'w-7 h-7',
    md: 'w-9 h-9',
    lg: 'w-11 h-11',
  };

  const textSizes = {
    sm: 'text-sm',
    md: 'text-base sm:text-lg',
    lg: 'text-lg sm:text-xl',
  };

  return (
    <div className={`flex items-center gap-2.5 sm:gap-3 ${className}`}>
      {/* Smooth 3-Layer Blue Emblem (Matching Tab Favicon) */}
      <div
        className={`${iconSizes[size]} rounded-xl bg-slate-900/80 border border-sky-500/20 flex items-center justify-center p-1.5 shadow-md shadow-sky-500/10 relative group shrink-0 backdrop-blur-sm`}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full drop-shadow-[0_2px_8px_rgba(14,165,233,0.35)]"
        >
          {/* Top Layer Plate */}
          <path
            d="M12 3L2 8L12 13L22 8L12 3Z"
            fill="url(#logo-grad-top)"
          />
          {/* Middle Layer Plate */}
          <path
            d="M2 12L12 17L22 12L20 10.8L12 14.8L4 10.8L2 12Z"
            fill="url(#logo-grad-mid)"
          />
          {/* Bottom Layer Plate */}
          <path
            d="M2 16L12 21L22 16L20 14.8L12 18.8L4 14.8L2 16Z"
            fill="url(#logo-grad-bot)"
          />
          <defs>
            <linearGradient id="logo-grad-top" x1="2" y1="3" x2="22" y2="13" gradientUnits="userSpaceOnUse">
              <stop stopColor="#38bdf8" />
              <stop offset="1" stopColor="#0284c7" />
            </linearGradient>
            <linearGradient id="logo-grad-mid" x1="2" y1="11" x2="22" y2="17" gradientUnits="userSpaceOnUse">
              <stop stopColor="#0284c7" />
              <stop offset="1" stopColor="#0369a1" />
            </linearGradient>
            <linearGradient id="logo-grad-bot" x1="2" y1="15" x2="22" y2="21" gradientUnits="userSpaceOnUse">
              <stop stopColor="#0369a1" />
              <stop offset="1" stopColor="#075985" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      {/* Typography */}
      <div>
        <div className="flex items-center gap-1.5 sm:gap-2">
          <span className={`font-extrabold tracking-tight text-white ${textSizes[size]}`}>
            TrustPay<span className="text-sky-400 font-bold">HR</span>
          </span>
          <span className="font-bold text-[10px] sm:text-xs px-1.5 py-0.5 rounded-md bg-sky-500/10 text-sky-300 border border-sky-500/20 tracking-wide">
            HR & Fiscal
          </span>
        </div>
        {showSubtitle && (
          <p className="text-[10px] text-slate-400 font-medium tracking-normal hidden sm:block">
            {subtitleText}
          </p>
        )}
      </div>
    </div>
  );
};
