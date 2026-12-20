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
      <div className="min-h-screen bg-slate-50 py-6 sm:py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          {/* Collector Command Header */}
          <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 sm:gap-4 min-w-0 w-full lg:w-auto">
              <div className="w-12 h-12 rounded-xl bg-teal-50 border border-teal-200 text-teal-700 font-bold flex items-center justify-center flex-shrink-0">
                <Landmark className="w-6 h-6" />
              </div>
              <div className="space-y-1 min-w-0 flex-1">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  District Administration • {selectedDistrictName} Collectorate
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight truncate">
                    {currentUser.name}
                  </h1>
                  <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                    Collector &amp; District Magistrate
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  Statutory Oversight: All District Civic Departments &amp; Mandal Officers
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full lg:w-auto flex-shrink-0">
              <select
                value={selectedDistrictName}
                onChange={(e) => setSelectedDistrictName(e.target.value)}
                className="px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-sm sm:text-xs font-semibold text-slate-800 focus:outline-hidden"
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
                className="px-5 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-xs"
              >
                <Download className="w-4 h-4" />
                Download Audit Briefing
              </button>
            </div>
          </div>

          {/* Attention-First District KPIs */}
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
            <div
              className={`p-5 rounded-2xl border shadow-xs space-y-1 col-span-2 lg:col-span-1 ${
                collectorDeskCases.length > 0
                  ? 'bg-rose-50/50 border-rose-200'
                  : 'bg-white border-slate-200'
              }`}
            >
              <p className="text-[11px] font-semibold uppercase tracking-wider text-rose-700 flex items-center gap-1">
                <ShieldAlert className="w-3.5 h-3.5 flex-shrink-0" />
                <span>Priority • Lvl 2 Desk</span>
              </p>
              <p className="text-3xl sm:text-4xl font-extrabold text-rose-700 tracking-tight tabular-nums">
                {collectorDeskCases.length}
              </p>
              <p className="text-xs text-slate-600">Executive escalations</p>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-1">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-rose-700 flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0" /> Overdue
              </p>
              <p className="text-2xl sm:text-3xl font-bold text-rose-700 tracking-tight tabular-nums">{overdueCases}</p>
              <p className="text-xs text-slate-500">SLA breached</p>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-1">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-800">Pending</p>
              <p className="text-2xl sm:text-3xl font-bold text-amber-700 tracking-tight tabular-nums">{pendingCases}</p>
              <p className="text-xs text-slate-500">Under action</p>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-1">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700">Resolved</p>
              <p className="text-2xl sm:text-3xl font-bold text-emerald-700 tracking-tight tabular-nums">{resolvedCases}</p>
              <p className="text-xs text-slate-500">Closed cases</p>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-1">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Total Cases</p>
              <p className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight tabular-nums">{totalCases}</p>
              <p className="text-xs text-slate-500">{selectedDistrictName}</p>
            </div>
          </div>

          {/* Collector Level 2 Escalation Spotlight */}
          {collectorDeskCases.length > 0 && (
            <div className="p-5 sm:p-6 rounded-2xl bg-slate-900 text-white border border-slate-800 space-y-4 shadow-xs">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <ShieldAlert className="w-5 h-5 text-teal-400" />
                  <h2 className="font-bold text-base text-white">
                    Direct Collector Desk Invocations (Level 2 Escalations)
                  </h2>
                </div>
                <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-200 border border-slate-700 self-start sm:self-center">
                  Collectorate Executive Notice
                </span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                These cases have breached officer supervision timelines or represent major public encroachments requiring administrative order.
              </p>

              <div className="space-y-3">
                {collectorDeskCases.map((c) => (
                  <div
                    key={c.id}
                    className="p-4 rounded-xl bg-slate-800/70 border border-slate-700 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3.5"
                  >
                    <div className="space-y-1 text-xs w-full sm:flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono font-bold text-teal-300">{c.id}</span>
                        <span className="font-bold px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/30 text-[10px]">
                          CRITICAL ESCALATION
                        </span>
                      </div>
                      <p className="font-bold text-white text-sm">{c.title}</p>
                      <p className="text-slate-400 text-xs">
                        {c.locality}, {c.district} • Department: {c.departmentName}
                      </p>
                    </div>

                    <Link
                      href={`/complaints/${c.id}`}
                      className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors flex-shrink-0"
                    >
                      Issue Administrative Order
                      <ChevronRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Department Performance Matrix */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 space-y-5 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Departmental Performance Matrix ({selectedDistrictName})
                </h2>
                <p className="text-xs text-slate-500">
                  Comparative resolution rates and workload across district line departments
                </p>
              </div>
              <span className="text-xs font-bold text-indigo-800 bg-indigo-50 px-2.5 py-1 rounded-lg border border-indigo-200 self-start sm:self-center">
                {departments.length} Departments Audited
              </span>
            </div>

            {/* Mobile Card View */}
            <div className="grid grid-cols-1 gap-3 md:hidden">
              {deptBreakdown.map((d) => (
                <div key={d.id} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-900">{d.name}</p>
                      <span className="text-[10px] text-slate-400 font-mono">{d.code}</span>
                    </div>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded border flex-shrink-0 ${
                        d.resolutionRate >= 85
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : d.resolutionRate >= 70
                          ? 'bg-amber-50 text-amber-800 border-amber-200'
                          : 'bg-rose-50 text-rose-700 border-rose-200'
                      }`}
                    >
                      {d.resolutionRate >= 85 ? 'SATISFACTORY' : d.resolutionRate >= 70 ? 'MONITORED' : 'CONCERN'}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-center bg-white p-2 rounded-lg border border-slate-100 text-[11px]">
                    <div>
                      <span className="text-slate-400 block text-[10px]">Total</span>
                      <span className="font-bold text-slate-900 tabular-nums">{d.total}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">Resolved</span>
                      <span className="font-bold text-emerald-700 tabular-nums">{d.resolved}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">Rate</span>
                      <span className="font-bold text-indigo-700 tabular-nums">{d.resolutionRate}%</span>
                    </div>
                  </div>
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
