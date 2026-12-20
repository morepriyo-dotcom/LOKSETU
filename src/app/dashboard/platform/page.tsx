'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { DashboardAuthGuard } from '@/components/DashboardAuthGuard';
import {
  Settings,
  Shield,
  Sliders,
  Database,
  UserCheck,
  RotateCcw,
  CheckCircle2,
  Cpu,
} from 'lucide-react';

export default function PlatformDashboard() {
  const {
    currentUser,
    platformSettings,
    updatePlatformSettings,
    auditLogs,
    allUsers,
    departments,
    resetToDefaultData,
  } = useApp();

  const [aiThreshold, setAiThreshold] = useState(platformSettings.aiScreeningThreshold);
  const [autoSlaHours, setAutoSlaHours] = useState(platformSettings.autoEscalationHours);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    updatePlatformSettings({
      aiScreeningThreshold: Number(aiThreshold),
      autoEscalationHours: Number(autoSlaHours),
    });
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2500);
  };

  return (
    <DashboardAuthGuard requiredRole="platform_admin">
      <div className="min-h-screen bg-slate-50 py-6 sm:py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          {/* Platform Command Header */}
          <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 sm:gap-4 min-w-0 w-full lg:w-auto">
              <div className="w-12 h-12 rounded-xl bg-teal-50 border border-teal-200 text-teal-700 font-bold flex items-center justify-center flex-shrink-0">
                <Settings className="w-6 h-6" />
              </div>
              <div className="space-y-1 min-w-0 flex-1">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  Platform Infrastructure • Least-Privilege Admin
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight truncate">
                    {currentUser.name}
                  </h1>
                  <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                    Platform Core Admin
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  Infrastructure Nodes, AI Thresholds &amp; Security Event Audit Controls
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                if (confirm('Reset synthetic database to initial prototype state?')) {
                  resetToDefaultData();
                }
              }}
              className="w-full lg:w-auto px-4 py-2.5 rounded-xl bg-white hover:bg-rose-50 text-rose-700 border border-rose-200 text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer flex-shrink-0"
            >
              <RotateCcw className="w-4 h-4" />
              Reset Synthetic Database
            </button>
          </div>

          {/* Attention-First System Health Indicators */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <div className="p-5 rounded-2xl bg-emerald-50/40 border border-emerald-200 shadow-xs space-y-1">
              <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-emerald-800">
                <span>Priority • Platform Health</span>
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              </div>
              <p className="text-2xl sm:text-3xl font-extrabold text-emerald-700 tracking-tight">
                Operational
              </p>
              <p className="text-xs text-emerald-800/80">100% uptime • Edge Runtime</p>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-1">
              <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <span>Security Events</span>
                <Shield className="w-3.5 h-3.5 text-amber-600" />
              </div>
              <p className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight tabular-nums">
                {auditLogs.length}
              </p>
              <p className="text-xs text-slate-500">Immutable ledger trail</p>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-1">
              <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <span>AI Classifier Node</span>
                <Cpu className="w-3.5 h-3.5 text-teal-600" />
              </div>
              <p className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">Hybrid</p>
              <p className="text-xs text-slate-500">Avg inference: 180ms</p>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-1">
              <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <span>Registered Accounts</span>
                <UserCheck className="w-3.5 h-3.5 text-slate-600" />
              </div>
              <p className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight tabular-nums">
                {allUsers.length}
              </p>
              <p className="text-xs text-slate-500">Role-separated access</p>
            </div>
          </div>

          {/* Configuration Panel */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-xs space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-amber-600" />
                  Workflow &amp; AI Configuration
                </h2>
                {saveSuccess && (
                  <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded border border-emerald-200 flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" /> Saved Successfully
                  </span>
                )}
              </div>

              <form onSubmit={handleSaveSettings} className="space-y-5">
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-800">
                    <label>AI Screening Confidence Threshold</label>
                    <span className="font-mono font-bold text-teal-700 tabular-nums">{aiThreshold}%</span>
                  </div>
                  <input
                    type="range"
                    min="50"
                    max="95"
                    step="5"
                    value={aiThreshold}
                    onChange={(e) => setAiThreshold(Number(e.target.value))}
                    className="w-full accent-teal-600 cursor-pointer"
                  />
                  <p className="text-[11px] text-slate-500">
                    Grievances scoring below this confidence trigger automatic mandatory human supervisory verification.
                  </p>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-800">
                    <label>Auto-Escalation SLA Default (Hours)</label>
                    <span className="font-mono font-bold text-amber-700 tabular-nums">{autoSlaHours}h</span>
                  </div>
                  <input
                    type="range"
                    min="12"
                    max="96"
                    step="12"
                    value={autoSlaHours}
                    onChange={(e) => setAutoSlaHours(Number(e.target.value))}
                    className="w-full accent-amber-600 cursor-pointer"
                  />
                  <p className="text-[11px] text-slate-500">
                    Unacknowledged cases exceeding this threshold escalate inside the Officer &amp; Supervision Queue (Level 1).
                  </p>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs transition-colors cursor-pointer"
                  >
                    Save Platform Settings
                  </button>
                </div>
              </form>
            </div>

            {/* Connected Departments Index */}
            <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Database className="w-4 h-4 text-teal-600" />
                Connected Line Departments ({departments.length})
              </h2>

              <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                {departments.map((dept) => (
                  <div
                    key={dept.id}
                    className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2 text-xs"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-slate-900 truncate">{dept.name}</p>
                      <p className="text-[11px] text-slate-500 truncate">
                        {dept.headName} • SLA: {dept.slaHours}h
                      </p>
                    </div>
                    <span className="text-[10px] font-bold text-teal-800 bg-teal-50 px-2 py-0.5 rounded border border-teal-200 font-mono flex-shrink-0">
                      {dept.code}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Security Event & Audit Logs */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 space-y-4 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Shield className="w-4 h-4 text-amber-600" />
                  Immutable System Activity &amp; Security Audit Logs
                </h2>
                <p className="text-xs text-slate-500">
                  Tamper-evident log of all authentications, grievance creations, SLA escalations, and status changes
                </p>
              </div>
              <span className="text-xs font-bold text-slate-600 bg-slate-100 px-2.5 py-1 rounded-lg self-start sm:self-center">
                {auditLogs.length} Audit Entries
              </span>
            </div>

            {/* Mobile Card View */}
            <div className="grid grid-cols-1 gap-2.5 md:hidden">
              {auditLogs.map((log) => (
                <div key={log.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono font-bold text-slate-900 text-[11px]">{log.action}</span>
                    <span
                      className={`text-[9px] font-bold px-2 py-0.5 rounded border ${
                        log.severity === 'security'
                          ? 'bg-rose-50 text-rose-700 border-rose-200'
                          : log.severity === 'warning'
                          ? 'bg-amber-50 text-amber-800 border-amber-200'
                          : 'bg-teal-50 text-teal-700 border-teal-200'
                      }`}
                    >
                      {log.severity.toUpperCase()}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-700">
                    <strong>{log.actorName}</strong> ({log.actorRole}) •{' '}
                    <span className="font-mono">{log.entityId}</span>
                  </p>
                  <p className="text-[11px] text-slate-500">{log.details}</p>
                </div>
              ))}
            </div>

            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 font-bold uppercase text-[10px] border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-4">Timestamp</th>
                    <th className="py-3 px-4">Actor &amp; Role</th>
                    <th className="py-3 px-4">Event Action</th>
                    <th className="py-3 px-4">Target Entity</th>
                    <th className="py-3 px-4">Details</th>
                    <th className="py-3 px-4">Severity</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                  {auditLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-50/60 font-mono text-[11px]">
                      <td className="py-3 px-4 text-slate-500">
                        {new Date(log.timestamp).toLocaleTimeString()}
                      </td>
                      <td className="py-3 px-4 font-semibold text-slate-900">
                        <div>{log.actorName}</div>
                        <span className="text-[10px] text-slate-400 font-normal">{log.actorRole}</span>
                      </td>
                      <td className="py-3 px-4 font-semibold text-slate-800">{log.action}</td>
                      <td className="py-3 px-4 text-slate-600">{log.entityId}</td>
                      <td className="py-3 px-4 text-slate-600 max-w-xs truncate">{log.details}</td>
                      <td className="py-3 px-4">
                        <span
                          className={`text-[9px] font-semibold px-2 py-0.5 rounded border ${
                            log.severity === 'security'
                              ? 'bg-rose-50 text-rose-700 border-rose-200'
                              : log.severity === 'warning'
                              ? 'bg-amber-50 text-amber-800 border-amber-200'
                              : 'bg-teal-50 text-teal-700 border-teal-200'
                          }`}
                        >
                          {log.severity.toUpperCase()}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </DashboardAuthGuard>
  );
}
