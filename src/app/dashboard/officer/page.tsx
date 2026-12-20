'use client';

import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useApp } from '@/context/AppContext';
import { DashboardAuthGuard } from '@/components/DashboardAuthGuard';
import {
  AlertTriangle,
  Search,
  ChevronRight,
  Users,
  ShieldAlert,
  Wrench,
  CheckCircle2,
  ClipboardList,
  ArrowUpRight,
  X,
} from 'lucide-react';

export default function OfficerWorkbenchPage() {
  const searchParams = useSearchParams();
  const { currentUser, complaints, assignComplaint, escalateComplaint, allUsers } = useApp();

  const initialTab = searchParams.get('tab') === 'supervision' ? 'supervision' : 'workbench';
  const [activeTab, setActiveTab] = useState<'workbench' | 'supervision'>(initialTab);
  const [filterPriority, setFilterPriority] = useState<string>('All');
  const [filterStatus, setFilterStatus] = useState<string>('All');
  const [supervisionFilter, setSupervisionFilter] = useState<'all' | 'overdue' | 'reopened' | 'escalated'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Inline Reassign State
  const [selectedOfficer, setSelectedOfficer] = useState('');
  const [assigningComplaintId, setAssigningComplaintId] = useState<string | null>(null);

  // Inline Level-2 Escalation Modal State
  const [escalatingId, setEscalatingId] = useState<string | null>(null);
  const [escalateReason, setEscalateReason] = useState('');

  useEffect(() => {
    if (searchParams.get('tab') === 'supervision') {
      setActiveTab('supervision');
    }
  }, [searchParams]);

  const officers = allUsers.filter((u) => u.role === 'officer');

  // Unified case pool for officer + supervision queue
  const assignedComplaints = complaints.filter(
    (c) =>
      c.assignedOfficerId === currentUser.id ||
      c.departmentId === currentUser.departmentId ||
      currentUser.role === 'officer'
  );

  const filteredWorkbench = assignedComplaints.filter((c) => {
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
  const overdueCases = assignedComplaints.filter((c) => c.isOverdue);
  const reopenedCases = assignedComplaints.filter((c) => c.status === 'reopened');
  const escalatedCases = assignedComplaints.filter((c) => c.escalationLevel > 0);
  const criticalCount = assignedComplaints.filter(
    (c) => c.priority === 'critical' && c.status !== 'resolved' && c.status !== 'closed'
  ).length;

  const supervisionQueue = assignedComplaints.filter((c) => {
    if (supervisionFilter === 'overdue') return c.isOverdue;
    if (supervisionFilter === 'reopened') return c.status === 'reopened';
    if (supervisionFilter === 'escalated') return c.escalationLevel > 0;
    return true;
  });

  const handleReassign = (complaintId: string) => {
    if (!selectedOfficer) return;
    const officerObj = officers.find((o) => o.id === selectedOfficer);
    if (officerObj) {
      assignComplaint(complaintId, officerObj.id, officerObj.name);
      setAssigningComplaintId(null);
      setSelectedOfficer('');
    }
  };

  const handleConfirmEscalate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!escalatingId) return;
    escalateComplaint(escalatingId, 2, escalateReason.trim() || 'SLA breach requiring Collector intervention');
    setEscalatingId(null);
    setEscalateReason('');
  };

  return (
    <DashboardAuthGuard requiredRole="officer">
      <div className="min-h-screen bg-slate-50">
        {/* Full-Width Officer Masthead */}
        <div className="bg-white border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="flex items-center gap-4 min-w-0">
              <div className="w-12 h-12 rounded-lg bg-slate-900 text-white font-bold flex items-center justify-center text-lg flex-shrink-0">
                {currentUser.name[0]}
              </div>
              <div className="min-w-0 space-y-1">
                <p className="font-mono text-[11px] uppercase tracking-widest text-slate-500">
                  OFFICER &amp; SUPERVISOR WORKBENCH &bull; {currentUser.district.toUpperCase()}
                </p>
                <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight truncate">
                  {currentUser.name}
                </h1>
                <p className="text-xs text-slate-500">
                  {currentUser.departmentName || 'GHMC / HMWSSB'} &middot;{' '}
                  {currentUser.designation || 'Field & Superintending Engineer'} &middot; SLA 24h/48h
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 flex-shrink-0">
              <button
                type="button"
                onClick={() => {
                  setActiveTab('supervision');
                  setSupervisionFilter('overdue');
                }}
                className="px-4 py-2.5 rounded-lg bg-slate-900 hover:bg-teal-800 text-white font-semibold text-xs transition-colors inline-flex items-center gap-2 cursor-pointer"
              >
                <AlertTriangle className="w-4 h-4" />
                Review Overdue ({overdueCases.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('workbench')}
                className="px-3.5 py-2.5 rounded-lg bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 font-semibold text-xs transition-colors inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Wrench className="w-4 h-4 text-slate-500" />
                Field Queue ({pendingCount})
              </button>
            </div>
          </div>

          {/* Above-the-Fold Orientation Brief */}
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-slate-200 bg-slate-50/60">
            <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 text-xs">
              <div className="py-3 sm:pr-4">
                <dt className="font-mono text-[10px] uppercase tracking-wider text-slate-500">What it is</dt>
                <dd className="text-slate-700 mt-0.5 leading-snug">
                  Unified field action and supervisory escalation workbench.
                </dd>
              </div>
              <div className="py-3 sm:px-4">
                <dt className="font-mono text-[10px] uppercase tracking-wider text-slate-500">Who it&apos;s for</dt>
                <dd className="text-slate-700 mt-0.5 leading-snug">
                  Municipal, utility, and engineering officers resolving assigned tickets.
                </dd>
              </div>
              <div className="py-3 sm:px-4">
                <dt className="font-mono text-[10px] uppercase tracking-wider text-slate-500">Why it matters</dt>
                <dd className="text-slate-700 mt-0.5 leading-snug">
                  Maintains 24h acknowledgement and 48h resolution SLAs before escalation.
                </dd>
              </div>
              <div className="py-3 sm:pl-4">
                <dt className="font-mono text-[10px] uppercase tracking-wider text-teal-800">What to do next</dt>
                <dd className="text-slate-900 font-medium mt-0.5 leading-snug">
                  Review overdue SLAs first, update field progress, or reassign stalled cases.
                </dd>
              </div>
            </dl>
          </div>

          {/* Unified 4-Column Telemetry Strip */}
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-slate-200">
            <div className="grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
              <div
                className={`py-4 pr-4 sm:pr-6 ${
                  overdueCases.length > 0 ? 'border-t-2 border-t-rose-600 -mt-[1px]' : ''
                }`}
              >
                <p className="font-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-rose-700">
                  Overdue SLAs ({criticalCount} critical)
                </p>
                <p className="text-2xl sm:text-3xl font-extrabold text-rose-700 tabular-nums mt-0.5">
                  {overdueCases.length}
                </p>
              </div>
              <div className="py-4 px-4 sm:px-6">
                <p className="font-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-slate-500">
                  Department Queue
                </p>
                <p className="text-2xl sm:text-3xl font-bold text-slate-900 tabular-nums mt-0.5">
                  {assignedComplaints.length}
                </p>
              </div>
              <div className="py-4 px-4 sm:px-6">
                <p className="font-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-amber-800">
                  Disputed / Reopened
                </p>
                <p className="text-2xl sm:text-3xl font-bold text-amber-700 tabular-nums mt-0.5">
                  {reopenedCases.length}
                </p>
              </div>
              <div className="py-4 pl-4 sm:pl-6">
                <p className="font-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-slate-500">
                  Active Escalations
                </p>
                <p className="text-2xl sm:text-3xl font-bold text-slate-900 tabular-nums mt-0.5">
                  {escalatedCases.length}
                </p>
              </div>
            </div>
          </div>

          {/* Editorial Underline Tab Navigation */}
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-slate-200 flex items-center gap-6">
            <button
              type="button"
              onClick={() => setActiveTab('workbench')}
              className={`py-3 text-xs sm:text-sm font-semibold border-b-2 transition-colors flex items-center gap-2 cursor-pointer ${
                activeTab === 'workbench'
                  ? 'border-slate-900 text-slate-900'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <Wrench className="w-4 h-4" />
              <span>Field Workbench ({filteredWorkbench.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('supervision')}
              className={`py-3 text-xs sm:text-sm font-semibold border-b-2 transition-colors flex items-center gap-2 cursor-pointer ${
                activeTab === 'supervision'
                  ? 'border-slate-900 text-slate-900'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <ShieldAlert className="w-4 h-4" />
              <span>Supervision Queue ({overdueCases.length + reopenedCases.length})</span>
            </button>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-5">
          {activeTab === 'workbench' ? (
            <>
              {/* Unified Ledger Container: Filter Strip + Case Rows */}
              <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-3 bg-slate-50/50">
                  <div className="flex items-center gap-2">
                    <ClipboardList className="w-4 h-4 text-slate-700" />
                    <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wide">
                      Assigned Field Case Queue
                    </h2>
                    <span className="font-mono text-xs text-slate-500">
                      ({filteredWorkbench.length}/{assignedComplaints.length})
                    </span>
                  </div>

                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 text-xs">
                    <div className="relative w-full sm:w-64">
                      <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search token, issue, locality..."
                        className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 bg-white text-xs text-slate-900 focus:outline-none focus:border-slate-900"
                      />
                    </div>

                    <select
                      value={filterPriority}
                      onChange={(e) => setFilterPriority(e.target.value)}
                      className="px-2.5 py-2 rounded-lg border border-slate-300 bg-white font-medium text-slate-700 text-xs"
                    >
                      <option value="All">All Priorities</option>
                      <option value="critical">Critical</option>
                      <option value="high">High</option>
                      <option value="medium">Medium</option>
                      <option value="low">Low</option>
                    </select>

                    <select
                      value={filterStatus}
                      onChange={(e) => setFilterStatus(e.target.value)}
                      className="px-2.5 py-2 rounded-lg border border-slate-300 bg-white font-medium text-slate-700 text-xs"
                    >
                      <option value="All">All Statuses</option>
                      <option value="submitted">Submitted</option>
                      <option value="assigned">Assigned</option>
                      <option value="in_progress">In Progress</option>
                      <option value="needs_info">Needs Info</option>
                      <option value="resolved">Resolved</option>
                      <option value="reopened">Reopened</option>
                    </select>
                  </div>
                </div>

                <div className="divide-y divide-slate-100 px-5">
                  {filteredWorkbench.map((c) => (
                    <div
                      key={c.id}
                      className="py-4 hover:bg-slate-50/80 px-1 sm:px-3 rounded-xl transition-colors flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3.5"
                    >
                      <div className="space-y-1.5 w-full sm:flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                          <span className="font-mono text-xs font-bold text-teal-700 bg-teal-50 px-2 py-0.5 rounded border border-teal-200">
                            {c.id}
                          </span>
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase border ${
                              c.priority === 'critical'
                                ? 'bg-rose-50 text-rose-700 border-rose-200'
                                : c.priority === 'high'
                                ? 'bg-amber-50 text-amber-800 border-amber-200'
                                : 'bg-sky-50 text-sky-700 border-sky-200'
                            }`}
                          >
                            {c.priority}
                          </span>
                          <span
                            className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase border ${
                              c.status === 'resolved' || c.status === 'closed'
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : c.status === 'reopened'
                                ? 'bg-rose-50 text-rose-700 border-rose-200'
                                : 'bg-indigo-50 text-indigo-700 border-indigo-200'
                            }`}
                          >
                            {c.status.replace('_', ' ')}
                          </span>
                          {c.isOverdue && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200">
                              OVERDUE SLA
                            </span>
                          )}
                        </div>

                        <h4 className="text-sm font-bold text-slate-900 line-clamp-2 sm:truncate">
                          {c.title}
                        </h4>

                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500">
                          <span>Citizen: {c.citizenName}</span>
                          <span>{c.locality}, {c.district}</span>
                          <span className="font-semibold text-slate-700">
                            SLA: {new Date(c.slaDeadline).toLocaleDateString()}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 w-full sm:w-auto flex-shrink-0">
                        <Link
                          href={`/complaints/${c.id}`}
                          className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors shadow-xs"
                        >
                          Action Workbench
                          <ChevronRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <>
              {/* Field Officer Workload Distribution */}
              <div className="bg-white p-4 sm:p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <Users className="w-4 h-4 text-indigo-600" />
                    Field Officer Workload Distribution
                  </h2>
                  <span className="text-[11px] font-semibold text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded-full border border-indigo-200">
                    {officers.length} Active Officers
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {officers.map((officer) => {
                    const activeCount = complaints.filter(
                      (c) =>
                        c.assignedOfficerId === officer.id &&
                        c.status !== 'resolved' &&
                        c.status !== 'closed'
                    ).length;
                    const resolvedCount = complaints.filter(
                      (c) =>
                        c.assignedOfficerId === officer.id &&
                        (c.status === 'resolved' || c.status === 'closed')
                    ).length;

                    return (
                      <div
                        key={officer.id}
                        className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-10 h-10 rounded-lg bg-indigo-50 border border-indigo-200 text-indigo-700 font-bold flex items-center justify-center text-sm flex-shrink-0">
                            {officer.name[0]}
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-slate-900 truncate">{officer.name}</p>
                            <p className="text-[11px] text-slate-500 truncate">
                              {officer.canSupervise ? 'Superintending Officer' : officer.designation || 'Field Engineer'}
                            </p>
                          </div>
                        </div>

                        <div className="text-right text-xs tabular-nums flex-shrink-0">
                          <p className="font-bold text-slate-900">{activeCount} Active</p>
                          <p className="text-[10px] text-emerald-700 font-semibold flex items-center justify-end gap-0.5">
                            <CheckCircle2 className="w-3 h-3" />
                            {resolvedCount} Done
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Supervision Priority Queue */}
              <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 space-y-4 shadow-xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                  <div>
                    <h2 className="text-base font-bold text-slate-900">
                      Supervision, Reassignment &amp; Escalation Queue
                    </h2>
                    <p className="text-xs text-slate-500">
                      Reassign workloads across officers, inspect citizen disputes, or escalate to District Collector
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {[
                      { key: 'all', label: 'All Cases' },
                      { key: 'overdue', label: `Overdue (${overdueCases.length})` },
                      { key: 'reopened', label: `Disputed (${reopenedCases.length})` },
                      { key: 'escalated', label: `Escalated (${escalatedCases.length})` },
                    ].map((chip) => (
                      <button
                        key={chip.key}
                        type="button"
                        onClick={() => setSupervisionFilter(chip.key as typeof supervisionFilter)}
                        className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                          supervisionFilter === chip.key
                            ? 'bg-indigo-600 text-white'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        {chip.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="divide-y divide-slate-100">
                  {supervisionQueue.slice(0, 12).map((c) => (
                    <div
                      key={c.id}
                      className="py-4 hover:bg-slate-50/70 px-1 sm:px-3 rounded-xl transition-colors flex flex-col lg:flex-row items-start lg:items-center justify-between gap-3.5"
                    >
                      <div className="space-y-1.5 w-full lg:flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-mono text-xs font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-200">
                            {c.id}
                          </span>
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase border ${
                              c.priority === 'critical'
                                ? 'bg-rose-50 text-rose-700 border-rose-200'
                                : 'bg-slate-100 text-slate-700 border-slate-200'
                            }`}
                          >
                            {c.priority}
                          </span>
                          {c.isOverdue && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200">
                              OVERDUE
                            </span>
                          )}
                          {c.status === 'reopened' && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200">
                              CITIZEN DISPUTED
                            </span>
                          )}
                          {c.escalationLevel > 0 && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-200">
                              LVL {c.escalationLevel} ESCALATED
                            </span>
                          )}
                        </div>

                        <h4 className="text-sm font-bold text-slate-900 line-clamp-2 sm:truncate">
                          {c.title}
                        </h4>

                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500">
                          <span>Assigned: <strong className="text-slate-700">{c.assignedOfficerName || 'Unassigned'}</strong></span>
                          <span>{c.locality}, {c.district}</span>
                          <span>SLA: {new Date(c.slaDeadline).toLocaleDateString()}</span>
                        </div>

                        {assigningComplaintId === c.id && (
                          <div className="mt-3 p-3 bg-indigo-50/50 rounded-xl border border-indigo-200 flex flex-col sm:flex-row items-stretch sm:items-center gap-2 text-xs">
                            <span className="font-bold text-indigo-900">Reassign to:</span>
                            <select
                              value={selectedOfficer}
                              onChange={(e) => setSelectedOfficer(e.target.value)}
                              className="flex-1 px-2.5 py-2 rounded-lg border border-indigo-200 bg-white text-sm sm:text-xs text-slate-900"
                            >
                              <option value="">Select Officer...</option>
                              {officers.map((o) => (
                                <option key={o.id} value={o.id}>
                                  {o.name} ({o.designation || 'Engineer'})
                                </option>
                              ))}
                            </select>
                            <div className="flex gap-2">
                              <button
                                type="button"
                                onClick={() => handleReassign(c.id)}
                                className="flex-1 sm:flex-initial px-3 py-2 bg-indigo-600 text-white rounded-lg font-bold hover:bg-indigo-700 cursor-pointer"
                              >
                                Confirm
                              </button>
                              <button
                                type="button"
                                onClick={() => setAssigningComplaintId(null)}
                                className="px-3 py-2 text-slate-600 hover:text-slate-900 bg-white border border-slate-200 rounded-lg cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto flex-shrink-0">
                        <button
                          type="button"
                          onClick={() => setAssigningComplaintId(c.id)}
                          className="flex-1 sm:flex-initial px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs cursor-pointer"
                        >
                          Reassign
                        </button>

                        {c.escalationLevel < 2 && (
                          <button
                            type="button"
                            onClick={() => setEscalatingId(c.id)}
                            className="flex-1 sm:flex-initial px-3 py-2 rounded-xl border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 text-indigo-800 font-bold text-xs flex items-center justify-center gap-1 cursor-pointer"
                          >
                            <ArrowUpRight className="w-3.5 h-3.5" />
                            Escalate Lvl 2
                          </button>
                        )}

                        <Link
                          href={`/complaints/${c.id}`}
                          className="w-full sm:w-auto px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs flex items-center justify-center gap-1 transition-colors"
                        >
                          Review Case
                          <ChevronRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Escalate to Collector Modal */}
        {escalatingId && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-950/60 backdrop-blur-xs">
            <div className="bg-white rounded-t-3xl sm:rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-slate-200">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                  <ShieldAlert className="w-5 h-5 text-indigo-600" />
                  Escalate {escalatingId} to Collector
                </h3>
                <button
                  type="button"
                  onClick={() => setEscalatingId(null)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-xs text-slate-600">
                Escalating places this case on the District Collector&apos;s Level-2 Command queue for immediate administrative intervention.
              </p>
              <form onSubmit={handleConfirmEscalate} className="space-y-3">
                <textarea
                  rows={3}
                  required
                  value={escalateReason}
                  onChange={(e) => setEscalateReason(e.target.value)}
                  placeholder="Enter reason for Collector escalation (e.g. Multi-department clearance needed, repeated SLA breach)..."
                  className="w-full p-3 rounded-xl border border-slate-200 text-sm sm:text-xs text-slate-900 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                />
                <div className="flex flex-col-reverse sm:flex-row justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setEscalatingId(null)}
                    className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer"
                  >
                    Confirm Level-2 Escalation
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </DashboardAuthGuard>
  );
}
