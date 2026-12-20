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
      <div className="min-h-screen bg-slate-50">
        {/* Full-Width State Secretariat Masthead */}
        <div className="bg-white border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="flex items-center gap-4 min-w-0">
              <div className="w-12 h-12 rounded-lg bg-slate-900 text-white font-bold flex items-center justify-center flex-shrink-0">
                <Compass className="w-6 h-6" />
              </div>
              <div className="min-w-0 space-y-1">
                <p className="font-mono text-[11px] uppercase tracking-widest text-slate-500">
                  STATE SECRETARIAT &bull; ITE&amp;C TELANGANA
                </p>
                <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight truncate">
                  {currentUser.name}
                </h1>
                <p className="text-xs text-slate-500">
                  Statewide Cross-District Digital Governance &amp; Policy Oversight
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleExportStateReport}
              className="w-full lg:w-auto px-4 py-2.5 rounded-lg bg-slate-900 hover:bg-teal-800 text-white font-semibold text-xs inline-flex items-center justify-center gap-2 transition-colors cursor-pointer flex-shrink-0"
            >
              <Download className="w-4 h-4" />
              Download Policy Briefing
            </button>
          </div>

          {/* Above-the-Fold Orientation Brief */}
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-slate-200 bg-slate-50/60">
            <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 text-xs">
              <div className="py-3 sm:pr-4">
                <dt className="font-mono text-[10px] uppercase tracking-wider text-slate-500">What it is</dt>
                <dd className="text-slate-700 mt-0.5 leading-snug">
                  Statewide governance index &amp; recurring infrastructure cluster monitor.
                </dd>
              </div>
              <div className="py-3 sm:px-4">
                <dt className="font-mono text-[10px] uppercase tracking-wider text-slate-500">Who it&apos;s for</dt>
                <dd className="text-slate-700 mt-0.5 leading-snug">
                  State Secretariat leadership (ITE&amp;C) and policy directors across 33 districts.
                </dd>
              </div>
              <div className="py-3 sm:px-4">
                <dt className="font-mono text-[10px] uppercase tracking-wider text-slate-500">Why it matters</dt>
                <dd className="text-slate-700 mt-0.5 leading-snug">
                  Pinpoints systemic civic failures to guide state budget and policy allocation.
                </dd>
              </div>
              <div className="py-3 sm:pl-4">
                <dt className="font-mono text-[10px] uppercase tracking-wider text-teal-800">What to do next</dt>
                <dd className="text-slate-900 font-medium mt-0.5 leading-snug">
                  Inspect top infrastructure clusters, compare districts, or export the briefing.
                </dd>
              </div>
            </dl>
          </div>

          {/* Unified 4-Column Statewide Telemetry Strip */}
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-slate-200">
            <div className="grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
              <div
                className={`py-4 pr-4 sm:pr-6 ${
                  overdueStateCases > 0 ? 'border-t-2 border-t-rose-600 -mt-[1px]' : ''
                }`}
              >
                <p className="font-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-rose-700 flex items-center gap-1">
                  <AlertTriangle className="w-3 h-3" /> Overdue Breaches
                </p>
                <p className="text-2xl sm:text-3xl font-extrabold text-rose-700 tabular-nums mt-0.5">
                  {overdueStateCases}
                </p>
              </div>
              <div className="py-4 px-4 sm:px-6">
                <p className="font-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-slate-500">
                  Statewide Complaints
                </p>
                <p className="text-2xl sm:text-3xl font-bold text-slate-900 tabular-nums mt-0.5">
                  {totalStateCases}
                </p>
              </div>
              <div className="py-4 px-4 sm:px-6">
                <p className="font-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-emerald-700">
                  Statewide Resolved
                </p>
                <p className="text-2xl sm:text-3xl font-bold text-emerald-700 tabular-nums mt-0.5">
                  {resolvedStateCases}
                </p>
              </div>
              <div className="py-4 pl-4 sm:pl-6">
                <p className="font-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-teal-800">
                  Citizen Satisfaction
                </p>
                <p className="text-2xl sm:text-3xl font-bold text-teal-700 tabular-nums mt-0.5">
                  {avgSatisfaction}%
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
          {/* Editorial 3-Column Infrastructure Signal Strip */}
          <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wide">
                  Systemic Infrastructure Signals
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Top recurring civic clusters across urban and rural corridors
                </p>
              </div>
              <span className="font-mono text-[11px] text-slate-500">TOP 3 CLUSTERS</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
              {sortedRecurringIssues.slice(0, 3).map(([category, count], idx) => (
                <div key={category} className="p-5 space-y-2">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-slate-400">
                      0{idx + 1}
                    </span>
                    <span className="font-mono text-xs font-bold text-slate-900 tabular-nums">
                      {count} INCIDENTS
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-slate-900">{category}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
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

          {/* District Comparison Ledger */}
          <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wide">
                  District Comparative Governance Index
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Resolution times, satisfaction ratings, and collector oversight
                </p>
              </div>
              <span className="font-mono text-xs text-slate-500">
                {districts.length} DISTRICTS
              </span>
            </div>

            {/* Mobile Hairline Rows */}
            <div className="divide-y divide-slate-100 md:hidden">
              {districts.map((dist) => (
                <div key={dist.id} className="px-5 py-3.5 space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-bold text-slate-900">{dist.name}</p>
                      <p className="text-xs text-slate-500">
                        {dist.collectorName} &middot; {dist.headquarters}
                      </p>
                    </div>
                    <span className="font-mono text-xs font-bold text-emerald-700 tabular-nums">
                      {dist.satisfactionRate}%
                    </span>
                  </div>
                  <p className="font-mono text-[11px] text-slate-500">
                    TOTAL {dist.totalComplaints} &middot; PENDING {dist.pendingComplaints} &middot; OVERDUE{' '}
                    {dist.overdueComplaints} &middot; AVG {dist.avgResolutionDays}D
                  </p>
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
