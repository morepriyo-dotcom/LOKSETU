'use client';

import React, { useEffect, useState } from 'react';
import { useApp } from '@/context/AppContext';
import { DashboardAuthGuard } from '@/components/DashboardAuthGuard';
import {
  Settings,
  Shield,
  Sliders,
  Database,
  RotateCcw,
  CheckCircle2,
  UserCheck,
} from 'lucide-react';

interface RoleRequestRecord {
  id: string;
  userId: string;
  name: string;
  email: string;
  requestedRole: string;
  employeeId: string;
  departmentName?: string | null;
  district: string;
  designation: string;
  status: string;
  createdAt: string;
}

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
  const [roleRequests, setRoleRequests] = useState<RoleRequestRecord[]>([]);
  const [reviewingId, setReviewingId] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/role-requests')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.requests) setRoleRequests(data.requests);
      })
      .catch(() => {});
  }, []);

  const handleReviewRoleRequest = async (id: string, decision: 'approve' | 'reject') => {
    setReviewingId(id);
    try {
      const res = await fetch('/api/role-requests', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, decision }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.request) {
        setRoleRequests((prev) => prev.map((r) => (r.id === id ? data.request : r)));
      }
    } finally {
      setReviewingId(null);
    }
  };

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
      <div className="min-h-screen bg-slate-50">
        {/* Full-Width Platform Infrastructure Masthead */}
        <div className="bg-white border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="flex items-center gap-4 min-w-0">
              <div className="w-12 h-12 rounded-lg bg-slate-900 text-white font-bold flex items-center justify-center flex-shrink-0">
                <Settings className="w-6 h-6" />
              </div>
              <div className="min-w-0 space-y-1">
                <p className="font-mono text-[11px] uppercase tracking-widest text-slate-500">
                  PLATFORM INFRASTRUCTURE &bull; LEAST-PRIVILEGE ADMIN
                </p>
                <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight truncate">
                  {currentUser.name}
                </h1>
                <p className="text-xs text-slate-500">
                  Infrastructure Nodes, AI Thresholds &amp; Immutable Security Audit Controls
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
              className="w-full lg:w-auto px-3.5 py-2.5 rounded-lg bg-white hover:bg-rose-50 text-rose-700 border border-rose-200 text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer flex-shrink-0"
            >
              <RotateCcw className="w-4 h-4" />
              Reset Synthetic Database
            </button>
          </div>

          {/* Above-the-Fold Orientation Brief */}
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-slate-200 bg-slate-50/60">
            <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 text-xs">
              <div className="py-3 sm:pr-4">
                <dt className="font-mono text-[10px] uppercase tracking-wider text-slate-500">What it is</dt>
                <dd className="text-slate-700 mt-0.5 leading-snug">
                  Least-privilege system configuration and security audit console.
                </dd>
              </div>
              <div className="py-3 sm:px-4">
                <dt className="font-mono text-[10px] uppercase tracking-wider text-slate-500">Who it&apos;s for</dt>
                <dd className="text-slate-700 mt-0.5 leading-snug">
                  Platform administrators governing AI triage thresholds and SLA timers.
                </dd>
              </div>
              <div className="py-3 sm:px-4">
                <dt className="font-mono text-[10px] uppercase tracking-wider text-slate-500">Why it matters</dt>
                <dd className="text-slate-700 mt-0.5 leading-snug">
                  Ensures tamper-evident auditability and reliable automated routing.
                </dd>
              </div>
              <div className="py-3 sm:pl-4">
                <dt className="font-mono text-[10px] uppercase tracking-wider text-teal-800">What to do next</dt>
                <dd className="text-slate-900 font-medium mt-0.5 leading-snug">
                  Tune AI &amp; SLA policy below, verify departments, or inspect the audit stream.
                </dd>
              </div>
            </dl>
          </div>

          {/* Unified 4-Column Telemetry Strip */}
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-slate-200">
            <div className="grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
              <div className="py-4 pr-4 sm:pr-6 border-t-2 border-t-emerald-600 -mt-[1px]">
                <p className="font-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-emerald-700">
                  Platform Health
                </p>
                <p className="text-2xl sm:text-3xl font-extrabold text-emerald-700 mt-0.5">
                  Operational
                </p>
              </div>
              <div className="py-4 px-4 sm:px-6">
                <p className="font-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-slate-500">
                  Security Events
                </p>
                <p className="text-2xl sm:text-3xl font-bold text-slate-900 tabular-nums mt-0.5">
                  {auditLogs.length}
                </p>
              </div>
              <div className="py-4 px-4 sm:px-6">
                <p className="font-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-slate-500">
                  AI Classifier
                </p>
                <p className="text-2xl sm:text-3xl font-bold text-slate-900 mt-0.5">Hybrid</p>
              </div>
              <div className="py-4 pl-4 sm:pl-6">
                <p className="font-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-slate-500">
                  Accounts
                </p>
                <p className="text-2xl sm:text-3xl font-bold text-slate-900 tabular-nums mt-0.5">
                  {allUsers.length}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Asymmetric 12-Column Split: Policy Controls + Audit Stream */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          <div className="bg-white border border-slate-200 rounded-lg grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-slate-200 overflow-hidden">
            {/* Left 5 Cols: Policy Controls & Connected Departments */}
            <div className="lg:col-span-5 divide-y divide-slate-200">
              <div className="p-5 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wide flex items-center gap-2">
                    <Sliders className="w-4 h-4 text-slate-700" />
                    Workflow &amp; AI Policy
                  </h2>
                  {saveSuccess && (
                    <span className="font-mono text-[11px] font-bold text-emerald-700 inline-flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> SAVED
                    </span>
                  )}
                </div>

                <form onSubmit={handleSaveSettings} className="space-y-4">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-semibold text-slate-800">
                      <label>AI Confidence Threshold</label>
                      <span className="font-mono font-bold text-teal-700 tabular-nums">{aiThreshold}%</span>
                    </div>
                    <input
                      type="range"
                      min="50"
                      max="95"
                      step="5"
                      value={aiThreshold}
                      onChange={(e) => setAiThreshold(Number(e.target.value))}
                      className="w-full accent-slate-900 cursor-pointer"
                    />
                    <p className="text-xs text-slate-500">
                      Below this confidence, cases require mandatory human supervisory verification.
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-semibold text-slate-800">
                      <label>Auto-Escalation SLA</label>
                      <span className="font-mono font-bold text-amber-700 tabular-nums">{autoSlaHours}h</span>
                    </div>
                    <input
                      type="range"
                      min="12"
                      max="96"
                      step="12"
                      value={autoSlaHours}
                      onChange={(e) => setAutoSlaHours(Number(e.target.value))}
                      className="w-full accent-slate-900 cursor-pointer"
                    />
                    <p className="text-xs text-slate-500">
                      Unacknowledged cases exceeding this threshold escalate to Level 1 Supervision.
                    </p>
                  </div>

                  <button
                    type="submit"
                    className="w-full sm:w-auto px-4 py-2 rounded-lg bg-slate-900 hover:bg-teal-800 text-white font-semibold text-xs transition-colors cursor-pointer"
                  >
                    Save Policy Settings
                  </button>
                </form>
              </div>

              <div className="p-5 space-y-3 bg-slate-50/50">
                <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wide flex items-center gap-2">
                  <Database className="w-4 h-4 text-slate-700" />
                  Connected Line Departments ({departments.length})
                </h2>

                <div className="divide-y divide-slate-200 max-h-80 overflow-y-auto">
                  {departments.map((dept) => (
                    <div key={dept.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold text-slate-900 truncate">{dept.name}</p>
                        <p className="text-[11px] text-slate-500 truncate">
                          {dept.headName} &middot; SLA {dept.slaHours}h
                        </p>
                      </div>
                      <span className="font-mono text-[11px] font-bold text-slate-700 flex-shrink-0">
                        {dept.code}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right 7 Cols: Role Verification Queue + Security Audit Stream */}
            <div className="lg:col-span-7 divide-y divide-slate-200">
              {/* Official Role Verification Queue */}
              <div>
                <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-2 bg-slate-50/50">
                  <div>
                    <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wide flex items-center gap-2">
                      <UserCheck className="w-4 h-4 text-slate-700" />
                      Official Role Verification Queue
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Approve or reject statewide officer, collector, and state admin access requests
                    </p>
                  </div>
                  <span className="font-mono text-xs text-slate-500">
                    {roleRequests.filter((r) => r.status === 'pending').length} PENDING
                  </span>
                </div>

                {roleRequests.length === 0 ? (
                  <p className="px-5 py-5 text-xs text-slate-500">
                    No official role verification requests submitted yet.
                  </p>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {roleRequests.map((req) => (
                      <div
                        key={req.id}
                        className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                      >
                        <div className="space-y-0.5 min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-bold text-slate-900">{req.name}</span>
                            <span className="font-mono text-[10px] font-bold uppercase text-teal-800">
                              {req.requestedRole.replace('_', ' ')}
                            </span>
                            <span
                              className={`font-mono text-[10px] font-bold uppercase ${
                                req.status === 'approved'
                                  ? 'text-emerald-700'
                                  : req.status === 'rejected'
                                  ? 'text-rose-700'
                                  : 'text-amber-700'
                              }`}
                            >
                              [{req.status}]
                            </span>
                          </div>
                          <p className="text-slate-600 truncate">
                            {req.email} &middot; ID: <span className="font-mono">{req.employeeId}</span>
                          </p>
                          <p className="text-[11px] text-slate-500">
                            {req.designation} &middot; {req.district}
                            {req.departmentName ? ` (${req.departmentName})` : ''}
                          </p>
                        </div>

                        {req.status === 'pending' && (
                          <div className="flex items-center gap-2 flex-shrink-0">
                            <button
                              type="button"
                              disabled={reviewingId === req.id}
                              onClick={() => handleReviewRoleRequest(req.id, 'approve')}
                              className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-teal-800 disabled:opacity-50 text-white font-semibold cursor-pointer"
                            >
                              Approve
                            </button>
                            <button
                              type="button"
                              disabled={reviewingId === req.id}
                              onClick={() => handleReviewRoleRequest(req.id, 'reject')}
                              className="px-3 py-1.5 rounded-lg border border-rose-200 bg-white hover:bg-rose-50 disabled:opacity-50 text-rose-700 font-semibold cursor-pointer"
                            >
                              Reject
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
              <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wide flex items-center gap-2">
                    <Shield className="w-4 h-4 text-slate-700" />
                    Security &amp; Activity Audit Stream
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Tamper-evident ledger of authentications, escalations, and policy updates
                  </p>
                </div>
                <span className="font-mono text-xs text-slate-500">{auditLogs.length} ENTRIES</span>
              </div>

              {/* Mobile Hairline Rows */}
              <div className="divide-y divide-slate-100 md:hidden">
                {auditLogs.map((log) => (
                  <div key={log.id} className="px-5 py-3.5 space-y-1 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono font-bold text-slate-900 text-[11px]">{log.action}</span>
                      <span
                        className={`font-mono text-[10px] font-bold uppercase ${
                          log.severity === 'security'
                            ? 'text-rose-700'
                            : log.severity === 'warning'
                            ? 'text-amber-700'
                            : 'text-teal-700'
                        }`}
                      >
                        {log.severity}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-700">
                      <strong>{log.actorName}</strong> ({log.actorRole}) &middot;{' '}
                      <span className="font-mono">{log.entityId}</span>
                    </p>
                    <p className="text-[11px] text-slate-500">{log.details}</p>
                  </div>
                ))}
              </div>

              {/* Desktop Ledger Table */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-500 font-mono uppercase text-[10px] border-b border-slate-200">
                    <tr>
                      <th className="py-3 px-4">Time (IST)</th>
                      <th className="py-3 px-4">Actor</th>
                      <th className="py-3 px-4">Action</th>
                      <th className="py-3 px-4">Details</th>
                      <th className="py-3 px-4">Severity</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    {auditLogs.map((log) => (
                      <tr key={log.id} className="hover:bg-slate-50/70">
                        <td className="py-3 px-4 font-mono text-[11px] text-slate-500 whitespace-nowrap">
                          {new Date(log.timestamp).toLocaleTimeString('en-IN', {
                            hour: '2-digit',
                            minute: '2-digit',
                            timeZone: 'Asia/Kolkata',
                          })}
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-semibold text-slate-900">{log.actorName}</div>
                          <span className="font-mono text-[10px] text-slate-400">{log.actorRole}</span>
                        </td>
                        <td className="py-3 px-4 font-mono text-[11px] font-semibold text-slate-800">
                          {log.action}
                        </td>
                        <td className="py-3 px-4 text-slate-600 max-w-xs truncate">{log.details}</td>
                        <td className="py-3 px-4 font-mono text-[10px] font-bold uppercase">
                          <span
                            className={
                              log.severity === 'security'
                                ? 'text-rose-700'
                                : log.severity === 'warning'
                                ? 'text-amber-700'
                                : 'text-teal-700'
                            }
                          >
                            {log.severity}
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
        </div>
      </div>
    </DashboardAuthGuard>
  );
}
