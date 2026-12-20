'use client';

import React, { useState, useEffect } from 'react';
import { GovernmentService } from '@/types';
import { useApp } from '@/context/AppContext';
import {
  X,
  ExternalLink,
  CheckCircle2,
  FileText,
  FileCheck,
  ChevronRight,
  Copy,
  Check,
  ClipboardList,
  Sparkles,
  BookmarkCheck,
  Trash2,
  ShieldCheck,
} from 'lucide-react';

export interface SavedServiceApplication {
  id: string;
  serviceId: string;
  serviceName: string;
  portalName: string;
  referenceNumber: string;
  notes: string;
  savedAt: string;
}

const SAVED_APPS_STORAGE_KEY = 'loksetu_saved_service_apps_v1';

export function loadSavedServiceApplications(): SavedServiceApplication[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(SAVED_APPS_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as SavedServiceApplication[]) : [];
  } catch {
    return [];
  }
}

interface ServiceAssistantModalProps {
  service: GovernmentService | null;
  onClose: () => void;
  onApplicationsChange?: (apps: SavedServiceApplication[]) => void;
}

export const ServiceAssistantModal: React.FC<ServiceAssistantModalProps> = ({
  service,
  onClose,
  onApplicationsChange,
}) => {
  const { currentUser } = useApp();
  const [activeTab, setActiveTab] = useState<'checklist' | 'prefill' | 'tracker'>('checklist');
  const [checkedDocs, setCheckedDocs] = useState<Record<number, boolean>>({});
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Quick-fill prep fields
  const [applicantName, setApplicantName] = useState(currentUser.name || '');
  const [applicantPhone, setApplicantPhone] = useState(currentUser.phone || '');
  const [applicantEmail, setApplicantEmail] = useState(currentUser.email || '');
  const [applicantDistrict, setApplicantDistrict] = useState(currentUser.district || 'Hyderabad');
  const [applicantMandal, setApplicantMandal] = useState(currentUser.mandal || '');

  // Saved acknowledgement tracker
  const [savedApps, setSavedApps] = useState<SavedServiceApplication[]>([]);
  const [refNumber, setRefNumber] = useState('');
  const [refNotes, setRefNotes] = useState('');

  useEffect(() => {
    setSavedApps(loadSavedServiceApplications());
    fetch('/api/service-applications')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.configured && Array.isArray(data.applications)) {
          setSavedApps(data.applications);
          onApplicationsChange?.(data.applications);
        }
      })
      .catch(() => {});
  }, [onApplicationsChange]);

  useEffect(() => {
    setActiveTab('checklist');
    setCheckedDocs({});
    setCopiedKey(null);
    setRefNumber('');
    setRefNotes('');
  }, [service?.id]);

  if (!service) return null;

  const totalDocs = service.requiredDocuments.length;
  const readyDocsCount = Object.values(checkedDocs).filter(Boolean).length;
  const readinessPct = totalDocs > 0 ? Math.round((readyDocsCount / totalDocs) * 100) : 100;

  const toggleDoc = (idx: number) => {
    setCheckedDocs((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const copyValue = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // Clipboard API unavailable
    }
  };

  const copyAllSummary = () => {
    const summary = [
      `Service: ${service.name}`,
      `Portal: ${service.portalName} (${service.officialUrl})`,
      `Applicant Name: ${applicantName}`,
      `Mobile: ${applicantPhone}`,
      `Email: ${applicantEmail}`,
      `District: ${applicantDistrict}`,
      applicantMandal ? `Mandal: ${applicantMandal}` : '',
    ]
      .filter(Boolean)
      .join('\n');
    copyValue('all', summary);
  };

  const handleSaveReference = (e: React.FormEvent) => {
    e.preventDefault();
    if (!refNumber.trim()) return;

    const newEntry: SavedServiceApplication = {
      id: `app-${Date.now()}`,
      serviceId: service.id,
      serviceName: service.name,
      portalName: service.portalName,
      referenceNumber: refNumber.trim(),
      notes: refNotes.trim(),
      savedAt: new Date().toISOString(),
    };

    const updated = [newEntry, ...savedApps];
    setSavedApps(updated);
    localStorage.setItem(SAVED_APPS_STORAGE_KEY, JSON.stringify(updated));
    onApplicationsChange?.(updated);
    setRefNumber('');
    setRefNotes('');
    fetch('/api/service-applications', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...newEntry, userId: currentUser.id }),
    }).catch(() => {});
  };

  const handleDeleteReference = (id: string) => {
    const updated = savedApps.filter((a) => a.id !== id);
    setSavedApps(updated);
    localStorage.setItem(SAVED_APPS_STORAGE_KEY, JSON.stringify(updated));
    onApplicationsChange?.(updated);
    fetch(`/api/service-applications/${id}`, { method: 'DELETE' }).catch(() => {});
  };

  const serviceApps = savedApps.filter((a) => a.serviceId === service.id);

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-950/70 backdrop-blur-xs">
      <div className="bg-white rounded-t-3xl sm:rounded-3xl max-w-2xl w-full max-h-[92dvh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden">
        {/* Header */}
        <div className="p-4 sm:p-6 pb-3 sm:pb-4 border-b border-slate-200 relative">
          <button
            onClick={onClose}
            aria-label="Close service assistant"
            className="absolute right-4 top-4 sm:right-5 sm:top-5 p-2 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 pr-10">
            <span className="text-[11px] sm:text-xs font-bold px-2.5 py-0.5 rounded bg-teal-100 text-teal-800">
              {service.category}
            </span>
            <span className="text-[11px] sm:text-xs font-medium text-slate-500">{service.departmentCode}</span>
            <span className="text-[11px] sm:text-xs font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 inline-flex items-center gap-1">
              <ShieldCheck className="w-3 h-3" />
              Direct Official Portal
            </span>
          </div>

          <h2 className="text-lg sm:text-2xl font-black text-slate-900 leading-tight mt-2 pr-8">
            {service.name}
          </h2>
          {service.nameTe && (
            <p className="text-xs sm:text-sm text-slate-500 font-semibold mt-0.5">{service.nameTe}</p>
          )}

          {/* Tab Switcher */}
          <div className="flex items-center gap-2 mt-3 sm:mt-4 overflow-x-auto no-scrollbar pb-0.5">
            <button
              onClick={() => setActiveTab('checklist')}
              className={`px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-colors flex items-center gap-1.5 cursor-pointer flex-shrink-0 ${
                activeTab === 'checklist'
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              <ClipboardList className="w-3.5 h-3.5" />
              1. Checklist ({readyDocsCount}/{totalDocs})
            </button>
            <button
              onClick={() => setActiveTab('prefill')}
              className={`px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-colors flex items-center gap-1.5 cursor-pointer flex-shrink-0 ${
                activeTab === 'prefill'
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              2. Quick-Fill Prep
            </button>
            <button
              onClick={() => setActiveTab('tracker')}
              className={`px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-colors flex items-center gap-1.5 cursor-pointer flex-shrink-0 ${
                activeTab === 'tracker'
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              <BookmarkCheck className="w-3.5 h-3.5" />
              3. Save Ref ID ({serviceApps.length})
            </button>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-5 flex-1">
          {activeTab === 'checklist' && (
            <>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {service.description}
              </p>

              {/* Department & Availability */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                <div>
                  <p className="text-slate-400 font-semibold uppercase text-[10px]">Department</p>
                  <p className="font-bold text-slate-800 mt-0.5">{service.departmentName}</p>
                </div>
                <div>
                  <p className="text-slate-400 font-semibold uppercase text-[10px]">Geographic Scope</p>
                  <p className="font-bold text-slate-800 mt-0.5">{service.districtAvailability}</p>
                </div>
                {service.contactHelpdesk && (
                  <div className="sm:col-span-2">
                    <p className="text-slate-400 font-semibold uppercase text-[10px]">Official Helpdesk / Helpline</p>
                    <p className="font-bold text-teal-700 mt-0.5">{service.contactHelpdesk}</p>
                  </div>
                )}
              </div>

              {/* Interactive Document Readiness Checklist */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 flex items-center gap-1.5">
                    <FileCheck className="w-4 h-4 text-blue-600" />
                    Document Readiness Checklist
                  </h4>
                  <span className="text-xs font-bold text-teal-700">{readinessPct}% Ready</span>
                </div>
                <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-teal-600 transition-all duration-200"
                    style={{ width: `${readinessPct}%` }}
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  {service.requiredDocuments.map((doc, idx) => {
                    const checked = Boolean(checkedDocs[idx]);
                    return (
                      <button
                        type="button"
                        key={idx}
                        onClick={() => toggleDoc(idx)}
                        className={`p-2.5 rounded-lg border text-left flex items-start gap-2 transition-colors cursor-pointer ${
                          checked
                            ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                            : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => {}}
                          className="mt-0.5 accent-teal-600 cursor-pointer"
                        />
                        <span className={checked ? 'line-through opacity-80' : ''}>{doc}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Eligibility */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-teal-600" />
                  Citizen Eligibility Criteria
                </h4>
                <ul className="list-disc pl-5 text-xs text-slate-600 space-y-1">
                  {service.eligibility.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>

              {/* Step-by-Step Procedure */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 flex items-center gap-1.5">
                  <ChevronRight className="w-4 h-4 text-purple-600" />
                  Application Procedure
                </h4>
                <div className="space-y-2">
                  {service.applicationSteps.map((step, idx) => (
                    <div key={idx} className="flex items-start gap-3 text-xs text-slate-600">
                      <span className="w-5 h-5 rounded-full bg-slate-200 text-slate-800 font-bold flex items-center justify-center text-[10px] flex-shrink-0 mt-0.5">
                        {idx + 1}
                      </span>
                      <span>{step}</span>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {activeTab === 'prefill' && (
            <div className="space-y-4">
              <div className="p-3.5 rounded-xl bg-teal-50 border border-teal-200 text-xs text-teal-900">
                Government portals block embedded frames for security. Prepare your details here, copy them with one click, and paste directly on <strong>{service.portalName}</strong>.
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                {[
                  { key: 'name', label: 'Applicant Full Name', value: applicantName, setter: setApplicantName },
                  { key: 'phone', label: 'Mobile Number', value: applicantPhone, setter: setApplicantPhone },
                  { key: 'email', label: 'Email Address', value: applicantEmail, setter: setApplicantEmail },
                  { key: 'district', label: 'District', value: applicantDistrict, setter: setApplicantDistrict },
                  { key: 'mandal', label: 'Mandal / Circle', value: applicantMandal, setter: setApplicantMandal },
                ].map((field) => (
                  <div key={field.key} className="space-y-1">
                    <label className="font-semibold text-slate-600 block">{field.label}</label>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="text"
                        value={field.value}
                        onChange={(e) => field.setter(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-lg border border-slate-200 bg-slate-50 text-sm sm:text-xs text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                      />
                      <button
                        type="button"
                        onClick={() => copyValue(field.key, field.value)}
                        title={`Copy ${field.label}`}
                        className="p-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-slate-600 cursor-pointer"
                      >
                        {copiedKey === field.key ? (
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={copyAllSummary}
                className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                {copiedKey === 'all' ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-400" />
                    Copied Applicant Summary to Clipboard
                  </>
                ) : (
                  <>
                    <FileText className="w-4 h-4" />
                    Copy Complete Quick-Fill Summary
                  </>
                )}
              </button>
            </div>
          )}

          {activeTab === 'tracker' && (
            <div className="space-y-4">
              <p className="text-xs text-slate-600">
                After submitting on <strong>{service.portalName}</strong>, save your acknowledgement or token number here for quick access later.
              </p>

              <form onSubmit={handleSaveReference} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 block">
                    Application / Reference Number *
                  </label>
                  <input
                    type="text"
                    value={refNumber}
                    onChange={(e) => setRefNumber(e.target.value)}
                    placeholder="e.g. MEESEVA-2026-849201 or BHU-11920"
                    className="w-full px-3 py-2.5 rounded-lg border border-slate-200 bg-white text-sm sm:text-xs text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 block">
                    Notes (Optional)
                  </label>
                  <input
                    type="text"
                    value={refNotes}
                    onChange={(e) => setRefNotes(e.target.value)}
                    placeholder="e.g. Applied for Income Certificate at Serilingampally"
                    className="w-full px-3 py-2.5 rounded-lg border border-slate-200 bg-white text-sm sm:text-xs text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                  />
                </div>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs transition-colors cursor-pointer"
                >
                  Save Reference ID
                </button>
              </form>

              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                  Saved References ({serviceApps.length})
                </h4>
                {serviceApps.length === 0 ? (
                  <p className="text-xs text-slate-400 py-3">
                    No reference numbers saved for this service yet.
                  </p>
                ) : (
                  serviceApps.map((app) => (
                    <div
                      key={app.id}
                      className="p-3 rounded-xl border border-slate-200 bg-white flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-900 truncate">
                          {app.referenceNumber}
                        </p>
                        {app.notes && (
                          <p className="text-[11px] text-slate-500 truncate">{app.notes}</p>
                        )}
                        <p className="text-[10px] text-slate-400 mt-0.5">
                          Saved{' '}
                          {new Date(app.savedAt).toLocaleDateString('en-IN', {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric',
                            timeZone: 'Asia/Kolkata',
                          })}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteReference(app.id)}
                        aria-label="Delete saved reference"
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-5 pt-4 border-t border-slate-200 bg-slate-50 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-[11px] text-slate-500">
            Opens directly on <strong>{service.portalName}</strong> in a secure new tab.
          </p>
          <a
            href={service.officialUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setActiveTab('tracker')}
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-sm transition-colors cursor-pointer"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            Launch {service.portalName}
          </a>
        </div>
      </div>
    </div>
  );
};
