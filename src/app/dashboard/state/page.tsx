'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import Link from 'next/link';
import {
  Compass,
  MapPin,
  Building2,
  TrendingUp,
  AlertTriangle,
  Download,
  ShieldCheck,
  ChevronRight,
  BarChart3,
  Layers,
  PieChart,
} from 'lucide-react';

export default function StateDashboard() {
  const { currentUser, complaints, districts, departments } = useApp();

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
    <div className="min-h-screen bg-slate-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* State Admin Header */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-blue-100 border border-blue-200 text-blue-900 font-bold flex items-center justify-center text-xl shadow-xs">
              <Compass className="w-7 h-7" />
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-black text-slate-900">{currentUser.name}</h1>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-100 text-blue-800 border border-blue-200">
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
              className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center gap-2 shadow-xs transition-colors"
            >
              <Download className="w-4 h-4 text-teal-400" />
              Download Policy Briefing
            </button>
          </div>
        </div>

        {/* Statewide Performance Overview */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-1">
            <p className="text-xs font-semibold text-slate-500">Statewide Complaints</p>
            <p className="text-3xl font-extrabold text-slate-900">{totalStateCases}</p>
          </div>
          <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-1">
            <p className="text-xs font-semibold text-emerald-600">Statewide Resolved</p>
            <p className="text-3xl font-extrabold text-emerald-600">{resolvedStateCases}</p>
          </div>
          <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-1">
            <p className="text-xs font-semibold text-rose-600 flex items-center gap-1">
              <AlertTriangle className="w-3.5 h-3.5" /> State Overdue Breaches
            </p>
            <p className="text-3xl font-extrabold text-rose-600">{overdueStateCases}</p>
          </div>
          <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-1">
            <p className="text-xs font-semibold text-teal-600">Citizen Satisfaction</p>
            <p className="text-3xl font-extrabold text-teal-600">{avgSatisfaction}%</p>
          </div>
        </div>

        {/* Systemic Infrastructure Patterns Spotlight */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Systemic Public Infrastructure Analysis
              </h2>
              <p className="text-xs text-slate-500">
                AI and cluster analysis detecting recurring civic problems across urban and rural corridors
              </p>
            </div>
            <span className="text-xs font-bold text-purple-700 bg-purple-50 px-2.5 py-1 rounded border border-purple-200">
              Policy Planning Signal
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            {sortedRecurringIssues.slice(0, 3).map(([category, count], idx) => (
              <div
                key={category}
                className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase text-slate-400">
                    Cluster Rank #{idx + 1}
                  </span>
                  <span className="text-xs font-bold text-teal-700 bg-teal-100/60 px-2 py-0.5 rounded">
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
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-xs">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Statewide District Comparative Governance Index
              </h2>
              <p className="text-xs text-slate-500">
                Comparative resolution times, satisfaction ratings, and collector oversight
              </p>
            </div>
            <span className="text-xs font-bold text-slate-500">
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
                    <td className="py-3.5 px-4 font-bold text-slate-900">
                      <div>{dist.name}</div>
                      <span className="text-[10px] text-slate-400 font-normal">{dist.headquarters}</span>
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-slate-800">{dist.collectorName}</td>
                    <td className="py-3.5 px-4 font-bold text-slate-900">{dist.totalComplaints}</td>
                    <td className="py-3.5 px-4 text-blue-600 font-bold">{dist.pendingComplaints}</td>
                    <td className="py-3.5 px-4 text-rose-600 font-bold">{dist.overdueComplaints}</td>
                    <td className="py-3.5 px-4 text-slate-600">{dist.avgResolutionDays} Days</td>
                    <td className="py-3.5 px-4">
                      <span className="font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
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
