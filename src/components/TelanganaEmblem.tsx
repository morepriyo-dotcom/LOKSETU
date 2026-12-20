'use client';

import React from 'react';
import { ExternalLink } from 'lucide-react';

interface TelanganaEmblemProps {
  size?: 'sm' | 'md' | 'lg';
  light?: boolean;
  showLabel?: boolean;
}

export const TelanganaEmblem: React.FC<TelanganaEmblemProps> = ({
  size = 'md',
  light = false,
  showLabel = false,
}) => {
  const dims = {
    sm: 'w-7 h-7',
    md: 'w-9 h-9',
    lg: 'w-12 h-12',
  };

  return (
    <div className="inline-flex items-center gap-2.5 flex-shrink-0">
      <div
        className={`${dims[size]} rounded-full flex items-center justify-center p-1 border ${
          light
            ? 'bg-slate-900 border-amber-400/50 text-amber-300'
            : 'bg-amber-50 border-amber-300 text-amber-800'
        }`}
        title="Government of Telangana • తెలంగాణ ప్రభుత్వం"
      >
        <svg viewBox="0 0 64 64" fill="none" className="w-full h-full" aria-hidden="true">
          {/* Outer Seal Ring */}
          <circle
            cx="32"
            cy="32"
            r="28"
            stroke="currentColor"
            strokeWidth="2"
            strokeDasharray="2 2"
          />
          <circle cx="32" cy="32" r="24" stroke="currentColor" strokeWidth="1.5" />

          {/* Kakatiya Kala Thoranam Arch */}
          <path
            d="M16 44V26C16 20 23 15 32 15C41 15 48 20 48 26V44"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path
            d="M13 26H51"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
          {/* Thoranam Pillars */}
          <line x1="20" y1="26" x2="20" y2="44" stroke="currentColor" strokeWidth="2" />
          <line x1="44" y1="26" x2="44" y2="44" stroke="currentColor" strokeWidth="2" />

          {/* Central Crest / Charminar Minarets */}
          <rect x="26" y="29" width="12" height="15" stroke="currentColor" strokeWidth="1.6" />
          <path d="M29 44V37C29 35.3 30.3 34 32 34C33.7 34 35 35.3 35 37V44" stroke="currentColor" strokeWidth="1.5" />
          <line x1="26" y1="29" x2="26" y2="23" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          <line x1="38" y1="29" x2="38" y2="23" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="32" cy="21" r="2.2" fill="currentColor" />

          {/* Base Pedestal */}
          <line x1="14" y1="45.5" x2="50" y2="45.5" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      </div>

      {showLabel && (
        <div className="leading-tight text-left">
          <p className={`text-[10px] font-bold tracking-wider uppercase ${light ? 'text-amber-300' : 'text-amber-800'}`}>
            Government of Telangana
          </p>
          <p className={`text-[11px] font-semibold ${light ? 'text-slate-200' : 'text-slate-700'}`}>
            తెలంగాణ ప్రభుత్వం
          </p>
        </div>
      )}
    </div>
  );
};

export const TelanganaDepartmentLogos: React.FC = () => {
  const portals = [
    {
      code: 'MEESEVA 2.0',
      name: 'Telangana MeeSeva',
      te: 'మీసేవ',
      url: 'https://ts.meeseva.telangana.gov.in/',
    },
    {
      code: 'GHMC',
      name: 'Greater Hyderabad Municipal Corp.',
      te: 'జీహెచ్ఎంసీ',
      url: 'https://www.ghmc.gov.in/',
    },
    {
      code: 'HMWSSB',
      name: 'Hyderabad Metro Water Board',
      te: 'జలమండలి',
      url: 'https://www.hyderabadwater.gov.in/',
    },
    {
      code: 'TGSPDCL',
      name: 'Southern Power Distribution',
      te: 'విద్యుత్ సంస్థ',
      url: 'https://tgsouthernpower.org/',
    },
    {
      code: 'BHU BHARATI',
      name: 'Integrated Land Records',
      te: 'భూ భారతి',
      url: 'https://bhubharati.telangana.gov.in/homePage',
    },
    {
      code: 'TG-bPASS',
      name: 'Building & Layout Permissions',
      te: 'టీజీ-బీపాస్',
      url: 'https://tgbpass.telangana.gov.in/',
    },
    {
      code: 'ePASS',
      name: 'Scholarships & Welfare',
      te: 'ఈ-పాస్',
      url: 'https://telanganaepass.cgg.gov.in/',
    },
    {
      code: 'PRAJAVANI',
      name: 'State Grievance Redressal',
      te: 'ప్రజావాణి',
      url: 'https://cpgrams.ts.nic.in/',
    },
  ];

  return (
    <section className="py-10 bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <TelanganaEmblem size="md" showLabel={true} />
            <div className="h-7 w-px bg-slate-200 hidden sm:block" />
            <p className="text-xs text-slate-500">
              Integrated Telangana State Departments &amp; Statutory Citizen Portals
            </p>
          </div>
          <span className="text-[11px] font-semibold text-slate-600 bg-slate-100 px-2.5 py-1 rounded-md border border-slate-200 self-start sm:self-center">
            Official State Ecosystem
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
          {portals.map((p) => (
            <a
              key={p.code}
              href={p.url}
              target="_blank"
              rel="noopener noreferrer"
              className="p-3 rounded-xl bg-slate-50 hover:bg-white border border-slate-200 hover:border-slate-400 transition-colors flex flex-col justify-between gap-2 group"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black tracking-wider text-slate-900 bg-white px-2 py-0.5 rounded border border-slate-200">
                  {p.code}
                </span>
                <ExternalLink className="w-3 h-3 text-slate-400 group-hover:text-slate-700" />
              </div>
              <div>
                <p className="text-[11px] font-semibold text-slate-800 leading-tight line-clamp-2">
                  {p.name}
                </p>
                <p className="text-[10px] text-slate-500 mt-0.5">{p.te}</p>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
};
