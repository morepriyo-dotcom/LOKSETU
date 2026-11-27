'use client';

import React from 'react';
import { useApp } from '@/context/AppContext';
import {
  Compass,
  AlertTriangle,
  Download,
} from 'lucide-react';

export default function StateDashboard() {
  const { currentUser, complaints, districts } = useApp();

  const totalStateCases = complaints.length;
  const resolvedStateCases = complaints.filter(
    (c) => c.status === 'resolved' || c.status === 'closed'
  ).length;
  const overdueStateCases = complaints.filter((c) => c.isOverdue).length;
  const avgSatisfaction = 89;

  // Recurring Problem Identification: Aggregating categories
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
    <div className="min-h-screen bg-slate-50 py-6 sm:py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* State Admin Header */}
        <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-slate-100 border border-slate-200 text-slate-900 font-bold flex items-center justify-center flex-shrink-0">
              <Compass className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">{currentUser.name}</h1>
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 border border-slate-200">
                  State Administration
                </span>
              </div>
              <p className="text-xs text-slate-600 font-medium">
                State Secretariat • Department of Information Technology, Electronics & Communications (ITE&C)
              </p>
              <p className="text-[11px] text-slate-400">
                Statewide Cross-District Digital Governance & Policy Oversight
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleExportStateReport}
              className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs flex items-center gap-2 transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4 text-slate-300" />
              Download Policy Briefing
            </button>
          </div>
        </div>

        {/* Statewide Performance Overview */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-1">
            <p className="text-xs font-medium text-slate-500">Statewide Complaints</p>
            <p className="text-3xl font-bold text-slate-900 tabular-nums">{totalStateCases}</p>
          </div>
          <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-1">
            <p className="text-xs font-medium text-slate-500">Statewide Resolved</p>
            <p className="text-3xl font-bold text-emerald-700 tabular-nums">{resolvedStateCases}</p>
          </div>
          <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-1">
            <p className="text-xs font-medium text-rose-700 flex items-center gap-1">
              <AlertTriangle className="w-3.5 h-3.5" /> State Overdue Breaches
            </p>
            <p className="text-3xl font-bold text-rose-700 tabular-nums">{overdueStateCases}</p>
          </div>
          <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-1">
            <p className="text-xs font-medium text-slate-500">Citizen Satisfaction</p>
            <p className="text-3xl font-bold text-slate-900 tabular-nums">{avgSatisfaction}%</p>
          </div>
        </div>

        {/* Systemic Infrastructure Patterns Spotlight */}
        <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Systemic Public Infrastructure Analysis
              </h2>
              <p className="text-xs text-slate-500">
                AI and cluster analysis detecting recurring civic problems across urban and rural corridors
              </p>
            </div>
            <span className="text-xs font-semibold text-slate-700 bg-slate-100 px-2.5 py-1 rounded border border-slate-200 self-start sm:self-center">
              Policy Planning Signal
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            {sortedRecurringIssues.slice(0, 3).map(([category, count], idx) => (
              <div
                key={category}
                className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase text-slate-400">
                    Cluster Rank #{idx + 1}
                  </span>
                  <span className="text-xs font-semibold text-slate-700 bg-white border border-slate-200 px-2 py-0.5 rounded tabular-nums">
                    {count} Incidents
                  </span>
                </div>
                <h3 className="text-sm font-bold text-slate-900">{category}</h3>
                <p className="text-[11px] text-slate-500">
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

        {/* District Comparison Table */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-5 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Statewide District Comparative Governance Index
              </h2>
              <p className="text-xs text-slate-500">
                Comparative resolution times, satisfaction ratings, and collector oversight
              </p>
            </div>
            <span className="text-xs font-semibold text-slate-500">
              {districts.length} Districts Benchmarked
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 font-bold uppercase text-[10px] border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">District & Headquarters</th>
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
                    <td className="py-3.5 px-4 font-semibold text-slate-900 tabular-nums">{dist.totalComplaints}</td>
                    <td className="py-3.5 px-4 text-slate-700 font-semibold tabular-nums">{dist.pendingComplaints}</td>
                    <td className="py-3.5 px-4 text-rose-700 font-semibold tabular-nums">{dist.overdueComplaints}</td>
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
  );
}
