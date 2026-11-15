'use client';

import React from 'react';
import Link from 'next/link';
import { Logo } from '@/components/Logo';
import { useApp } from '@/context/AppContext';
import {
  ShieldCheck,
  ExternalLink,
  RotateCcw,
  Scale,
  Lock,
  FileCheck2,
  PhoneCall,
  Mail,
  MapPin,
  Building,
} from 'lucide-react';

export const Footer: React.FC = () => {
  const { resetToDefaultData } = useApp();

  const officialPortals = [
    { name: 'Telangana State Portal', url: 'https://www.telangana.gov.in/' },
    { name: 'Telangana MeeSeva 2.0', url: 'https://ts.meeseva.telangana.gov.in/' },
    { name: 'Telangana Prajavani (CPGRAMS)', url: 'https://cpgrams.ts.nic.in/' },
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
    <footer className="bg-slate-950 text-slate-300 border-t border-slate-800 pt-12 pb-8 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Main Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
          {/* Brand Info */}
          <div className="lg:col-span-2 space-y-4">
            <Logo size="lg" light={true} showTagline={true} />
            <p className="text-xs text-slate-400 leading-relaxed max-w-sm">
              LOKSETU is an AI-powered Digital Public Infrastructure prototype engineered to bridge citizens and public administration. It streamlines grievance intake, enforces automated SLA accountability, and enables transparent multi-tiered governance.
            </p>
            <div className="flex flex-wrap gap-2 text-[11px] text-slate-400">
              <span className="flex items-center gap-1 px-2.5 py-1 rounded bg-slate-900 border border-slate-800">
                <Lock className="w-3 h-3 text-teal-400" />
                Zero-Knowledge Privacy
              </span>
              <span className="flex items-center gap-1 px-2.5 py-1 rounded bg-slate-900 border border-slate-800">
                <Scale className="w-3 h-3 text-teal-400" />
                DPDP Act 2023 Ready
              </span>
              <span className="flex items-center gap-1 px-2.5 py-1 rounded bg-slate-900 border border-slate-800">
                <ShieldCheck className="w-3 h-3 text-teal-400" />
                Audit Trail Logged
              </span>
            </div>
          </div>

          {/* Quick Platform Navigation */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-3 flex items-center gap-1.5">
              Platform Modules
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
                <Link href="/dashboard/citizen" className="hover:text-teal-400 transition-colors">
                  Citizen Portal
                </Link>
              </li>
              <li>
                <Link href="/dashboard/officer" className="hover:text-teal-400 transition-colors">
                  Officer Workbench
                </Link>
              </li>
              <li>
                <Link href="/dashboard/collector" className="hover:text-teal-400 transition-colors">
                  Collector Dashboard
                </Link>
              </li>
            </ul>
          </div>

          {/* Verified Official Portals */}
          <div className="lg:col-span-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-3 flex items-center gap-1.5">
              Verified External Portals (Telangana & Central)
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

        {/* Mandatory Independent Prototype Legal Notice */}
        <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 text-slate-400 text-xs leading-relaxed space-y-2">
          <div className="flex items-center gap-2 text-amber-400 font-semibold text-xs">
            <Scale className="w-4 h-4 flex-shrink-0" />
            <span>Important Prototype Notice & Transparency Statement</span>
          </div>
          <p>
            &quot;LOKSETU is a proposed independent GovTech prototype. It is not an official government portal and is not affiliated with or endorsed by any government department unless formally authorized. External government services are accessed through their respective official portals.&quot;
          </p>
          <p className="text-[11px] text-slate-500">
            All citizen cases, officer names, and service metrics presented within this sandbox utilize realistic synthetic simulation data designed strictly for academic evaluation, technology demonstrations, hackathons, and institutional pitch presentations.
          </p>
        </div>

        {/* Bottom Bar */}
        <div className="pt-6 border-t border-slate-900 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div>
            © 2026 LOKSETU Initiative • Connecting Citizens. Empowering Governance.
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={() => {
                if (confirm('Reset synthetic database to default state?')) resetToDefaultData();
              }}
              className="flex items-center gap-1.5 text-slate-400 hover:text-white transition-colors text-xs font-medium px-2 py-1 rounded bg-slate-900 border border-slate-800"
            >
              <RotateCcw className="w-3 h-3 text-teal-400" />
              Reset Demo Data
            </button>
            <span>v1.0.4-PROTOTYPE</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
