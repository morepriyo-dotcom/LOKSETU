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
    sm: 'w-8 h-8',
    md: 'w-10 h-10',
    lg: 'w-12 h-12',
    xl: 'w-16 h-16',
  };

  const textSizes = {
    sm: 'text-base sm:text-lg',
    md: 'text-lg sm:text-xl',
    lg: 'text-2xl',
    xl: 'text-3xl',
  };

  return (
    <div className={`flex items-center gap-2.5 sm:gap-3 ${className}`}>
      {/* LOKSETU Emblem: People's Bridge (Setu) with Sunrise Keystone & Twin Civic Pillars */}
      <div
        className={`relative flex items-center justify-center ${iconSizes[size]} rounded-xl bg-gradient-to-br from-teal-600 via-teal-700 to-indigo-800 p-1.5 shadow-sm ring-1 ${
          light ? 'ring-white/20' : 'ring-teal-900/15'
        } flex-shrink-0`}
      >
        <svg
          viewBox="0 0 48 48"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full"
          aria-hidden="true"
        >
          {/* Radiant Civic Sun / Keystone Beacon */}
          <circle cx="24" cy="14" r="4.2" fill="#FBBF24" />
          <circle cx="24" cy="14" r="7" stroke="#FDE68A" strokeOpacity="0.45" strokeWidth="1.2" />

          {/* Sweeping Bridge Arch (Setu) */}
          <path
            d="M7 29C12.5 18.5 35.5 18.5 41 29"
            stroke="#FFFFFF"
            strokeWidth="3.2"
            strokeLinecap="round"
          />

          {/* Twin Civic Pillars (Citizen & Governance) */}
          <path
            d="M12 24V38"
            stroke="#5EEAD4"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M36 24V38"
            stroke="#93C5FD"
            strokeWidth="3"
            strokeLinecap="round"
          />

          {/* Center Pillar & Suspension Tie */}
          <path
            d="M24 20.5V38"
            stroke="#FFFFFF"
            strokeOpacity="0.9"
            strokeWidth="2.2"
            strokeLinecap="round"
          />

          {/* Bridge Deck & Waterline */}
          <path
            d="M6 34H42"
            stroke="#F8FAFC"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            d="M11 39.5C15 38 19 41 24 39.5C29 38 33 41 37 39.5"
            stroke="#5EEAD4"
            strokeWidth="2"
            strokeLinecap="round"
          />

          {/* Connector Nodes */}
          <circle cx="12" cy="24" r="2.2" fill="#FBBF24" />
          <circle cx="36" cy="24" r="2.2" fill="#FBBF24" />
        </svg>
      </div>

      <div className="flex flex-col min-w-0">
        <div className="flex items-center gap-1.5 leading-none">
          <span
            className={`font-black tracking-tight ${textSizes[size]} ${
              light ? 'text-white' : 'text-slate-900'
            }`}
          >
            LOK<span className={light ? 'text-teal-300' : 'text-teal-600'}>SETU</span>
          </span>
          <span
            className={`inline-flex items-center px-1.5 py-0.5 rounded-md text-[10px] font-bold border ${
              light
                ? 'bg-teal-500/20 text-teal-200 border-teal-400/30'
                : 'bg-teal-50 text-teal-700 border-teal-200'
            }`}
          >
            GovTech
          </span>
        </div>
        {showTagline && (
          <span
            className={`text-[11px] font-medium tracking-wide mt-0.5 truncate ${
              light ? 'text-slate-300' : 'text-slate-500'
            }`}
          >
            Connecting Citizens • Empowering Governance
          </span>
        )}
      </div>
    </div>
  );
};
