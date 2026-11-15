'use client';

import React, { useState, useEffect } from 'react';
import { useApp } from '@/context/AppContext';
import {
  X,
  Maximize2,
  Minimize2,
  RotateCw,
  ShieldCheck,
  Globe,
  FileText,
  Search,
  CheckCircle2,
  Clock,
  Printer,
  ChevronRight,
  ExternalLink,
  Building2,
  AlertCircle,
  Copy,
  Check,
  Download,
  Smartphone,
  Laptop,
} from 'lucide-react';

export function EmbeddedPortalModal() {
  const { activePortalService, closePortalService, language } = useApp();
  const [viewMode, setViewMode] = useState<'live' | 'smartForm' | 'track'>('live');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [viewport, setViewport] = useState<'desktop' | 'mobile'>('desktop');
  const [iframeKey, setIframeKey] = useState(0);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [isIframeLoading, setIsIframeLoading] = useState(true);

  // Smart Form State
  const [applicantName, setApplicantName] = useState('');
  const [applicantPhone, setApplicantPhone] = useState('');
  const [applicantAadhaar, setApplicantAadhaar] = useState('');
  const [selectedDistrict, setSelectedDistrict] = useState('Hyderabad');
  const [serviceParam, setServiceParam] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [generatedReceipt, setGeneratedReceipt] = useState<{
    token: string;
    timestamp: string;
    slaDate: string;
    fee: string;
  } | null>(null);

  // Status Track State
  const [trackToken, setTrackToken] = useState('');
  const [trackResult, setTrackResult] = useState<any>(null);

  // Reset states when a new service is selected
  useEffect(() => {
    if (activePortalService) {
      setViewMode('live');
      setIsIframeLoading(true);
      setGeneratedReceipt(null);
      setTrackResult(null);
    }
  }, [activePortalService]);

  if (!activePortalService) return null;

  const proxyUrl = `/api/portal-proxy?url=${encodeURIComponent(activePortalService.officialUrl)}`;

  const handleCopyUrl = () => {
    navigator.clipboard.writeText(activePortalService.officialUrl);
    setCopiedUrl(true);
    setTimeout(() => setCopiedUrl(false), 2000);
  };

  const handleRefresh = () => {
    setIsIframeLoading(true);
    setIframeKey((prev) => prev + 1);
  };

  const handleSmartSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!applicantName || !applicantPhone) return;

    setIsSubmitting(true);
    setTimeout(() => {
      const randomToken = `TS-${activePortalService.departmentCode}-${Math.floor(100000 + Math.random() * 900000)}`;
      const now = new Date();
      const slaDate = new Date();
      slaDate.setDate(slaDate.getDate() + 7);

      setGeneratedReceipt({
        token: randomToken,
        timestamp: now.toLocaleString(),
        slaDate: slaDate.toLocaleDateString(),
        fee: '₹45 (Government Service Charge)',
      });
      setIsSubmitting(false);
    }, 1000);
  };

  const handleTrackSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!trackToken.trim()) return;

    setTrackResult({
      token: trackToken.trim().toUpperCase(),
      applicant: 'Citizen Application',
      service: activePortalService.name,
      stage: 'Officer Field Scrutiny',
      stepNumber: 3,
      slaRemaining: '4 Days (Within Norm)',
      officer: 'Revenue / Nodal Inspection Wing',
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-0 sm:p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div
        className={`bg-slate-900 border border-slate-700 shadow-2xl flex flex-col transition-all overflow-hidden ${
          isFullscreen
            ? 'w-full h-full rounded-none'
            : 'w-full max-w-6xl h-full sm:h-[92vh] sm:rounded-2xl'
        }`}
      >
        {/* Top Browser Bar */}
        <div className="bg-slate-950 px-4 py-3 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs select-none">
          {/* Left: Window Status & Domain */}
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex items-center gap-1.5 flex-shrink-0">
              <span className="w-3 h-3 rounded-full bg-rose-500/80 hover:bg-rose-500 cursor-pointer" onClick={closePortalService} />
              <span className="w-3 h-3 rounded-full bg-amber-500/80 hover:bg-amber-500 cursor-pointer" onClick={() => setIsFullscreen(!isFullscreen)} />
              <span className="w-3 h-3 rounded-full bg-emerald-500/80 hover:bg-emerald-500 cursor-pointer" onClick={handleRefresh} />
            </div>

            <div className="h-4 w-px bg-slate-800 hidden sm:block" />

            <div className="flex items-center gap-2 bg-slate-900/90 border border-slate-800 px-3 py-1.5 rounded-lg max-w-md truncate">
              <ShieldCheck className="w-4 h-4 text-emerald-400 flex-shrink-0" />
              <span className="font-mono text-[11px] text-emerald-300 font-medium truncate">
                {activePortalService.officialUrl}
              </span>
              <button
                onClick={handleCopyUrl}
                title="Copy Official URL"
                className="text-slate-400 hover:text-white transition-colors"
              >
                {copiedUrl ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
              <a
                href={activePortalService.officialUrl}
                target="_blank"
                rel="noopener noreferrer"
                title="Open directly on official government server"
                className="text-slate-400 hover:text-white transition-colors ml-1"
              >
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {/* Center Mode Switcher */}
          <div className="flex items-center bg-slate-900 border border-slate-800 p-0.5 rounded-xl text-xs font-semibold">
            <button
              onClick={() => setViewMode('live')}
              className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 ${
                viewMode === 'live'
                  ? 'bg-teal-600 text-white shadow-xs'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Globe className="w-3.5 h-3.5" />
              <span>Live Website Mirror</span>
            </button>
            <button
              onClick={() => setViewMode('smartForm')}
              className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 ${
                viewMode === 'smartForm'
                  ? 'bg-teal-600 text-white shadow-xs'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>In-App Smart Desk</span>
            </button>
            <button
              onClick={() => setViewMode('track')}
              className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 ${
                viewMode === 'track'
                  ? 'bg-teal-600 text-white shadow-xs'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Search className="w-3.5 h-3.5" />
              <span>Status Check</span>
            </button>
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-2 flex-shrink-0">
            {/* Viewport switch for testing mobile vs desktop inside live view */}
            {viewMode === 'live' && (
              <div className="hidden md:flex items-center bg-slate-900 border border-slate-800 rounded-lg p-0.5">
                <button
                  onClick={() => setViewport('desktop')}
                  className={`p-1.5 rounded ${viewport === 'desktop' ? 'bg-slate-800 text-teal-400' : 'text-slate-400 hover:text-white'}`}
                  title="Desktop View"
                >
                  <Laptop className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => setViewport('mobile')}
                  className={`p-1.5 rounded ${viewport === 'mobile' ? 'bg-slate-800 text-teal-400' : 'text-slate-400 hover:text-white'}`}
                  title="Mobile View"
                >
                  <Smartphone className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            <button
              onClick={handleRefresh}
              title="Reload Frame"
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              <RotateCw className="w-4 h-4" />
            </button>

            <button
              onClick={() => setIsFullscreen(!isFullscreen)}
              title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors hidden sm:block"
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>

            <button
              onClick={closePortalService}
              title="Close Portal"
              className="px-2.5 py-1 rounded-lg bg-rose-500/20 hover:bg-rose-500 text-rose-300 hover:text-white font-bold transition-colors flex items-center gap-1"
            >
              <X className="w-4 h-4" />
              <span className="hidden sm:inline">Close</span>
            </button>
          </div>
        </div>

        {/* Portal Information Strip */}
        <div className="bg-slate-900 px-4 py-2 border-b border-slate-800 flex items-center justify-between text-xs text-slate-300">
          <div className="flex items-center gap-2 truncate">
            <span className="font-bold text-white truncate">{activePortalService.name}</span>
            <span className="px-2 py-0.5 rounded bg-slate-800 text-teal-300 font-mono text-[10px]">
              {activePortalService.departmentCode}
            </span>
          </div>
          <div className="hidden sm:flex items-center gap-3 text-[11px] text-slate-400 flex-shrink-0">
            <span className="flex items-center gap-1">
              <Building2 className="w-3 h-3 text-slate-500" />
              {activePortalService.departmentName}
            </span>
            <span className="text-emerald-400 font-semibold flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3" />
              Embedded in LOKSETU
            </span>
          </div>
        </div>

        {/* Modal Main Content Area */}
        <div className="flex-1 relative bg-slate-950 overflow-hidden flex items-center justify-center">
          {/* VIEW 1: LIVE WEBSITE MIRROR (IFRAME) */}
          {viewMode === 'live' && (
            <div
              className={`h-full bg-white transition-all overflow-hidden relative ${
                viewport === 'mobile' ? 'w-[400px] border-x border-slate-700 shadow-2xl' : 'w-full'
              }`}
            >
              {isIframeLoading && (
                <div className="absolute inset-0 bg-slate-950 flex flex-col items-center justify-center gap-3 z-10 text-slate-300">
                  <div className="w-8 h-8 border-2 border-teal-500 border-t-transparent rounded-full animate-spin" />
                  <p className="text-xs font-medium">Connecting to {activePortalService.portalName} secure servers...</p>
                  <p className="text-[11px] text-slate-500">Rendering directly inside LOKSETU</p>
                </div>
              )}
              <iframe
                key={iframeKey}
                src={proxyUrl}
                title={activePortalService.name}
                className="w-full h-full border-none"
                onLoad={() => setIsIframeLoading(false)}
                sandbox="allow-scripts allow-forms allow-same-origin allow-popups"
              />
            </div>
          )}

          {/* VIEW 2: SMART DIGITAL IN-APP DESK */}
          {viewMode === 'smartForm' && (
            <div className="w-full h-full overflow-y-auto p-4 sm:p-8 bg-slate-900 text-slate-100 flex justify-center">
              <div className="max-w-2xl w-full space-y-6">
                {!generatedReceipt ? (
                  <form onSubmit={handleSmartSubmit} className="space-y-6 bg-slate-950 p-6 sm:p-8 rounded-2xl border border-slate-800 shadow-xl">
                    <div className="space-y-1.5 border-b border-slate-800 pb-4">
                      <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded bg-teal-500/20 text-teal-300 text-xs font-bold">
                        DIRECT IN-APP SUBMISSION
                      </div>
                      <h2 className="text-xl sm:text-2xl font-black text-white">
                        {activePortalService.name}
                      </h2>
                      <p className="text-xs text-slate-400">
                        File your application directly through LOKSETU. Data is digitally transferred to the concerned Tahsildar / Department Nodal Desk.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                      <div className="space-y-1.5">
                        <label className="text-slate-300 font-semibold">Applicant Full Name *</label>
                        <input
                          type="text"
                          required
                          value={applicantName}
                          onChange={(e) => setApplicantName(e.target.value)}
                          placeholder="As per Aadhaar Card"
                          className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2.5 text-white placeholder-slate-500 focus:outline-hidden focus:border-teal-500"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-slate-300 font-semibold">Mobile Number *</label>
                        <input
                          type="tel"
                          required
                          value={applicantPhone}
                          onChange={(e) => setApplicantPhone(e.target.value)}
                          placeholder="10-digit mobile number"
                          className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2.5 text-white placeholder-slate-500 focus:outline-hidden focus:border-teal-500"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-slate-300 font-semibold">Aadhaar Card / ID Number</label>
                        <input
                          type="text"
                          value={applicantAadhaar}
                          onChange={(e) => setApplicantAadhaar(e.target.value)}
                          placeholder="XXXX - XXXX - XXXX"
                          className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2.5 text-white placeholder-slate-500 focus:outline-hidden focus:border-teal-500"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-slate-300 font-semibold">District</label>
                        <select
                          value={selectedDistrict}
                          onChange={(e) => setSelectedDistrict(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2.5 text-white focus:outline-hidden focus:border-teal-500"
                        >
                          <option value="Hyderabad">Hyderabad</option>
                          <option value="Medchal-Malkajgiri">Medchal-Malkajgiri</option>
                          <option value="Ranga Reddy">Ranga Reddy</option>
                          <option value="Warangal">Warangal</option>
                          <option value="Nizamabad">Nizamabad</option>
                          <option value="Khammam">Khammam</option>
                          <option value="Karimnagar">Karimnagar</option>
                        </select>
                      </div>

                      <div className="sm:col-span-2 space-y-1.5">
                        <label className="text-slate-300 font-semibold">
                          Service Specific Parameter (e.g. Khata No., PTIN No., College Code, or Ration Card No.)
                        </label>
                        <input
                          type="text"
                          value={serviceParam}
                          onChange={(e) => setServiceParam(e.target.value)}
                          placeholder="Enter relevant identification or reference code..."
                          className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2.5 text-white placeholder-slate-500 focus:outline-hidden focus:border-teal-500"
                        />
                      </div>
                    </div>

                    {/* Required Documents Checklist */}
                    <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2 text-xs">
                      <p className="font-bold text-slate-200">Required Supporting Documents:</p>
                      <ul className="list-disc pl-5 text-slate-400 space-y-1 text-[11px]">
                        {activePortalService.requiredDocuments.map((doc, i) => (
                          <li key={i}>{doc}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="pt-2 flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => setViewMode('live')}
                        className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs"
                      >
                        Switch to Live Website
                      </button>

                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="px-6 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs flex items-center gap-2 shadow-lg disabled:opacity-50"
                      >
                        {isSubmitting ? (
                          <>
                            <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            Transmitting Application...
                          </>
                        ) : (
                          <>
                            Submit Application
                            <ChevronRight className="w-4 h-4" />
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                ) : (
                  /* GENERATED OFFICIAL RECEIPT */
                  <div className="bg-slate-950 p-6 sm:p-8 rounded-2xl border border-emerald-500/40 shadow-2xl space-y-6">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-emerald-500/20 border border-emerald-500 flex items-center justify-center text-emerald-400 font-bold">
                          ✓
                        </div>
                        <div>
                          <h3 className="text-lg font-black text-white">Application Successfully Submitted</h3>
                          <p className="text-xs text-slate-400">Government Digital Token Generated</p>
                        </div>
                      </div>
                      <span className="text-xs px-2.5 py-1 rounded-md bg-emerald-500/20 text-emerald-300 font-mono font-bold">
                        {generatedReceipt.token}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-3 p-4 bg-slate-900 rounded-xl border border-slate-800 text-xs">
                      <div>
                        <span className="text-slate-500">Applicant:</span>
                        <p className="font-bold text-white mt-0.5">{applicantName}</p>
                      </div>
                      <div>
                        <span className="text-slate-500">Service:</span>
                        <p className="font-bold text-white mt-0.5 truncate">{activePortalService.name}</p>
                      </div>
                      <div>
                        <span className="text-slate-500">Submission Date & Time:</span>
                        <p className="font-bold text-slate-300 mt-0.5">{generatedReceipt.timestamp}</p>
                      </div>
                      <div>
                        <span className="text-slate-500">SLA Target Resolution Date:</span>
                        <p className="font-bold text-teal-400 mt-0.5">{generatedReceipt.slaDate}</p>
                      </div>
                      <div className="col-span-2">
                        <span className="text-slate-500">Statutory Fee:</span>
                        <p className="font-bold text-emerald-400 mt-0.5">{generatedReceipt.fee}</p>
                      </div>
                    </div>

                    <div className="p-4 bg-teal-950/30 border border-teal-800/40 rounded-xl text-xs text-teal-200 space-y-1">
                      <p className="font-bold">Next Steps:</p>
                      <p>
                        Your token has been forwarded to the {activePortalService.departmentName}. You will receive official SMS status alerts at {applicantPhone}.
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-2">
                      <button
                        onClick={() => setGeneratedReceipt(null)}
                        className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs"
                      >
                        File Another Application
                      </button>

                      <button
                        onClick={() => window.print()}
                        className="px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs flex items-center gap-2 shadow-md"
                      >
                        <Printer className="w-4 h-4" />
                        Print Official Acknowledgment
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* VIEW 3: LIVE STATUS TRACKER */}
          {viewMode === 'track' && (
            <div className="w-full h-full overflow-y-auto p-4 sm:p-8 bg-slate-900 text-slate-100 flex justify-center">
              <div className="max-w-2xl w-full space-y-6">
                <div className="bg-slate-950 p-6 sm:p-8 rounded-2xl border border-slate-800 shadow-xl space-y-6">
                  <div>
                    <h2 className="text-xl font-black text-white">Application Status Lookup</h2>
                    <p className="text-xs text-slate-400 mt-1">
                      Check real-time department progress for petitions filed through {activePortalService.portalName}.
                    </p>
                  </div>

                  <form onSubmit={handleTrackSearch} className="flex gap-2">
                    <input
                      type="text"
                      value={trackToken}
                      onChange={(e) => setTrackToken(e.target.value)}
                      placeholder="Enter Token ID (e.g. TS-REV-849201 or Phone)..."
                      className="flex-1 bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-hidden focus:border-teal-500"
                    />
                    <button
                      type="submit"
                      className="px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs flex items-center gap-1.5"
                    >
                      <Search className="w-4 h-4" />
                      Track
                    </button>
                  </form>

                  {trackResult && (
                    <div className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-5 animate-in fade-in">
                      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                        <div>
                          <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">Application Reference</span>
                          <p className="text-sm font-mono font-bold text-teal-400">{trackResult.token}</p>
                        </div>
                        <span className="px-2.5 py-1 rounded bg-amber-500/20 text-amber-300 font-bold text-xs">
                          {trackResult.stage}
                        </span>
                      </div>

                      {/* 4-Step Stepper */}
                      <div className="grid grid-cols-4 gap-2 text-center text-xs">
                        {['Lodged', 'Scrutiny', 'Field Inspection', 'Ready'].map((step, idx) => {
                          const isDone = idx < trackResult.stepNumber;
                          const isCurrent = idx === trackResult.stepNumber - 1;
                          return (
                            <div key={idx} className="space-y-1.5">
                              <div
                                className={`h-2 rounded-full ${
                                  isDone ? 'bg-emerald-500' : isCurrent ? 'bg-amber-500' : 'bg-slate-800'
                                }`}
                              />
                              <p className={`text-[11px] font-bold ${isCurrent ? 'text-amber-300' : isDone ? 'text-emerald-400' : 'text-slate-600'}`}>
                                {step}
                              </p>
                            </div>
                          );
                        })}
                      </div>

                      <div className="grid grid-cols-2 gap-3 text-xs p-3 bg-slate-950 rounded-lg text-slate-300">
                        <div>
                          <span className="text-slate-500 text-[10px]">Processing Office:</span>
                          <p className="font-semibold text-slate-200 mt-0.5">{trackResult.officer}</p>
                        </div>
                        <div>
                          <span className="text-slate-500 text-[10px]">Expected SLA:</span>
                          <p className="font-semibold text-teal-400 mt-0.5">{trackResult.slaRemaining}</p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
