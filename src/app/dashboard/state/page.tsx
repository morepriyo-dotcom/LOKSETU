'use client';

import React from 'react';
import { useApp } from '@/context/AppContext';
import { DashboardAuthGuard } from '@/components/DashboardAuthGuard';
import { Compass, AlertTriangle, Download } from 'lucide-react';

export default function StateDashboard() {
  const { currentUser, complaints, districts } = useApp();

  const totalStateCases = complaints.length;
  const resolvedStateCases = complaints.filter(
    (c) => c.status === 'resolved' || c.status === 'closed'
  ).length;
  const overdueStateCases = complaints.filter((c) => c.isOverdue).length;
  const avgSatisfaction = 89;

  const categoryCounts: Record<string, number> = {};
  complaints.forEach((c) => {
    categoryCounts[c.category] = (categoryCounts[c.category] || 0) + 1;
  });

  const sortedRecurringIssues = Object.entries(categoryCounts).sort((a, b) => b[1] - a[1]);

  const handleExportStateReport = () => {
    const report = `LOKSETU STATE-LEVEL GOVERNANCE ANALYTICS BRIEFING
State: Government of Telangana (Simulation Node)
Authority: ${currentUser.name} (${currentUser.designation || 'Principal Secretary'})
Date: ${new Date().toLocaleString()}

STATEWIDE TOTALS:
Total Ingested Grievances: ${totalStateCases}
Total Resolved: ${resolvedStateCases}
Overdue SLA Breaches: ${overdueStateCases}
Average Citizen Satisfaction: ${avgSatisfaction}%

DISTRICT PERFORMANCE COMPARISON:
${districts.map((d) => `${d.name}: Total ${d.totalComplaints} | Pending ${d.pendingComplaints} | Overdue ${d.overdueComplaints} | Satisfaction ${d.satisfactionRate}%`).join('\n')}

SYSTEMIC INFRASTRUCTURE PATTERNS:
${sortedRecurringIssues.map(([cat, count]) => `- ${cat}: ${count} active incidents flagged`).join('\n')}
`;

    const blob = new Blob([report], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Loksetu_Statewide_Governance_Report_${new Date().toISOString().slice(0, 10)}.txt`;
    a.click();
  };

  return (
    <DashboardAuthGuard requiredRole="state_admin">
      <div className="min-h-screen bg-slate-50 py-6 sm:py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          {/* State Admin Command Header */}
          <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 sm:gap-4 min-w-0 w-full lg:w-auto">
              <div className="w-12 h-12 rounded-xl bg-teal-50 border border-teal-200 text-teal-700 font-bold flex items-center justify-center flex-shrink-0">
                <Compass className="w-6 h-6" />
              </div>
              <div className="space-y-1 min-w-0 flex-1">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  State Secretariat • ITE&amp;C Telangana
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight truncate">
                    {currentUser.name}
                  </h1>
                  <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                    State Administration
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  Statewide Cross-District Digital Governance &amp; Policy Oversight
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 w-full lg:w-auto flex-shrink-0">
              <button
                type="button"
                onClick={handleExportStateReport}
                className="w-full lg:w-auto px-5 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-semibold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-xs"
              >
                <Download className="w-4 h-4" />
                Download Policy Briefing
              </button>
            </div>
          </div>

          {/* Attention-First Statewide Performance Overview */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <div
              className={`p-5 rounded-2xl border shadow-xs space-y-1 ${
                overdueStateCases > 0
                  ? 'bg-rose-50/50 border-rose-200'
                  : 'bg-white border-slate-200'
              }`}
            >
              <p className="text-[11px] font-semibold uppercase tracking-wider text-rose-700 flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0" /> Priority • Overdue Breaches
              </p>
              <p className="text-3xl sm:text-4xl font-extrabold text-rose-700 tracking-tight tabular-nums">
                {overdueStateCases}
              </p>
              <p className="text-xs text-rose-700/80">Statewide SLA escalations</p>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-1">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Statewide Complaints
              </p>
              <p className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight tabular-nums">
                {totalStateCases}
              </p>
              <p className="text-xs text-slate-500">All 33 districts</p>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-1">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700">
                Statewide Resolved
              </p>
              <p className="text-2xl sm:text-3xl font-bold text-emerald-700 tracking-tight tabular-nums">
                {resolvedStateCases}
              </p>
              <p className="text-xs text-slate-500">Verified &amp; closed</p>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-1">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-teal-800">
                Citizen Satisfaction
              </p>
              <p className="text-2xl sm:text-3xl font-bold text-teal-700 tracking-tight tabular-nums">
                {avgSatisfaction}%
              </p>
              <p className="text-xs text-slate-500">Post-resolution rating</p>
            </div>
          </div>

          {/* Systemic Infrastructure Patterns Spotlight */}
          <div className="bg-white p-4 sm:p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Systemic Public Infrastructure Analysis
                </h2>
                <p className="text-xs text-slate-500">
                  AI and cluster analysis detecting recurring civic problems across urban and rural corridors
                </p>
              </div>
              <span className="text-xs font-bold text-sky-800 bg-sky-50 px-2.5 py-1 rounded-lg border border-sky-200 self-start sm:self-center">
                Policy Planning Signal
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
              {sortedRecurringIssues.slice(0, 3).map(([category, count], idx) => (
                <div
                  key={category}
                  className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase text-sky-700">
                      Cluster Rank #{idx + 1}
                    </span>
                    <span className="text-xs font-bold text-teal-800 bg-teal-50 border border-teal-200 px-2 py-0.5 rounded tabular-nums">
                      {count} Incidents
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-slate-900">{category}</h3>
                  <p className="text-[11px] text-slate-600 leading-relaxed">
                    {category === 'Water Supply'
                      ? 'Mainline pressure failures and pipeline bursts requiring bulk municipal budgetary allocation.'
                      : category === 'Roads & Infrastructure'
                      ? 'Post-monsoon surface cratering requiring coordinated hot-mix re-carpeting contracts.'
                      : 'Collection logistics and transfer station bin capacity requiring expanded hydraulic compactors.'}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* District Comparison Matrix */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 space-y-5 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Statewide District Comparative Governance Index
                </h2>
                <p className="text-xs text-slate-500">
                  Comparative resolution times, satisfaction ratings, and collector oversight
                </p>
              </div>
              <span className="text-xs font-semibold text-slate-600 bg-slate-100 px-2.5 py-1 rounded-lg self-start sm:self-center">
                {districts.length} Districts Benchmarked
              </span>
            </div>

            {/* Mobile Card View */}
            <div className="grid grid-cols-1 gap-3 md:hidden">
              {districts.map((dist) => (
                <div key={dist.id} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-bold text-slate-900">{dist.name}</p>
                      <p className="text-[11px] text-slate-500">
                        {dist.collectorName} • {dist.headquarters}
                      </p>
                    </div>
                    <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 tabular-nums">
                      {dist.satisfactionRate}%
                    </span>
                  </div>
                  <div className="grid grid-cols-4 gap-1.5 text-center bg-white p-2 rounded-lg border border-slate-100 text-[11px]">
                    <div>
                      <span className="text-slate-400 block text-[10px]">Total</span>
                      <span className="font-bold text-slate-900 tabular-nums">{dist.totalComplaints}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">Pending</span>
                      <span className="font-bold text-amber-700 tabular-nums">{dist.pendingComplaints}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">Overdue</span>
                      <span className="font-bold text-rose-700 tabular-nums">{dist.overdueComplaints}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">Avg</span>
                      <span className="font-bold text-sky-700 tabular-nums">{dist.avgResolutionDays}d</span>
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
                    <th className="py-3 px-4">District &amp; Headquarters</th>
                    <th className="py-3 px-4">District Collector</th>
                    <th className="py-3 px-4">Total Ingested</th>
                    <th className="py-3 px-4">Pending</th>
                    <th className="py-3 px-4">Overdue SLA</th>
                    <th className="py-3 px-4">Avg Resolution</th>
                    <th className="py-3 px-4">Citizen Satisfaction</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                  {districts.map((dist) => (
                    <tr key={dist.id} className="hover:bg-slate-50/60">
                      <td className="py-3.5 px-4 font-semibold text-slate-900">
                        <div>{dist.name}</div>
                        <span className="text-[10px] text-slate-400 font-normal">{dist.headquarters}</span>
                      </td>
                      <td className="py-3.5 px-4 font-medium text-slate-800">{dist.collectorName}</td>
                      <td className="py-3.5 px-4 font-semibold text-slate-900 tabular-nums">
                        {dist.totalComplaints}
                      </td>
                      <td className="py-3.5 px-4 text-amber-700 font-semibold tabular-nums">
                        {dist.pendingComplaints}
                      </td>
                      <td className="py-3.5 px-4 text-rose-700 font-semibold tabular-nums">
                        {dist.overdueComplaints}
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 tabular-nums">{dist.avgResolutionDays} Days</td>
                      <td className="py-3.5 px-4">
                        <span className="font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 tabular-nums">
                          {dist.satisfactionRate}%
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
