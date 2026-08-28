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
      {/* 3-Layer Blue Stacked Emblem */}
      <div
        className={`${iconSizes[size]} rounded-xl bg-gradient-to-br from-slate-900 to-slate-950 border border-sky-500/30 flex items-center justify-center p-1.5 shadow-lg shadow-sky-500/20 relative group shrink-0`}
      >
        <div className="absolute inset-0 bg-sky-500/10 rounded-xl blur-sm group-hover:bg-sky-500/20 transition-all" />
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="w-full h-full text-sky-400 drop-shadow-[0_0_8px_rgba(56,189,248,0.6)]"
        >
          {/* Top Layer */}
          <polygon points="12 2 2 7 12 12 22 7 12 2" fill="url(#blue-grad-1)" stroke="#38bdf8" />
          {/* Middle Layer */}
          <path d="M2 12l10 5 10-5" stroke="#0284c7" strokeWidth="2.4" />
          {/* Bottom Layer */}
          <path d="M2 17l10 5 10-5" stroke="#0369a1" strokeWidth="2.4" />
          <defs>
            <linearGradient id="blue-grad-1" x1="2" y1="2" x2="22" y2="12" gradientUnits="userSpaceOnUse">
              <stop stopColor="#38bdf8" />
              <stop offset="1" stopColor="#0284c7" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      {/* Typography */}
      <div>
        <div className="flex items-center gap-1.5 sm:gap-2">
          <span className={`font-extrabold tracking-tight text-white ${textSizes[size]}`}>
            TrustPay<span className="text-sky-400">HR</span>
          </span>
          <span className="font-bold text-[10px] sm:text-xs px-1.5 py-0.5 rounded bg-sky-500/15 text-sky-300 border border-sky-500/30 tracking-wide">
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
