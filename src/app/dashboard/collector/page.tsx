'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import Link from 'next/link';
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

  // Filter complaints for this district
  const districtComplaints = complaints.filter(
    (c) => c.district.toLowerCase() === selectedDistrictName.toLowerCase()
  );

  const totalCases = districtComplaints.length;
  const resolvedCases = districtComplaints.filter((c) => c.status === 'resolved' || c.status === 'closed').length;
  const pendingCases = districtComplaints.filter((c) => c.status !== 'resolved' && c.status !== 'closed').length;
  const overdueCases = districtComplaints.filter((c) => c.isOverdue).length;
  const criticalCases = districtComplaints.filter((c) => c.priority === 'critical').length;
  const collectorDeskCases = districtComplaints.filter((c) => c.escalationLevel === 2);

  // Department-wise distribution breakdown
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
Critical Emergencies: ${criticalCases}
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
    <div className="min-h-screen bg-slate-50 py-6 sm:py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Collector Command Header */}
        <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-slate-100 border border-slate-200 text-slate-900 font-bold flex items-center justify-center flex-shrink-0">
              <Landmark className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">{currentUser.name}</h1>
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 border border-slate-200">
                  Collector & District Magistrate
                </span>
              </div>
              <p className="text-xs text-slate-600 font-medium">
                District Administration Command Center • {selectedDistrictName} Collectorate
              </p>
              <p className="text-[11px] text-slate-400">
                Statutory Oversight: All District Civic Departments & Mandal Officers
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={selectedDistrictName}
              onChange={(e) => setSelectedDistrictName(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-800 focus:outline-hidden"
            >
              {districts.map((d) => (
                <option key={d.id} value={d.name}>
                  {d.name} District
                </option>
              ))}
            </select>

            <button
              onClick={handleExportSummary}
              className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4 text-slate-300" />
              Download Audit Briefing
            </button>
          </div>
        </div>

        {/* Top District KPIs */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
          <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-1">
            <p className="text-xs font-medium text-slate-500">Total Cases</p>
            <p className="text-3xl font-bold text-slate-900 tabular-nums">{totalCases}</p>
          </div>
          <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-1">
            <p className="text-xs font-medium text-slate-500">Resolved</p>
            <p className="text-3xl font-bold text-emerald-700 tabular-nums">{resolvedCases}</p>
          </div>
          <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-1">
            <p className="text-xs font-medium text-slate-500">Pending</p>
            <p className="text-3xl font-bold text-slate-900 tabular-nums">{pendingCases}</p>
          </div>
          <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-1">
            <p className="text-xs font-medium text-rose-700 flex items-center gap-1">
              <AlertTriangle className="w-3.5 h-3.5" /> Overdue SLAs
            </p>
            <p className="text-3xl font-bold text-rose-700 tabular-nums">{overdueCases}</p>
          </div>
          <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-1 col-span-2 sm:col-span-1">
            <p className="text-xs font-medium text-slate-500 flex items-center gap-1">
              <ShieldAlert className="w-3.5 h-3.5 text-slate-600" /> Collector Desk (Lvl 2)
            </p>
            <p className="text-3xl font-bold text-slate-900 tabular-nums">{collectorDeskCases.length}</p>
          </div>
        </div>

        {/* Collector Level 2 Escalation Spotlight */}
        {collectorDeskCases.length > 0 && (
          <div className="p-5 sm:p-6 rounded-2xl bg-slate-900 text-white border border-slate-800 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-slate-300" />
                <h3 className="font-bold text-sm text-white">
                  Direct Collector Desk Invocations (Level 2 Escalations)
                </h3>
              </div>
              <span className="text-[10px] font-semibold px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700 self-start sm:self-center">
                Collectorate Executive Notice
              </span>
            </div>
            <p className="text-xs text-slate-300">
              These cases have breached standard supervisor timelines or represent major public encroachments requiring coercive administrative order.
            </p>

            <div className="space-y-3">
              {collectorDeskCases.map((c) => (
                <div
                  key={c.id}
                  className="p-4 rounded-xl bg-slate-800/80 border border-slate-700 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-semibold text-slate-200">{c.id}</span>
                      <span className="font-semibold px-2 py-0.5 rounded bg-rose-500/15 text-rose-300 border border-rose-500/30 text-[10px]">
                        CRITICAL ESCALATION
                      </span>
                    </div>
                    <p className="font-semibold text-white text-sm">{c.title}</p>
                    <p className="text-slate-400 text-[11px]">
                      {c.locality}, {c.district} • Department: {c.departmentName}
                    </p>
                  </div>

                  <Link
                    href={`/complaints/${c.id}`}
                    className="px-4 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-900 font-semibold text-xs flex items-center gap-1.5 transition-colors self-end sm:self-center"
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
        <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-5 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Departmental Performance Matrix ({selectedDistrictName})
              </h2>
              <p className="text-xs text-slate-500">
                Comparative resolution rates and workload across district line departments
              </p>
            </div>
            <span className="text-xs font-semibold text-slate-700 bg-slate-100 px-2.5 py-1 rounded border border-slate-200 self-start sm:self-center">
              8 Departments Audited
            </span>
          </div>

          <div className="overflow-x-auto">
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
  );
}
