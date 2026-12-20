'use client';

import React from 'react';
import Image from 'next/image';
import { ExternalLink } from 'lucide-react';

/**
 * Immutable Official Government of Telangana Emblem.
 * Do not override or replace this asset.
 */
export const OFFICIAL_TELANGANA_EMBLEM = Object.freeze({
  src: '/images/telangana-official-emblem.jpg',
  alt: 'Official Emblem of the Government of Telangana',
} as const);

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
    sm: { box: 'w-7 h-7', px: 28 },
    md: { box: 'w-10 h-10', px: 40 },
    lg: { box: 'w-14 h-14', px: 56 },
  };

  return (
    <div className="inline-flex items-center gap-2.5 flex-shrink-0 select-none">
      <div
        className={`relative ${dims[size].box} rounded-full overflow-hidden bg-white border border-slate-200 flex-shrink-0`}
        title="Government of Telangana • తెలంగాణ ప్రభుత్వం"
      >
        <Image
          src={OFFICIAL_TELANGANA_EMBLEM.src}
          alt={OFFICIAL_TELANGANA_EMBLEM.alt}
          width={dims[size].px}
          height={dims[size].px}
          unoptimized
          priority
          draggable={false}
          className="w-full h-full object-contain pointer-events-none"
        />
      </div>

      {showLabel && (
        <div className="leading-tight text-left">
          <p className={`text-[10px] font-bold tracking-wider uppercase ${light ? 'text-amber-300' : 'text-slate-900'}`}>
            Government of Telangana
          </p>
          <p className={`text-[11px] font-semibold ${light ? 'text-slate-200' : 'text-slate-600'}`}>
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
