'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import { ACTOR_PORTALS, ActorSlug } from '@/lib/auth';
import { TelanganaEmblem, TelanganaDepartmentLogos } from '@/components/TelanganaEmblem';
import {
  ArrowRight,
  Sparkles,
  Search,
  ShieldCheck,
  Building2,
  Clock,
  CheckCircle2,
  FileText,
  ExternalLink,
  Users,
  ChevronDown,
  Award,
  Globe,
  ArrowUpRight,
  User,
  Wrench,
  Landmark,
  Compass,
  Settings,
  LogIn,
} from 'lucide-react';

const ACTOR_ICONS: Record<ActorSlug, React.ReactNode> = {
  citizen: <User className="w-4 h-4" />,
  officer: <Wrench className="w-4 h-4" />,
  collector: <Landmark className="w-4 h-4" />,
  state: <Compass className="w-4 h-4" />,
  platform: <Settings className="w-4 h-4" />,
};

export default function HomePage() {
  const router = useRouter();
  const { complaints, services, isAuthenticated, currentUser } = useApp();

  const [trackInputId, setTrackInputId] = useState('');
  const [activeFaq, setActiveFaq] = useState<number | null>(0);
  const [serviceSearch] = useState('');
  const [heroTab, setHeroTab] = useState<'track' | 'services' | 'ai'>('track');

  const totalCases = complaints.length;
  const resolvedCases = complaints.filter(
    (c) => c.status === 'resolved' || c.status === 'closed'
  ).length;
  const resolutionRate = totalCases > 0 ? Math.round((resolvedCases / totalCases) * 100) : 0;

  const handleTrackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (trackInputId.trim()) {
      router.push(`/complaints/${trackInputId.trim().toUpperCase()}`);
    }
  };

  const filteredServices = services
    .filter((s) => s.popular || s.name.toLowerCase().includes(serviceSearch.toLowerCase()))
    .slice(0, 6);

  const faqs = [
    {
      q: 'What is LOKSETU and how does it help citizens?',
      a: 'LOKSETU is an AI-powered Digital Public Infrastructure platform designed to provide a single, transparent gateway for discovering verified government services and submitting public grievances. Instead of navigating dozens of disconnected portals, citizens can describe their issues in plain English or Telugu, receive instant AI classification, and track real-time departmental resolution with strict SLA accountability.',
    },
    {
      q: 'Is LOKSETU an official government portal?',
      a: 'LOKSETU is an independent GovTech platform prototype designed to demonstrate modern digital public infrastructure. All official state portals (such as Telangana MeeSeva, GHMC, and ePASS) open directly in their verified official websites.',
    },
    {
      q: 'How does the AI Assistant assist in grievance registration?',
      a: 'The conversational AI understands complaints in English and Telugu. It identifies the responsible department, suggests priority, detects missing information (such as exact street names or landmarks), checks for duplicate complaints in the same locality, and prepares a structured draft. Crucially, AI never rejects a complaint—all decisions remain with authorized human officers.',
    },
    {
      q: 'What happens if a government officer does not resolve my issue in time?',
      a: 'Every complaint has an SLA (Service Level Agreement) timer (e.g., 24h, 48h). If an officer does not acknowledge or resolve the case within the deadline, the system automatically marks it overdue, sends alerts, and flags the case in the Officer & Supervision Queue (Level 1) and District Collector Command (Level 2).',
    },
    {
      q: 'Can a citizen reopen a complaint if they are dissatisfied with the work?',
      a: 'Yes. Once an officer submits resolution evidence, the citizen receives a notification. If the issue persists, the citizen can dispute the resolution with a single click, which automatically flags the case for supervisory review and re-inspection.',
    },
    {
      q: 'How does LOKSETU protect citizen personal data?',
      a: 'LOKSETU is designed in strict alignment with the Digital Personal Data Protection (DPDP) Act, 2023. It enforces least-privilege role-based authentication, ensures citizens cannot see each other’s personal records, logs all official access in immutable audit trails, and utilizes synthetic data throughout this demonstration prototype.',
    },
  ];

  const pipelineSteps = [
    {
      num: '01',
      title: 'Intake & Assistance',
      desc: 'Citizen reports issue in Telugu or English. Photos and live GPS coordinates attached automatically.',
      footer: 'Instant Token Assigned',
      badgeClass: 'bg-teal-50 text-teal-700 border-teal-200',
      topBorder: 'border-t-teal-500',
    },
    {
      num: '02',
      title: 'AI Classification',
      desc: 'Assesses urgency, detects duplicates in the same locality, and maps to the correct administrative officer.',
      footer: 'Target SLA Bound (24-48h)',
      badgeClass: 'bg-sky-50 text-sky-700 border-sky-200',
      topBorder: 'border-t-sky-500',
    },
    {
      num: '03',
      title: 'Officer & Supervision',
      desc: 'Unified field officer & supervisor desk acknowledges cases, dispatches crews, and handles SLA escalations.',
      footer: 'Auto-Escalation If Overdue',
      badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200',
      topBorder: 'border-t-indigo-500',
    },
    {
      num: '04',
      title: 'Evidence Resolution',
      desc: 'Officer uploads physical photographic proof of completed repairs before marking the complaint resolved.',
      footer: 'Proof Uploaded to Audit Log',
      badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      topBorder: 'border-t-emerald-500',
    },
    {
      num: '05',
      title: 'Citizen Verification',
      desc: 'Citizen receives closure notification, rates satisfaction, and can dispute or reopen with 1 click if dissatisfied.',
      footer: 'Citizen Closes the Loop',
      badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
      topBorder: 'border-t-amber-500',
    },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 selection:bg-teal-500 selection:text-white">
      {/* =========================================================================
          1. HERO SECTION: ASYMMETRIC 2-COLUMN WITH MINIMAL CIVIC ACCENTS
      ========================================================================= */}
      <section className="relative overflow-hidden bg-slate-900 text-white pt-8 pb-12 sm:pt-12 sm:pb-16 lg:pt-20 lg:pb-24 border-b border-slate-800">
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* LEFT COLUMN: HERO NARRATIVE & PRIMARY CTAs */}
            <div className="lg:col-span-7 space-y-5 sm:space-y-7 text-left">
              <div className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-slate-800 border border-slate-700 text-slate-200 text-[11px] sm:text-xs font-semibold tracking-wide">
                <TelanganaEmblem size="sm" light={true} />
                <span>Government of Telangana • తెలంగాణ ప్రభుత్వం</span>
              </div>

              <div className="space-y-3">
                <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight text-white leading-[1.1]">
                  Connecting Citizens.
                  <br />
                  <span className="text-slate-300">Empowering Governance.</span>
                </h1>
                <p className="text-sm sm:text-lg text-slate-300 max-w-2xl font-normal leading-relaxed">
                  LOKSETU bridges the gap between public grievances and government departments. File complaints with AI assistance, track SLA countdowns in real time, and access verified government services directly.
                </p>
              </div>

              {/* CTA HIERARCHY */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
                <Link
                  href="/complaints/new"
                  className="px-6 py-3.5 rounded-xl bg-white hover:bg-slate-100 text-slate-900 font-extrabold text-sm shadow-sm transition-colors flex items-center justify-center gap-2"
                >
                  <span>File a Public Grievance</span>
                  <ArrowRight className="w-4 h-4 stroke-[2.5]" />
                </Link>

                <Link
                  href="/services"
                  className="px-6 py-3.5 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-slate-100 font-semibold text-sm border border-slate-700 hover:border-teal-500/40 transition-all flex items-center justify-center gap-2"
                >
                  <Building2 className="w-4 h-4 text-teal-300" />
                  <span>Browse Govt Portals</span>
                </Link>

                <Link
                  href="/login"
                  className="px-4 py-3.5 rounded-xl text-amber-300 hover:text-amber-200 hover:bg-slate-800/60 text-xs sm:text-sm font-semibold transition-colors flex items-center justify-center gap-1.5 border border-transparent hover:border-slate-700"
                >
                  <LogIn className="w-4 h-4 text-amber-300" />
                  <span>Actor Login</span>
                </Link>
              </div>

              {/* Trust & Compliance Micro-Badges */}
              <div className="pt-3 border-t border-slate-800/80 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-300">
                <div className="flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-teal-400" />
                  <span>Strict SLA Timers</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>Photo Evidence Mandate</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-amber-400" />
                  <span>DPDP Act 2023 Aligned</span>
                </div>
              </div>
            </div>

            {/* RIGHT COLUMN: INTERACTIVE CITIZEN ACTION HUB */}
            <div className="lg:col-span-5">
              <div className="bg-slate-950/90 rounded-2xl border border-slate-800 shadow-lg overflow-hidden">
                {/* Action Hub Tabs */}
                <div className="grid grid-cols-3 bg-slate-900 border-b border-slate-800 p-1.5 gap-1 text-[11px] sm:text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => setHeroTab('track')}
                    className={`py-2 px-1.5 sm:px-3 rounded-xl transition-colors flex items-center justify-center gap-1 sm:gap-1.5 cursor-pointer whitespace-nowrap ${
                      heroTab === 'track'
                        ? 'bg-teal-500 text-slate-950 font-bold'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    <Search className="w-3.5 h-3.5 flex-shrink-0" />
                    <span>Track ID</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setHeroTab('services')}
                    className={`py-2 px-1.5 sm:px-3 rounded-xl transition-colors flex items-center justify-center gap-1 sm:gap-1.5 cursor-pointer whitespace-nowrap ${
                      heroTab === 'services'
                        ? 'bg-teal-500 text-slate-950 font-bold'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    <Globe className="w-3.5 h-3.5 flex-shrink-0" />
                    <span>Portals</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setHeroTab('ai')}
                    className={`py-2 px-1.5 sm:px-3 rounded-xl transition-colors flex items-center justify-center gap-1 sm:gap-1.5 cursor-pointer whitespace-nowrap ${
                      heroTab === 'ai'
                        ? 'bg-teal-500 text-slate-950 font-bold'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    <Sparkles className="w-3.5 h-3.5 flex-shrink-0" />
                    <span>AI Intake</span>
                  </button>
                </div>

                {/* Tab 1: Live Grievance Tracking */}
                {heroTab === 'track' && (
                  <div className="p-4 sm:p-6 space-y-4 sm:space-y-5">
                    <div>
                      <h3 className="text-base font-bold text-white flex items-center gap-2">
                        <Clock className="w-4 h-4 text-teal-400" />
                        Live Grievance Status Tracker
                      </h3>
                      <p className="text-xs text-slate-400 mt-1">
                        Enter your token reference number to see real-time officer assignment and SLA timer countdown.
                      </p>
                    </div>

                    <form onSubmit={handleTrackSubmit} className="space-y-3">
                      <div className="relative">
                        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={trackInputId}
                          onChange={(e) => setTrackInputId(e.target.value)}
                          placeholder="e.g. LKS-2026-7841"
                          className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white placeholder-slate-500 focus:outline-hidden focus:ring-2 focus:ring-teal-500 font-mono"
                        />
                      </div>

                      <button
                        type="submit"
                        className="w-full py-3 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-xs sm:text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <span>Check Status &amp; SLA Countdown</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </form>

                    <div className="pt-2 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                      <span>Quick test:</span>
                      <div className="flex flex-wrap gap-1.5">
                        {['LKS-2026-7841', 'LKS-2026-7842', 'LKS-2026-7844'].map((id) => (
                          <button
                            type="button"
                            key={id}
                            onClick={() => {
                              setTrackInputId(id);
                              router.push(`/complaints/${id}`);
                            }}
                            className="px-2 py-1 rounded-lg bg-slate-800 text-teal-300 hover:bg-teal-500 hover:text-slate-950 font-mono text-[11px] font-semibold transition-colors cursor-pointer"
                          >
                            {id}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* Tab 2: Quick Government Portals */}
                {heroTab === 'services' && (
                  <div className="p-4 sm:p-6 space-y-4">
                    <div>
                      <h3 className="text-base font-bold text-white flex items-center gap-2">
                        <Globe className="w-4 h-4 text-teal-400" />
                        Access Official State Portals
                      </h3>
                      <p className="text-xs text-slate-400 mt-1">
                        Direct redirect to verified official Telangana &amp; Central Government portals in a new tab.
                      </p>
                    </div>

                    <div className="space-y-2">
                      {services.slice(0, 3).map((srv) => (
                        <a
                          key={srv.id}
                          href={srv.officialUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-3 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-teal-500/40 transition-colors flex items-center justify-between cursor-pointer group gap-2"
                        >
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-bold text-white truncate">{srv.name}</p>
                            <p className="text-[11px] text-slate-400 truncate">{srv.departmentName}</p>
                          </div>
                          <span className="px-2.5 py-1 rounded-lg bg-teal-500/15 text-teal-300 border border-teal-500/30 text-xs font-semibold flex items-center gap-1 flex-shrink-0 group-hover:bg-teal-500 group-hover:text-slate-950 transition-colors">
                            Visit
                            <ArrowUpRight className="w-3 h-3" />
                          </span>
                        </a>
                      ))}
                    </div>

                    <Link
                      href="/services"
                      className="block text-center text-xs text-teal-300 hover:text-teal-200 font-semibold pt-1"
                    >
                      View all {services.length} government schemes &amp; services →
                    </Link>
                  </div>
                )}

                {/* Tab 3: AI Intake Prompt */}
                {heroTab === 'ai' && (
                  <div className="p-4 sm:p-6 space-y-4">
                    <div>
                      <h3 className="text-base font-bold text-white flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-teal-400" />
                        Conversational Civic Assistant
                      </h3>
                      <p className="text-xs text-slate-400 mt-1">
                        Describe any issue in Telugu or English. AI classifies the department and drafts the complaint.
                      </p>
                    </div>

                    <div className="space-y-2 text-xs">
                      <p className="text-slate-400 font-medium">Try a sample prompt:</p>
                      {[
                        'Water pipeline burst near Miyapur bus stop since morning',
                        'Streetlights not working on Road No. 12 Banjara Hills',
                        'Need income certificate for engineering scholarship',
                      ].map((prompt, idx) => (
                        <Link
                          key={idx}
                          href={`/assistant?prompt=${encodeURIComponent(prompt)}`}
                          className="block p-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-teal-500/40 text-slate-300 hover:text-white transition-colors"
                        >
                          &quot;{prompt}&quot;
                        </Link>
                      ))}
                    </div>

                    <Link
                      href="/assistant"
                      className="w-full py-2.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 transition-colors"
                    >
                      <span>Open Fullscreen AI Chat</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          2. OFFICIAL TELANGANA DEPARTMENTS & PORTALS STRIP
      ========================================================================= */}
      <TelanganaDepartmentLogos />

      {/* =========================================================================
          2B. LIVE ACCOUNTABILITY METRICS PULSE BAR
      ========================================================================= */}
      <section className="bg-slate-900 border-b border-slate-800 py-6 sm:py-8 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
            <div className="p-3 sm:p-4 rounded-xl bg-slate-950/70 border border-slate-800 flex items-center gap-2.5 sm:gap-4 min-w-0">
              <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl bg-teal-500/15 border border-teal-500/30 text-teal-300 flex items-center justify-center flex-shrink-0">
                <FileText className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-xl sm:text-3xl font-bold text-white tracking-tight tabular-nums">{totalCases}</p>
                <p className="text-[10px] sm:text-xs font-medium text-slate-400 uppercase tracking-wider truncate">
                  Cases Monitored
                </p>
              </div>
            </div>

            <div className="p-3 sm:p-4 rounded-xl bg-slate-950/70 border border-slate-800 flex items-center gap-2.5 sm:gap-4 min-w-0">
              <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 flex items-center justify-center flex-shrink-0">
                <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-xl sm:text-3xl font-bold text-emerald-300 tracking-tight tabular-nums">
                  {resolutionRate}%
                </p>
                <p className="text-[10px] sm:text-xs font-medium text-slate-400 uppercase tracking-wider truncate">
                  Resolution Rate
                </p>
              </div>
            </div>

            <div className="p-3 sm:p-4 rounded-xl bg-slate-950/70 border border-slate-800 flex items-center gap-2.5 sm:gap-4 min-w-0">
              <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-300 flex items-center justify-center flex-shrink-0">
                <Clock className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-xl sm:text-3xl font-bold text-amber-300 tracking-tight tabular-nums">28.4 hrs</p>
                <p className="text-[10px] sm:text-xs font-medium text-slate-400 uppercase tracking-wider truncate">
                  Avg SLA Time
                </p>
              </div>
            </div>

            <div className="p-3 sm:p-4 rounded-xl bg-slate-950/70 border border-slate-800 flex items-center gap-2.5 sm:gap-4 min-w-0">
              <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl bg-indigo-500/15 border border-indigo-500/30 text-indigo-300 flex items-center justify-center flex-shrink-0">
                <Building2 className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-xl sm:text-3xl font-bold text-indigo-300 tracking-tight tabular-nums">8</p>
                <p className="text-[10px] sm:text-xs font-medium text-slate-400 uppercase tracking-wider truncate">
                  Departments
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          3. HOW IT WORKS: CLEAR 5-STAGE CIVIC PIPELINE
      ========================================================================= */}
      <section className="py-12 sm:py-20 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 sm:space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-teal-800 bg-teal-50 px-3 py-1 rounded-full border border-teal-200">
              Accountability Pipeline
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              How LOKSETU Resolves Grievances
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              From natural-language citizen submission to field resolution and citizen audit, every step is transparent and timestamped.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            {pipelineSteps.map((step) => (
              <div
                key={step.num}
                className={`bg-slate-50/70 p-5 sm:p-6 rounded-2xl border border-slate-200 border-t-4 ${step.topBorder} hover:bg-white hover:shadow-xs transition-all flex flex-col justify-between`}
              >
                <div>
                  <div
                    className={`w-10 h-10 rounded-xl border font-black flex items-center justify-center text-sm mb-4 ${step.badgeClass}`}
                  >
                    {step.num}
                  </div>
                  <h3 className="text-sm font-bold text-slate-900">{step.title}</h3>
                  <p className="text-xs text-slate-600 mt-2 leading-relaxed">{step.desc}</p>
                </div>
                <span className="text-[11px] font-semibold text-slate-700 mt-4 pt-3 border-t border-slate-200 block">
                  {step.footer}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================================
          4. UNIFIED GOVERNMENT SERVICES REPOSITORY
      ========================================================================= */}
      <section className="py-12 sm:py-20 bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 sm:space-y-10">
          <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-4">
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-800 bg-indigo-50 px-3 py-1 rounded-full border border-indigo-200">
                Verified Public Infrastructure
              </span>
              <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                Unified Government Services Directory
              </h2>
              <p className="text-sm text-slate-600 max-w-2xl leading-relaxed">
                Direct access to statutory welfare schemes, certificate portals, and municipal services across Telangana and Central Government.
              </p>
            </div>

            <Link
              href="/services"
              className="w-full sm:w-auto px-5 py-2.5 text-xs sm:text-sm font-bold text-teal-800 hover:text-teal-900 bg-teal-50 hover:bg-teal-100 rounded-xl border border-teal-200 flex items-center justify-center gap-1.5 transition-colors flex-shrink-0"
            >
              <span>View All {services.length} Services</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
            {filteredServices.map((srv) => (
              <div
                key={srv.id}
                className="p-5 sm:p-6 rounded-2xl bg-white border border-slate-200 hover:border-teal-300 hover:shadow-sm transition-all flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold px-2.5 py-0.5 rounded-md bg-teal-50 text-teal-800 border border-teal-200">
                      {srv.category}
                    </span>
                    <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-md border border-emerald-200 flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" />
                      Verified Official
                    </span>
                  </div>

                  <div>
                    <h3 className="text-base font-bold text-slate-900 leading-snug">{srv.name}</h3>
                    {srv.nameTe && (
                      <p className="text-xs text-slate-500 font-medium mt-0.5">{srv.nameTe}</p>
                    )}
                  </div>

                  <p className="text-xs sm:text-sm text-slate-600 line-clamp-3 leading-relaxed">
                    {srv.description}
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-2 text-xs">
                  <span className="text-xs font-semibold text-slate-500">{srv.departmentCode}</span>
                  <a
                    href={srv.officialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3.5 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-semibold text-xs transition-colors flex items-center gap-1.5 cursor-pointer"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    Open Official Website
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================================
          5. ROLE-BASED ACTOR LOGIN PORTALS
      ========================================================================= */}
      <section className="py-12 sm:py-16 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            <div className="lg:col-span-5 space-y-4">
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-800 bg-indigo-50 px-3 py-1 rounded-full border border-indigo-200">
                Authenticated Role Workbenches
              </span>
              <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                Dedicated Login Portals for Every Stakeholder
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                LOKSETU enforces role-separated authentication using Email or Phone Number. Officers and Supervisors operate inside one unified workbench, while Citizens, Collectors, State Admins, and Platform Architects each sign into their dedicated dashboard.
              </p>

              <div className="pt-2">
                <Link
                  href="/login"
                  className="inline-flex items-center justify-center gap-2 w-full sm:w-auto px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs sm:text-sm transition-colors shadow-xs"
                >
                  <LogIn className="w-4 h-4" />
                  Open Unified Login Page
                </Link>
              </div>
            </div>

            {/* Separate Actor Login Cards */}
            <div className="lg:col-span-7">
              <div className="p-5 sm:p-7 rounded-3xl bg-slate-900 text-white border border-slate-800 shadow-md space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-4">
                  <div className="flex items-center gap-2.5">
                    <Users className="w-5 h-5 text-teal-400" />
                    <h3 className="font-bold text-base text-white">Actor-Specific Login Portals</h3>
                  </div>
                  <span className="text-[11px] bg-teal-500/15 text-teal-300 px-2.5 py-0.5 rounded-full font-semibold border border-teal-500/30">
                    Email / Phone Auth
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left">
                  {ACTOR_PORTALS.map((portal) => {
                    const isCurrentActor = isAuthenticated && currentUser.role === portal.role;
                    const targetHref = isCurrentActor ? portal.dashboardPath : portal.loginPath;

                    return (
                      <Link
                        key={portal.slug}
                        href={targetHref}
                        className="p-3.5 rounded-xl bg-slate-950/70 hover:bg-slate-800 border border-slate-800 hover:border-teal-400/50 transition-all group flex items-start gap-3"
                      >
                        <div
                          className={`w-9 h-9 rounded-lg ${portal.accentBg} ${portal.accentText} flex items-center justify-center flex-shrink-0`}
                        >
                          {ACTOR_ICONS[portal.slug]}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-1">
                            <p className="text-xs font-bold text-white group-hover:text-teal-300 truncate">
                              {portal.shortTitle}
                            </p>
                            <ArrowRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-teal-300 flex-shrink-0" />
                          </div>
                          <p className="text-[11px] text-slate-400 mt-0.5 line-clamp-1">
                            {isCurrentActor ? 'Signed in • Open Dashboard' : `Login → ${portal.dashboardPath}`}
                          </p>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          6. FREQUENTLY ASKED QUESTIONS
      ========================================================================= */}
      <section className="py-12 sm:py-16 bg-slate-50 border-b border-slate-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="text-center space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-teal-800 bg-teal-50 px-3 py-1 rounded-full border border-teal-200">
              Clear &amp; Transparent Answers
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="space-y-3">
            {faqs.map((faq, index) => {
              const isOpen = activeFaq === index;
              return (
                <div
                  key={index}
                  className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden transition-all"
                >
                  <button
                    type="button"
                    onClick={() => setActiveFaq(isOpen ? null : index)}
                    className="w-full p-4 sm:p-5 text-left font-bold text-xs sm:text-sm text-slate-900 flex items-center justify-between gap-4 hover:bg-slate-50 cursor-pointer"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-teal-600 transition-transform flex-shrink-0 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-4 sm:px-5 pb-5 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* =========================================================================
          7. BOTTOM CALL TO ACTION
      ========================================================================= */}
      <section className="py-12 sm:py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="p-6 sm:p-12 rounded-3xl bg-slate-900 text-white border border-slate-800 flex flex-col md:flex-row items-center justify-between gap-6 sm:gap-8 shadow-sm">
            <div className="space-y-3 text-center md:text-left">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Support &amp; Verification Desk
              </span>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                Ready to Resolve a Civic Issue?
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 max-w-lg leading-relaxed">
                Connect directly with the responsible authority. File a grievance in minutes or sign into your role portal.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 w-full md:w-auto">
              <Link
                href="/complaints/new"
                className="px-6 py-3.5 rounded-xl bg-white hover:bg-slate-100 text-slate-900 font-bold text-xs sm:text-sm transition-colors flex items-center justify-center gap-2"
              >
                <span>File a Grievance Now</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/login"
                className="px-6 py-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs sm:text-sm border border-slate-700 transition-colors flex items-center justify-center gap-2"
              >
                <LogIn className="w-4 h-4 text-slate-300" />
                <span>Sign In to Dashboard</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
