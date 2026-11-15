import React from 'react';

interface LogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showTagline?: boolean;
  light?: boolean;
}

export const Logo: React.FC<LogoProps> = ({
  className = '',
  size = 'md',
  showTagline = false,
  light = false,
}) => {
  const iconSizes = {
    sm: 'w-7 h-7',
    md: 'w-9 h-9',
    lg: 'w-12 h-12',
    xl: 'w-16 h-16',
  };

  const textSizes = {
    sm: 'text-lg',
    md: 'text-xl',
    lg: 'text-2xl',
    xl: 'text-3xl',
  };

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      {/* Original Bridge Icon: Two pillars (Citizen & Governance) linked by an arch and digital connection nodes */}
      <div className={`relative flex items-center justify-center ${iconSizes[size]} rounded-xl bg-gradient-to-br from-slate-900 via-blue-950 to-teal-950 p-2 shadow-md border border-teal-500/30 flex-shrink-0`}>
        <svg
          viewBox="0 0 48 48"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full"
        >
          {/* Base foundation line */}
          <line x1="6" y1="40" x2="42" y2="40" stroke="#0d9488" strokeWidth="2.5" strokeLinecap="round" />
          
          {/* Left Citizen Pillar */}
          <path d="M10 40V24C10 21.7909 11.7909 20 14 20H15" stroke="#38bdf8" strokeWidth="2.5" strokeLinecap="round" />
          
          {/* Right Governance Pillar */}
          <path d="M38 40V24C38 21.7909 36.2091 20 34 20H33" stroke="#2dd4bf" strokeWidth="2.5" strokeLinecap="round" />
          
          {/* Elegant Connecting Suspension Arch (Setu / Bridge) */}
          <path
            d="M8 26C16 14 32 14 40 26"
            stroke="#f8fafc"
            strokeWidth="3"
            strokeLinecap="round"
          />
          
          {/* Digital suspension cables connecting arch to bridge deck */}
          <line x1="16" y1="20" x2="16" y2="40" stroke="#38bdf8" strokeWidth="1.5" strokeDasharray="2 2" />
          <line x1="24" y1="16" x2="24" y2="40" stroke="#f8fafc" strokeWidth="2" />
          <line x1="32" y1="20" x2="32" y2="40" stroke="#2dd4bf" strokeWidth="1.5" strokeDasharray="2 2" />
          
          {/* Central Keystone / Golden Spark of Accountability */}
          <circle cx="24" cy="14" r="3.5" fill="#f59e0b" />
          
          {/* Citizen node */}
          <circle cx="12" cy="16" r="2.5" fill="#38bdf8" />
          
          {/* Governance node */}
          <circle cx="36" cy="16" r="2.5" fill="#2dd4bf" />
        </svg>
      </div>

      <div className="flex flex-col">
        <div className="flex items-center gap-1.5 leading-none">
          <span className={`font-black tracking-tight ${textSizes[size]} ${light ? 'text-white' : 'text-slate-900'}`}>
            LOK<span className="text-teal-600">SETU</span>
          </span>
          <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold bg-teal-100 text-teal-800 dark:bg-teal-900/40 dark:text-teal-300 border border-teal-200 dark:border-teal-800">
            GovTech
          </span>
        </div>
        {showTagline && (
          <span className={`text-[11px] font-medium tracking-wide mt-0.5 ${light ? 'text-slate-300' : 'text-slate-500'}`}>
            Connecting Citizens • Empowering Governance
          </span>
        )}
      </div>
    </div>
  );
};
