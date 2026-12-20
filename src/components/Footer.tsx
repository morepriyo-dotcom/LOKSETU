'use client';

import React from 'react';
import Link from 'next/link';
import { Logo } from '@/components/Logo';
import { TelanganaEmblem } from '@/components/TelanganaEmblem';
import { useApp } from '@/context/AppContext';
import {
  ShieldCheck,
  ExternalLink,
  RotateCcw,
  Scale,
  Lock,
} from 'lucide-react';

export const Footer: React.FC = () => {
  const { resetToDefaultData } = useApp();

  const officialPortals = [
    { name: 'Telangana State Portal', url: 'https://www.telangana.gov.in/' },
    { name: 'Telangana MeeSeva 2.0', url: 'https://ts.meeseva.telangana.gov.in/' },
    { name: 'GHMC Civic Services', url: 'https://www.ghmc.gov.in/' },
    { name: 'Telangana Police Hawk-Eye', url: 'https://www.tspolice.gov.in/' },
    { name: 'ePASS Scholarships', url: 'https://telanganaepass.cgg.gov.in/' },
    { name: 'Bhu Bharati / Dharani', url: 'https://bhubharati.telangana.gov.in/homePage' },
    { name: 'Rajiv Aarogyasri Trust', url: 'https://rajivaarogyasri.telangana.gov.in/' },
    { name: 'TG-bPASS Building Clearance', url: 'https://tgbpass.telangana.gov.in/' },
    { name: 'CPGRAMS Central Portal', url: 'https://pgportal.gov.in/' },
    { name: 'National UMANG Platform', url: 'https://web.umang.gov.in/' },
  ];

  return (
    <footer className="bg-slate-950 text-slate-300 border-t border-slate-800 pt-10 sm:pt-12 pb-8 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Main Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
          {/* Brand Info */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-3 flex-wrap">
              <TelanganaEmblem size="lg" light={true} showLabel={true} />
            </div>
            <Logo size="lg" light={true} showTagline={true} />
            <p className="text-xs text-slate-400 leading-relaxed max-w-sm">
              Official Digital Public Infrastructure platform of the Government of Telangana (Department of ITE&amp;C) for citizen grievance redressal, SLA-tracked accountability, and unified state services.
            </p>
            <div className="flex flex-wrap gap-2 text-[11px] text-slate-400">
              <span className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800">
                <Lock className="w-3 h-3 text-teal-400" />
                Zero-Knowledge Privacy
              </span>
              <span className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800">
                <Scale className="w-3 h-3 text-amber-400" />
                DPDP Act 2023 Ready
              </span>
              <span className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800">
                <ShieldCheck className="w-3 h-3 text-emerald-400" />
                Audit Trail Logged
              </span>
            </div>
          </div>

          {/* Quick Platform Navigation */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-3">
              Platform Portals
            </h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li>
                <Link href="/services" className="hover:text-teal-400 transition-colors">
                  Services Directory
                </Link>
              </li>
              <li>
                <Link href="/complaints/new" className="hover:text-teal-400 transition-colors">
                  Submit Grievance
                </Link>
              </li>
              <li>
                <Link href="/complaints/track" className="hover:text-teal-400 transition-colors">
                  Live Grievance Tracker
                </Link>
              </li>
              <li>
                <Link href="/assistant" className="hover:text-teal-400 transition-colors">
                  AI Citizen Assistant
                </Link>
              </li>
              <li>
                <Link href="/login/citizen" className="hover:text-teal-400 transition-colors">
                  Citizen Login
                </Link>
              </li>
              <li>
                <Link href="/login/officer" className="hover:text-emerald-400 transition-colors">
                  Officer &amp; Supervisor Login
                </Link>
              </li>
              <li>
                <Link href="/login/collector" className="hover:text-indigo-400 transition-colors">
                  Collector Login
                </Link>
              </li>
            </ul>
          </div>

          {/* Verified Official Portals */}
          <div className="lg:col-span-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-3">
              Verified External Portals (Telangana &amp; Central)
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              {officialPortals.map((portal) => (
                <a
                  key={portal.name}
                  href={portal.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between p-1.5 rounded hover:bg-slate-900 text-slate-400 hover:text-teal-300 transition-colors group"
                >
                  <span className="truncate">{portal.name}</span>
                  <ExternalLink className="w-3 h-3 opacity-60 group-hover:opacity-100 flex-shrink-0 ml-1 text-teal-400" />
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Official Portal Governance Notice */}
        <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 text-slate-400 text-xs leading-relaxed space-y-2">
          <div className="flex items-center gap-2 text-amber-300 font-semibold text-xs">
            <Scale className="w-4 h-4 flex-shrink-0" />
            <span>Government of Telangana — Citizen Charter &amp; Data Protection Notice</span>
          </div>
          <p>
            Content owned, maintained, and updated by the Department of Information Technology, Electronics &amp; Communications (ITE&amp;C), Government of Telangana, Secretariat, Hyderabad – 500022.
          </p>
          <p className="text-[11px] text-slate-500">
            Aligned with the Digital Personal Data Protection (DPDP) Act, 2023 and Telangana Citizen Charter SLA norms. External department services open directly on their respective verified .gov.in portals.
          </p>
        </div>

        {/* Bottom Bar */}
        <div className="pt-6 border-t border-slate-900 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="text-center sm:text-left">
            © 2026 Government of Telangana • LOKSETU Civic Platform (Department of ITE&amp;C)
          </div>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => {
                if (confirm('Reset database to default seed state?')) resetToDefaultData();
              }}
              className="flex items-center gap-1.5 text-slate-400 hover:text-white transition-colors text-xs font-medium px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-800 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3 text-slate-300" />
              Reset Data
            </button>
            <span>TS-GOV-LOKSETU v2.0</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
