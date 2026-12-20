'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useApp } from '@/context/AppContext';
import { DashboardAuthGuard } from '@/components/DashboardAuthGuard';
import {
  Landmark,
  AlertTriangle,
  Download,
  ShieldAlert,
  ChevronRight,
} from 'lucide-react';

export default function CollectorDashboard() {
  const { currentUser, complaints, departments, districts } = useApp();
  const [selectedDistrictName, setSelectedDistrictName] = useState(currentUser.district || 'Hyderabad');

  const districtComplaints = complaints.filter(
    (c) => c.district.toLowerCase() === selectedDistrictName.toLowerCase()
  );

  const totalCases = districtComplaints.length;
  const resolvedCases = districtComplaints.filter((c) => c.status === 'resolved' || c.status === 'closed').length;
  const pendingCases = districtComplaints.filter((c) => c.status !== 'resolved' && c.status !== 'closed').length;
  const overdueCases = districtComplaints.filter((c) => c.isOverdue).length;
  const collectorDeskCases = districtComplaints.filter((c) => c.escalationLevel === 2);

  const deptBreakdown = departments.map((dept) => {
    const deptCases = districtComplaints.filter((c) => c.departmentId === dept.id);
    const resolved = deptCases.filter((c) => c.status === 'resolved' || c.status === 'closed').length;
    const rate = deptCases.length > 0 ? Math.round((resolved / deptCases.length) * 100) : 100;
    return {
      id: dept.id,
      name: dept.name,
      code: dept.code,
      total: deptCases.length,
      resolved,
      pending: deptCases.length - resolved,
      resolutionRate: rate,
    };
  });

  const handleExportSummary = () => {
    const report = `LOKSETU DISTRICT GOVERNANCE AUDIT SUMMARY
District: ${selectedDistrictName}
Generated for: ${currentUser.name} (${currentUser.designation || 'District Collector'})
Date: ${new Date().toLocaleString()}

KEY METRICS:
Total Grievances Ingested: ${totalCases}
Total Resolved: ${resolvedCases}
Pending Active Cases: ${pendingCases}
Overdue SLA Breaches: ${overdueCases}
Collector Desk Direct Escalations: ${collectorDeskCases.length}

DEPARTMENT BREAKDOWN:
${deptBreakdown.map((d) => `${d.code} (${d.name}): Total ${d.total} | Resolved ${d.resolved} | Pending ${d.pending} | Rate ${d.resolutionRate}%`).join('\n')}
`;

    const blob = new Blob([report], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Loksetu_${selectedDistrictName}_Audit_${new Date().toISOString().slice(0, 10)}.txt`;
    a.click();
  };

  return (
    <DashboardAuthGuard requiredRole="collector">
      <div className="min-h-screen bg-slate-50">
        {/* Full-Width Collectorate Masthead */}
        <div className="bg-white border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="flex items-center gap-4 min-w-0">
              <div className="w-12 h-12 rounded-lg bg-slate-900 text-white font-bold flex items-center justify-center flex-shrink-0">
                <Landmark className="w-6 h-6" />
              </div>
              <div className="min-w-0 space-y-1">
                <p className="font-mono text-[11px] uppercase tracking-widest text-slate-500">
                  COLLECTORATE COMMAND &bull; {selectedDistrictName.toUpperCase()} DISTRICT
                </p>
                <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight truncate">
                  {currentUser.name}
                </h1>
                <p className="text-xs text-slate-500">
                  Collector &amp; District Magistrate &middot; Statutory Oversight of Line Departments
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 flex-shrink-0">
              <select
                value={selectedDistrictName}
                onChange={(e) => setSelectedDistrictName(e.target.value)}
                className="px-3 py-2.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-800 focus:outline-none focus:border-slate-900"
              >
                {districts.map((d) => (
                  <option key={d.id} value={d.name}>
                    {d.name} District
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={handleExportSummary}
                className="px-4 py-2.5 rounded-lg bg-slate-900 hover:bg-teal-800 text-white font-semibold text-xs inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <Download className="w-4 h-4" />
                Download Audit Briefing
              </button>
            </div>
          </div>

          {/* Above-the-Fold Orientation Brief */}
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-slate-200 bg-slate-50/60">
            <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 text-xs">
              <div className="py-3 sm:pr-4">
                <dt className="font-mono text-[10px] uppercase tracking-wider text-slate-500">What it is</dt>
                <dd className="text-slate-700 mt-0.5 leading-snug">
                  District command ledger for cross-department grievance oversight.
                </dd>
              </div>
              <div className="py-3 sm:px-4">
                <dt className="font-mono text-[10px] uppercase tracking-wider text-slate-500">Who it&apos;s for</dt>
                <dd className="text-slate-700 mt-0.5 leading-snug">
                  District Collectors &amp; Magistrates supervising line departments.
                </dd>
              </div>
              <div className="py-3 sm:px-4">
                <dt className="font-mono text-[10px] uppercase tracking-wider text-slate-500">Why it matters</dt>
                <dd className="text-slate-700 mt-0.5 leading-snug">
                  Surfaces Level 2 SLA breaches and department bottlenecks for executive action.
                </dd>
              </div>
              <div className="py-3 sm:pl-4">
                <dt className="font-mono text-[10px] uppercase tracking-wider text-teal-800">What to do next</dt>
                <dd className="text-slate-900 font-medium mt-0.5 leading-snug">
                  Issue orders on Level 2 escalations or download the district audit briefing.
                </dd>
              </div>
            </dl>
          </div>

          {/* Unified 5-Column District Telemetry Strip */}
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-slate-200">
            <div className="grid grid-cols-2 lg:grid-cols-5 divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
              <div
                className={`py-4 pr-4 sm:pr-5 col-span-2 lg:col-span-1 ${
                  collectorDeskCases.length > 0 ? 'border-t-2 border-t-rose-600 -mt-[1px]' : ''
                }`}
              >
                <p className="font-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-rose-700">
                  Lvl 2 Desk
                </p>
                <p className="text-2xl sm:text-3xl font-extrabold text-rose-700 tabular-nums mt-0.5">
                  {collectorDeskCases.length}
                </p>
              </div>
              <div className="py-4 px-4 sm:px-5">
                <p className="font-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-rose-700 flex items-center gap-1">
                  <AlertTriangle className="w-3 h-3" /> Overdue
                </p>
                <p className="text-2xl sm:text-3xl font-bold text-rose-700 tabular-nums mt-0.5">
                  {overdueCases}
                </p>
              </div>
              <div className="py-4 px-4 sm:px-5">
                <p className="font-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-amber-800">
                  Pending
                </p>
                <p className="text-2xl sm:text-3xl font-bold text-amber-700 tabular-nums mt-0.5">
                  {pendingCases}
                </p>
              </div>
              <div className="py-4 px-4 sm:px-5">
                <p className="font-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-emerald-700">
                  Resolved
                </p>
                <p className="text-2xl sm:text-3xl font-bold text-emerald-700 tabular-nums mt-0.5">
                  {resolvedCases}
                </p>
              </div>
              <div className="py-4 pl-4 sm:pl-5">
                <p className="font-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-slate-500">
                  Total Cases
                </p>
                <p className="text-2xl sm:text-3xl font-bold text-slate-900 tabular-nums mt-0.5">
                  {totalCases}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
          {/* Collector Level 2 Escalation Executive Strip */}
          {collectorDeskCases.length > 0 && (
            <div className="rounded-lg bg-slate-950 text-white border border-slate-800 overflow-hidden">
              <div className="px-5 py-3.5 border-b border-slate-800 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-teal-400" />
                  <h2 className="font-bold text-xs sm:text-sm uppercase tracking-wider text-white">
                    Direct Collector Desk &bull; Level 2 Escalations
                  </h2>
                </div>
                <span className="font-mono text-[11px] text-slate-400">
                  {collectorDeskCases.length} EXECUTIVE CASES
                </span>
              </div>

              <div className="divide-y divide-slate-800">
                {collectorDeskCases.map((c) => (
                  <div
                    key={c.id}
                    className="px-5 py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3.5"
                  >
                    <div className="space-y-1 min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-3 text-xs">
                        <span className="font-mono font-bold text-teal-300">{c.id}</span>
                        <span className="font-mono text-[10px] font-bold uppercase text-rose-400">
                          [CRITICAL ESCALATION]
                        </span>
                      </div>
                      <p className="font-semibold text-white text-sm">{c.title}</p>
                      <p className="text-slate-400 text-xs">
                        {c.locality}, {c.district} &middot; {c.departmentName}
                      </p>
                    </div>

                    <Link
                      href={`/complaints/${c.id}`}
                      className="w-full sm:w-auto px-3.5 py-2 rounded-lg bg-teal-600 hover:bg-teal-500 text-white font-semibold text-xs inline-flex items-center justify-center gap-1.5 transition-colors flex-shrink-0"
                    >
                      Issue Order
                      <ChevronRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Department Performance Ledger */}
          <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wide">
                  Departmental Performance Matrix &bull; {selectedDistrictName}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Resolution rates and active workload across district line departments
                </p>
              </div>
              <span className="font-mono text-xs text-slate-500">
                {departments.length} DEPARTMENTS
              </span>
            </div>

            {/* Mobile Hairline Rows */}
            <div className="divide-y divide-slate-100 md:hidden">
              {deptBreakdown.map((d) => (
                <div key={d.id} className="px-5 py-3.5 space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-900">{d.name}</p>
                      <span className="text-[11px] text-slate-400 font-mono">{d.code}</span>
                    </div>
                    <span
                      className={`font-mono text-[11px] font-bold flex-shrink-0 ${
                        d.resolutionRate >= 85
                          ? 'text-emerald-700'
                          : d.resolutionRate >= 70
                          ? 'text-amber-700'
                          : 'text-rose-700'
                      }`}
                    >
                      {d.resolutionRate}%
                    </span>
                  </div>
                  <p className="font-mono text-[11px] text-slate-500">
                    TOTAL {d.total} &middot; RESOLVED {d.resolved} &middot; PENDING {d.pending}
                  </p>
                </div>
              ))}
            </div>

            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 font-bold uppercase text-[10px] border-b border-slate-200">
                  <tr>
                    <th className="py-3 px-4">Department / Authority</th>
                    <th className="py-3 px-4">Total Ingested</th>
                    <th className="py-3 px-4">Resolved</th>
                    <th className="py-3 px-4">Pending</th>
                    <th className="py-3 px-4">Resolution Rate</th>
                    <th className="py-3 px-4">Accountability Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                  {deptBreakdown.map((d) => (
                    <tr key={d.id} className="hover:bg-slate-50/60">
                      <td className="py-3.5 px-4 font-semibold text-slate-900">
                        <div>{d.name}</div>
                        <span className="text-[10px] text-slate-400 font-mono">{d.code}</span>
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-slate-800 tabular-nums">{d.total}</td>
                      <td className="py-3.5 px-4 text-emerald-700 font-semibold tabular-nums">{d.resolved}</td>
                      <td className="py-3.5 px-4 text-slate-700 font-semibold tabular-nums">{d.pending}</td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2">
                          <div className="w-20 bg-slate-100 h-2 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full ${
                                d.resolutionRate >= 85
                                  ? 'bg-emerald-600'
                                  : d.resolutionRate >= 70
                                  ? 'bg-amber-600'
                                  : 'bg-rose-600'
                              }`}
                              style={{ width: `${d.resolutionRate}%` }}
                            />
                          </div>
                          <span className="font-semibold text-[11px] tabular-nums">{d.resolutionRate}%</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`text-[10px] font-semibold px-2 py-0.5 rounded border ${
                            d.resolutionRate >= 85
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : d.resolutionRate >= 70
                              ? 'bg-amber-50 text-amber-800 border-amber-200'
                              : 'bg-rose-50 text-rose-700 border-rose-200'
                          }`}
                        >
                          {d.resolutionRate >= 85 ? 'SATISFACTORY' : d.resolutionRate >= 70 ? 'MONITORED' : 'CONCERN'}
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
