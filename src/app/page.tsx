'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import { Logo } from '@/components/Logo';
import {
  ArrowRight,
  Sparkles,
  Search,
  ShieldCheck,
  Building2,
  Clock,
  CheckCircle2,
  AlertCircle,
  FileText,
  MapPin,
  ExternalLink,
  ChevronRight,
  Layers,
  BarChart3,
  Users,
  Compass,
  Cpu,
  HelpCircle,
  ChevronDown,
  PhoneCall,
  Mail,
  Scale,
  Award,
  Zap,
  Globe,
  Activity,
  ArrowUpRight,
  SlidersHorizontal,
} from 'lucide-react';

export default function HomePage() {
  const router = useRouter();
  const { complaints, services, switchRole, language, openPortalService } = useApp();

  const [trackInputId, setTrackInputId] = useState('');
  const [activeFaq, setActiveFaq] = useState<number | null>(0);
  const [serviceSearch, setServiceSearch] = useState('');
  const [heroTab, setHeroTab] = useState<'track' | 'services' | 'ai'>('track');

  // Calculate live statistics from context
  const totalCases = complaints.length;
  const resolvedCases = complaints.filter((c) => c.status === 'resolved' || c.status === 'closed').length;
  const pendingCases = complaints.filter((c) => c.status !== 'resolved' && c.status !== 'closed').length;
  const resolutionRate = Math.round((resolvedCases / totalCases) * 100);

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
      a: 'LOKSETU is an independent GovTech platform prototype designed to demonstrate modern digital public infrastructure. All official state portals (such as Telangana MeeSeva, Prajavani, GHMC, and ePASS) open directly inside LOKSETU with official verified protocols.',
    },
    {
      q: 'How does the AI Assistant assist in grievance registration?',
      a: 'The conversational AI understands complaints in English and Telugu. It identifies the responsible department, suggests priority, detects missing information (such as exact street names or landmarks), checks for duplicate complaints in the same locality, and prepares a structured draft. Crucially, AI never rejects a complaint—all decisions remain with authorized human officers.',
    },
    {
      q: 'What happens if a government officer does not resolve my issue in time?',
      a: 'Every complaint has an SLA (Service Level Agreement) timer (e.g., 24h, 48h). If an officer does not acknowledge or resolve the case within the deadline, the system automatically marks it overdue, sends alerts, and escalates the case to the Department Supervisor (Level 1) and District Collector (Level 2).',
    },
    {
      q: 'Can a citizen reopen a complaint if they are dissatisfied with the work?',
      a: 'Yes. Once an officer submits resolution evidence, the citizen receives a notification. If the issue persists, the citizen can dispute the resolution with a single click, which automatically flags the case for supervisory review and re-inspection.',
    },
    {
      q: 'How does LOKSETU protect citizen personal data?',
      a: 'LOKSETU is designed in strict alignment with the Digital Personal Data Protection (DPDP) Act, 2023. It enforces least-privilege role-based access, ensures citizens cannot see each other’s personal records, logs all official access in immutable audit trails, and utilizes synthetic data throughout this demonstration prototype.',
    },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 selection:bg-teal-500 selection:text-white">
      {/* =========================================================================
          1. HERO SECTION: ASYMMETRIC 2-COLUMN WITH CLEAR CTA HIERARCHY
      ========================================================================= */}
      <section className="relative overflow-hidden bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-white pt-12 pb-16 lg:pt-20 lg:pb-24 border-b border-slate-800">
        {/* Subtle geometric dot grid backdrop */}
        <div className="absolute inset-0 opacity-[0.07] bg-[radial-gradient(#38bdf8_1px,transparent_1px)] [background-size:20px_20px] pointer-events-none" />
        
        {/* Soft background glow accents */}
        <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-1/4 right-1/4 translate-x-1/2 translate-y-1/2 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
            
            {/* LEFT COLUMN: HERO NARRATIVE & PRIMARY CTAs (7 COLS) */}
            <div className="lg:col-span-7 space-y-7 text-left">
              
              {/* Category Pill Tag */}
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-teal-500/10 border border-teal-500/30 text-teal-300 text-xs font-semibold tracking-wide">
                <span className="w-2 h-2 rounded-full bg-teal-400 animate-pulse" />
                <span>Next-Gen GovTech • Digital Public Infrastructure</span>
              </div>

              {/* High-Impact Main Heading */}
              <div className="space-y-3">
                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-white leading-[1.08]">
                  Connecting Citizens.<br />
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-400 via-teal-300 to-emerald-400">
                    Empowering Governance.
                  </span>
                </h1>
                <p className="text-base sm:text-lg text-slate-300 max-w-2xl font-normal leading-relaxed">
                  LOKSETU bridges the gap between public grievances and government departments. File complaints with AI assistance, track SLA countdowns in real time, and access verified government services directly.
                </p>
              </div>

              {/* UNAMBIGUOUS CTA HIERARCHY */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
                {/* PRIMARY CTA: HIGHEST SALIENCE */}
                <Link
                  href="/complaints/new"
                  className="px-7 py-3.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-extrabold text-sm shadow-xl shadow-teal-500/20 transition-all flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-[0.98]"
                >
                  <span>File a Public Grievance</span>
                  <ArrowRight className="w-4 h-4 stroke-[2.5]" />
                </Link>

                {/* SECONDARY CTA: CLEAR SECONDARY AFFORDANCE */}
                <Link
                  href="/services"
                  className="px-6 py-3.5 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-slate-100 font-semibold text-sm border border-slate-700/80 hover:border-slate-600 transition-all flex items-center justify-center gap-2"
                >
                  <Building2 className="w-4 h-4 text-slate-400" />
                  <span>Browse Govt Portals</span>
                </Link>

                {/* TERTIARY CTA: SUBTLE TEXT LINK */}
                <Link
                  href="/assistant"
                  className="px-4 py-3.5 rounded-xl text-teal-400 hover:text-teal-300 hover:bg-slate-800/40 text-xs sm:text-sm font-semibold transition-colors flex items-center justify-center gap-1.5"
                >
                  <Sparkles className="w-4 h-4 text-teal-400" />
                  <span>Ask AI Assistant (తెలుగు / EN)</span>
                </Link>
              </div>

              {/* Trust & Compliance Micro-Badges */}
              <div className="pt-2 border-t border-slate-800/80 flex flex-wrap items-center gap-4 sm:gap-6 text-xs text-slate-400">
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

            {/* RIGHT COLUMN: INTERACTIVE CITIZEN ACTION HUB (5 COLS) */}
            <div className="lg:col-span-5">
              <div className="bg-slate-900/90 rounded-2xl border border-slate-800 shadow-2xl overflow-hidden backdrop-blur-md">
                
                {/* Action Hub Tabs */}
                <div className="grid grid-cols-3 bg-slate-950/80 border-b border-slate-800 p-1.5 text-xs font-semibold">
                  <button
                    onClick={() => setHeroTab('track')}
                    className={`py-2 px-3 rounded-xl transition-all flex items-center justify-center gap-1.5 ${
                      heroTab === 'track'
                        ? 'bg-teal-500 text-slate-950 font-bold shadow-xs'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <Search className="w-3.5 h-3.5" />
                    <span>Track ID</span>
                  </button>

                  <button
                    onClick={() => setHeroTab('services')}
                    className={`py-2 px-3 rounded-xl transition-all flex items-center justify-center gap-1.5 ${
                      heroTab === 'services'
                        ? 'bg-teal-500 text-slate-950 font-bold shadow-xs'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <Globe className="w-3.5 h-3.5" />
                    <span>Quick Portals</span>
                  </button>

                  <button
                    onClick={() => setHeroTab('ai')}
                    className={`py-2 px-3 rounded-xl transition-all flex items-center justify-center gap-1.5 ${
                      heroTab === 'ai'
                        ? 'bg-teal-500 text-slate-950 font-bold shadow-xs'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>AI Intake</span>
                  </button>
                </div>

                {/* Tab 1: Live Grievance Tracking */}
                {heroTab === 'track' && (
                  <div className="p-6 space-y-5 animate-in fade-in duration-150">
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
                          className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-950 border border-slate-700/80 text-sm text-white placeholder-slate-500 focus:outline-hidden focus:ring-2 focus:ring-teal-500/30 focus:border-teal-400 font-mono"
                        />
                      </div>

                      <button
                        type="submit"
                        className="w-full py-3 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-xs sm:text-sm transition-all flex items-center justify-center gap-2 shadow-md shadow-teal-500/10 cursor-pointer"
                      >
                        <span>Check Status & SLA Countdown</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </form>

                    {/* Quick Demo Chips */}
                    <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
                      <span>Click to test live:</span>
                      <div className="flex gap-2">
                        {['LKS-2026-7841', 'LKS-2026-7842', 'LKS-2026-7844'].map((id) => (
                          <button
                            key={id}
                            onClick={() => {
                              setTrackInputId(id);
                              router.push(`/complaints/${id}`);
                            }}
                            className="px-2 py-1 rounded bg-slate-800 text-teal-300 hover:bg-teal-500 hover:text-slate-950 font-mono text-[11px] font-semibold transition-colors"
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
                  <div className="p-6 space-y-4 animate-in fade-in duration-150">
                    <div>
                      <h3 className="text-base font-bold text-white flex items-center gap-2">
                        <Globe className="w-4 h-4 text-teal-400" />
                        Access Official State Portals
                      </h3>
                      <p className="text-xs text-slate-400 mt-1">
                        Opens verified government services directly inside LOKSETU without external redirects.
                      </p>
                    </div>

                    <div className="space-y-2">
                      {services.slice(0, 3).map((srv) => (
                        <div
                          key={srv.id}
                          onClick={() => openPortalService(srv)}
                          className="p-3 rounded-xl bg-slate-950 hover:bg-slate-800/80 border border-slate-800 hover:border-teal-500/50 transition-all flex items-center justify-between cursor-pointer group"
                        >
                          <div className="truncate pr-3">
                            <p className="text-xs font-bold text-white group-hover:text-teal-300 truncate">
                              {srv.name}
                            </p>
                            <p className="text-[11px] text-slate-400 truncate">{srv.departmentName}</p>
                          </div>
                          <span className="px-2.5 py-1 rounded-lg bg-teal-500/10 text-teal-300 text-xs font-bold flex items-center gap-1 flex-shrink-0 group-hover:bg-teal-500 group-hover:text-slate-950 transition-colors">
                            Launch
                            <ArrowUpRight className="w-3 h-3" />
                          </span>
                        </div>
                      ))}
                    </div>

                    <Link
                      href="/services"
                      className="block text-center text-xs text-teal-400 hover:text-teal-300 font-semibold pt-1"
                    >
                      View all {services.length} government schemes & services →
                    </Link>
                  </div>
                )}

                {/* Tab 3: AI Intake Prompt */}
                {heroTab === 'ai' && (
                  <div className="p-6 space-y-4 animate-in fade-in duration-150">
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
                          className="block p-2.5 rounded-lg bg-slate-950 hover:bg-teal-950/30 border border-slate-800 hover:border-teal-500/40 text-slate-300 hover:text-teal-200 transition-colors"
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
          2. LIVE ACCOUNTABILITY METRICS PULSE BAR
      ========================================================================= */}
      <section className="bg-slate-900 border-b border-slate-800 py-8 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            
            <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-teal-500/10 border border-teal-500/20 text-teal-400 flex items-center justify-center flex-shrink-0">
                <FileText className="w-6 h-6" />
              </div>
              <div>
                <p className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">{totalCases}</p>
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Cases Monitored</p>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center flex-shrink-0">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div>
                <p className="text-2xl sm:text-3xl font-extrabold text-emerald-400 tracking-tight">{resolutionRate}%</p>
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Resolution Rate</p>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-sky-500/10 border border-sky-500/20 text-sky-400 flex items-center justify-center flex-shrink-0">
                <Clock className="w-6 h-6" />
              </div>
              <div>
                <p className="text-2xl sm:text-3xl font-extrabold text-sky-400 tracking-tight">28.4 hrs</p>
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Avg SLA Turnaround</p>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center flex-shrink-0">
                <Building2 className="w-6 h-6" />
              </div>
              <div>
                <p className="text-2xl sm:text-3xl font-extrabold text-amber-400 tracking-tight">8</p>
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">State Departments</p>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* =========================================================================
          3. HOW IT WORKS: CLEAR 5-STAGE CIVIC PIPELINE
      ========================================================================= */}
      <section className="py-16 sm:py-20 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          
          {/* Section Header */}
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-teal-800 bg-teal-50 px-3 py-1 rounded-full border border-teal-200">
              Accountability Pipeline
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              How LOKSETU Resolves Grievances
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              From natural-language citizen submission to field resolution and citizen audit, every step is transparent and timestamped.
            </p>
          </div>

          {/* Stepper Pipeline Cards */}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4 relative">
            
            {/* Step 1 */}
            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200 hover:border-teal-400 transition-all flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-xl bg-teal-100 text-teal-800 font-black flex items-center justify-center text-sm mb-4">
                  01
                </div>
                <h3 className="text-sm font-bold text-slate-900">Intake & Assistance</h3>
                <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                  Citizen reports issue in Telugu or English. Photos and live GPS coordinates attached automatically.
                </p>
              </div>
              <span className="text-[11px] font-semibold text-teal-700 mt-4 pt-3 border-t border-slate-200 block">
                Instant Token Assigned
              </span>
            </div>

            {/* Step 2 */}
            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200 hover:border-sky-400 transition-all flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-xl bg-sky-100 text-sky-800 font-black flex items-center justify-center text-sm mb-4">
                  02
                </div>
                <h3 className="text-sm font-bold text-slate-900">AI Classification</h3>
                <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                  Assesses urgency, detects duplicates in the same locality, and maps to the correct administrative officer.
                </p>
              </div>
              <span className="text-[11px] font-semibold text-sky-700 mt-4 pt-3 border-t border-slate-200 block">
                Target SLA Bound (24-48h)
              </span>
            </div>

            {/* Step 3 */}
            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200 hover:border-amber-400 transition-all flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-800 font-black flex items-center justify-center text-sm mb-4">
                  03
                </div>
                <h3 className="text-sm font-bold text-slate-900">Officer Workbench</h3>
                <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                  Field officer acknowledges case, dispatches maintenance crew, and monitors active countdown clock.
                </p>
              </div>
              <span className="text-[11px] font-semibold text-amber-700 mt-4 pt-3 border-t border-slate-200 block">
                Auto-Escalation If Overdue
              </span>
            </div>

            {/* Step 4 */}
            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200 hover:border-emerald-400 transition-all flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-800 font-black flex items-center justify-center text-sm mb-4">
                  04
                </div>
                <h3 className="text-sm font-bold text-slate-900">Evidence Resolution</h3>
                <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                  Officer uploads physical photographic proof of completed repairs before marking the complaint resolved.
                </p>
              </div>
              <span className="text-[11px] font-semibold text-emerald-700 mt-4 pt-3 border-t border-slate-200 block">
                Proof Uploaded to Audit Log
              </span>
            </div>

            {/* Step 5 */}
            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200 hover:border-purple-400 transition-all flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-xl bg-purple-100 text-purple-800 font-black flex items-center justify-center text-sm mb-4">
                  05
                </div>
                <h3 className="text-sm font-bold text-slate-900">Citizen Verification</h3>
                <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                  Citizen receives closure notification, rates satisfaction, and can dispute or reopen with 1 click if dissatisfied.
                </p>
              </div>
              <span className="text-[11px] font-semibold text-purple-700 mt-4 pt-3 border-t border-slate-200 block">
                Citizen Closes the Loop
              </span>
            </div>

          </div>
        </div>
      </section>

      {/* =========================================================================
          4. UNIFIED GOVERNMENT SERVICES REPOSITORY (IN-APP LAUNCHER)
      ========================================================================= */}
      <section className="py-16 sm:py-20 bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          
          <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-4">
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-teal-800 bg-teal-50 px-3 py-1 rounded-full border border-teal-200">
                Verified Public Infrastructure
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                Unified Government Services Directory
              </h2>
              <p className="text-sm text-slate-600 max-w-2xl leading-relaxed">
                Direct access to statutory welfare schemes, certificate portals, and municipal services across Telangana and Central Government—embedded without redirects.
              </p>
            </div>

            <Link
              href="/services"
              className="px-5 py-2.5 text-xs sm:text-sm font-bold text-teal-800 hover:text-teal-900 bg-white hover:bg-teal-50 rounded-xl border border-teal-200 shadow-xs flex items-center gap-1.5 transition-colors flex-shrink-0"
            >
              <span>View All {services.length} Services</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredServices.map((srv) => (
              <div
                key={srv.id}
                className="p-6 rounded-2xl bg-white border border-slate-200 hover:border-teal-400 hover:shadow-lg transition-all flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-700">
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

                <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="text-xs font-semibold text-slate-500">{srv.departmentCode}</span>
                  <button
                    onClick={() => openPortalService(srv)}
                    className="px-3.5 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs transition-colors flex items-center gap-1.5 shadow-xs cursor-pointer"
                  >
                    <Globe className="w-3.5 h-3.5" />
                    Open in Website
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================================
          5. ROLE-BASED ACCESS LAUNCHER (PRESENTATION SHOWCASE)
      ========================================================================= */}
      <section className="py-16 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            
            <div className="lg:col-span-6 space-y-4">
              <span className="text-xs font-bold uppercase tracking-wider text-teal-800 bg-teal-50 px-3 py-1 rounded-full border border-teal-200">
                Persona Workbenches
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                Tailored Interfaces for Every Civic Stakeholder
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                LOKSETU enforces strict role-based separation: citizens enjoy privacy while tracking their issues, field officers access an evidence-backed task queue, and district collectors inspect high-level geographic heatmaps.
              </p>
              
              <div className="grid grid-cols-2 gap-3 pt-2 text-xs">
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                  <p className="font-bold text-slate-900">Citizen Tracker</p>
                  <p className="text-slate-500 mt-0.5">SLA countdowns, SMS alerts, dispute filing</p>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                  <p className="font-bold text-slate-900">Officer Desk</p>
                  <p className="text-slate-500 mt-0.5">Work queue, photo upload, SLA compliance</p>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                  <p className="font-bold text-slate-900">Supervisor Queue</p>
                  <p className="text-slate-500 mt-0.5">Department escalations & reassignments</p>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                  <p className="font-bold text-slate-900">Collector Heatmap</p>
                  <p className="text-slate-500 mt-0.5">District analytics & systemic problem alerts</p>
                </div>
              </div>
            </div>

            {/* Interactive Role Switcher Card */}
            <div className="lg:col-span-6">
              <div className="p-6 sm:p-8 rounded-3xl bg-slate-950 text-white border border-slate-800 shadow-2xl space-y-5">
                <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                  <div className="flex items-center gap-2.5">
                    <Users className="w-5 h-5 text-teal-400" />
                    <h3 className="font-bold text-base text-white">Experience LOKSETU Dashboards</h3>
                  </div>
                  <span className="text-xs bg-teal-500/20 text-teal-300 px-2.5 py-0.5 rounded-full font-mono font-semibold">
                    1-Click Switch
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-400">
                  Select any persona below to launch their customized dashboard interface:
                </p>

                <div className="grid grid-cols-2 gap-2.5 text-left">
                  <button
                    onClick={() => {
                      switchRole('citizen');
                      router.push('/dashboard/citizen');
                    }}
                    className="p-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-teal-500/50 transition-all group cursor-pointer"
                  >
                    <p className="text-xs font-bold text-white group-hover:text-teal-300">👤 Citizen</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">Submit, track, dispute</p>
                  </button>

                  <button
                    onClick={() => {
                      switchRole('officer');
                      router.push('/dashboard/officer');
                    }}
                    className="p-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-teal-500/50 transition-all group cursor-pointer"
                  >
                    <p className="text-xs font-bold text-white group-hover:text-teal-300">🛠️ Field Officer</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">Workbench, SLA, evidence</p>
                  </button>

                  <button
                    onClick={() => {
                      switchRole('supervisor');
                      router.push('/dashboard/supervisor');
                    }}
                    className="p-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-teal-500/50 transition-all group cursor-pointer"
                  >
                    <p className="text-xs font-bold text-white group-hover:text-teal-300">🛡️ Supervisor</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">Queue & reassignments</p>
                  </button>

                  <button
                    onClick={() => {
                      switchRole('collector');
                      router.push('/dashboard/collector');
                    }}
                    className="p-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-teal-500/50 transition-all group cursor-pointer"
                  >
                    <p className="text-xs font-bold text-white group-hover:text-teal-300">🏛️ District Collector</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">District heatmap & audit</p>
                  </button>

                  <button
                    onClick={() => {
                      switchRole('state_admin');
                      router.push('/dashboard/state');
                    }}
                    className="p-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-teal-500/50 transition-all group cursor-pointer"
                  >
                    <p className="text-xs font-bold text-white group-hover:text-teal-300">🌐 State Admin</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">Statewide analytics</p>
                  </button>

                  <button
                    onClick={() => {
                      switchRole('platform_admin');
                      router.push('/dashboard/platform');
                    }}
                    className="p-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-teal-500/50 transition-all group cursor-pointer"
                  >
                    <p className="text-xs font-bold text-white group-hover:text-teal-300">⚙️ Platform Admin</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">SLA & AI thresholds</p>
                  </button>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* =========================================================================
          6. FREQUENTLY ASKED QUESTIONS
      ========================================================================= */}
      <section className="py-16 bg-slate-50 border-b border-slate-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="text-center space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-teal-800 bg-teal-50 px-3 py-1 rounded-full border border-teal-200">
              Clear & Transparent Answers
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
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
                    onClick={() => setActiveFaq(isOpen ? null : index)}
                    className="w-full p-4 sm:p-5 text-left font-bold text-xs sm:text-sm text-slate-900 flex items-center justify-between gap-4 hover:bg-slate-50 cursor-pointer"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-500 transition-transform flex-shrink-0 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-5 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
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
      <section className="py-14 sm:py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="p-8 sm:p-12 rounded-3xl bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 text-white border border-slate-800 flex flex-col md:flex-row items-center justify-between gap-8 shadow-xl">
            <div className="space-y-3 text-center md:text-left">
              <span className="text-xs font-bold text-teal-400 uppercase tracking-wider">
                Support & Verification Desk
              </span>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                Ready to Resolve a Civic Issue?
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 max-w-lg leading-relaxed">
                Connect directly with the responsible authority. File a grievance in minutes or launch an official government service.
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/complaints/new"
                className="px-6 py-3.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-extrabold text-xs sm:text-sm transition-all flex items-center gap-2 shadow-lg shadow-teal-500/20"
              >
                <span>File a Grievance Now</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/services"
                className="px-6 py-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs sm:text-sm border border-slate-700 transition-colors"
              >
                Browse Services Directory
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
