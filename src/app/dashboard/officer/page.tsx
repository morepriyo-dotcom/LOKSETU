'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import Link from 'next/link';
import {
  AlertTriangle,
  Search,
  ChevronRight,
} from 'lucide-react';

export default function OfficerDashboard() {
  const { currentUser, complaints } = useApp();
  const [filterPriority, setFilterPriority] = useState<string>('All');
  const [filterStatus, setFilterStatus] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Filter complaints assigned to this officer (or department if general)
  const assignedComplaints = complaints.filter(
    (c) =>
      c.assignedOfficerId === currentUser.id ||
      c.departmentId === currentUser.departmentId ||
      currentUser.role === 'officer'
  );

  const filtered = assignedComplaints.filter((c) => {
    const matchesPriority = filterPriority === 'All' || c.priority === filterPriority;
    const matchesStatus = filterStatus === 'All' || c.status === filterStatus;
    const matchesSearch =
      c.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.locality.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesPriority && matchesStatus && matchesSearch;
  });

  const pendingCount = assignedComplaints.filter(
    (c) => c.status !== 'resolved' && c.status !== 'closed'
  ).length;
  const overdueCount = assignedComplaints.filter((c) => c.isOverdue).length;
  const criticalCount = assignedComplaints.filter(
    (c) => c.priority === 'critical' && c.status !== 'resolved' && c.status !== 'closed'
  ).length;

  return (
    <div className="min-h-screen bg-slate-50 py-6 sm:py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Officer Profile Header */}
        <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-slate-100 border border-slate-200 text-slate-900 font-bold flex items-center justify-center text-lg flex-shrink-0">
              {currentUser.name[0]}
            </div>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">{currentUser.name}</h1>
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 border border-slate-200">
                  Officer Workbench
                </span>
              </div>
              <p className="text-xs text-slate-600 font-medium">
                {currentUser.designation || 'Field Executive Engineer'} • {currentUser.departmentName || 'GHMC / HMWSSB'}
              </p>
              <p className="text-[11px] text-slate-400">Jurisdiction: {currentUser.district} District</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-slate-500">Department SLA Target:</span>
            <span className="text-xs font-semibold text-slate-800 bg-slate-100 px-3 py-1 rounded-lg border border-slate-200">
              24h Ack / 48h Resolution
            </span>
          </div>
        </div>

        {/* Workload Metric Counters */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-1">
            <p className="text-xs font-medium text-slate-500">Total Assigned Cases</p>
            <p className="text-3xl font-bold text-slate-900 tabular-nums">{assignedComplaints.length}</p>
          </div>
          <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-1">
            <p className="text-xs font-medium text-slate-500">Active Pending Work</p>
            <p className="text-3xl font-bold text-slate-900 tabular-nums">{pendingCount}</p>
          </div>
          <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-1">
            <p className="text-xs font-medium text-rose-700 flex items-center gap-1">
              <AlertTriangle className="w-3.5 h-3.5" /> Overdue SLAs
            </p>
            <p className="text-3xl font-bold text-rose-700 tabular-nums">{overdueCount}</p>
          </div>
          <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-1">
            <p className="text-xs font-medium text-slate-500">Critical Priority</p>
            <p className="text-3xl font-bold text-slate-900 tabular-nums">{criticalCount}</p>
          </div>
        </div>

        {/* Workbench Filter Bar */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search assigned cases by token, colony..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-hidden focus:ring-2 focus:ring-slate-300"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            <div className="flex items-center gap-1.5">
              <span className="font-semibold text-slate-500">Priority:</span>
              <select
                value={filterPriority}
                onChange={(e) => setFilterPriority(e.target.value)}
                className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white font-medium text-slate-700"
              >
                <option value="All">All Priorities</option>
                <option value="critical">Critical</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>

            <div className="flex items-center gap-1.5">
              <span className="font-semibold text-slate-500">Status:</span>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white font-medium text-slate-700"
              >
                <option value="All">All Statuses</option>
                <option value="submitted">Submitted</option>
                <option value="in_progress">In Progress</option>
                <option value="needs_info">Needs Info</option>
                <option value="resolved">Resolved</option>
                <option value="reopened">Reopened</option>
              </select>
            </div>
          </div>
        </div>

        {/* Assigned Cases Table */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-4 shadow-xs">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">Assigned Case Queue</h2>
              <p className="text-xs text-slate-500">
                Acknowledge cases, deploy repair crews, and upload resolution proof
              </p>
            </div>
            <span className="text-xs font-semibold text-slate-500">
              Showing {filtered.length} of {assignedComplaints.length}
            </span>
          </div>

          <div className="divide-y divide-slate-100">
            {filtered.map((c) => (
              <div
                key={c.id}
                className="py-4 hover:bg-slate-50/80 px-2 sm:px-3 rounded-xl transition-colors flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
              >
                <div className="space-y-1.5 flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-slate-700">{c.id}</span>
                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded-full uppercase border ${
                        c.priority === 'critical'
                          ? 'bg-rose-50 text-rose-700 border-rose-200'
                          : c.priority === 'high'
                          ? 'bg-amber-50 text-amber-800 border-amber-200'
                          : 'bg-slate-100 text-slate-700 border-slate-200'
                      }`}
                    >
                      {c.priority}
                    </span>
                    <span
                      className={`text-[10px] font-semibold px-2.5 py-0.5 rounded-full uppercase border ${
                        c.status === 'resolved' || c.status === 'closed'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : c.status === 'reopened'
                          ? 'bg-rose-50 text-rose-700 border-rose-200'
                          : 'bg-slate-100 text-slate-700 border-slate-200'
                      }`}
                    >
                      {c.status.replace('_', ' ')}
                    </span>
                    {c.isOverdue && (
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200">
                        OVERDUE SLA
                      </span>
                    )}
                    {c.escalationLevel > 0 && (
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
                        LVL {c.escalationLevel} ESCALATED
                      </span>
                    )}
                  </div>

                  <h4 className="text-sm font-semibold text-slate-900 truncate">{c.title}</h4>

                  <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-[11px] text-slate-500">
                    <span>Citizen: {c.citizenName} ({c.citizenPhone})</span>
                    <span>•</span>
                    <span>{c.locality}, {c.district}</span>
                    <span>•</span>
                    <span className="font-medium text-slate-700">
                      SLA Target: {new Date(c.slaDeadline).toLocaleDateString()}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-shrink-0 self-end sm:self-center">
                  <Link
                    href={`/complaints/${c.id}`}
                    className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs flex items-center gap-1.5 transition-colors"
                  >
                    Action Workbench
                    <ChevronRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
