'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import Link from 'next/link';
import {
  Users,
  AlertTriangle,
  ChevronRight,
} from 'lucide-react';

export default function SupervisorDashboard() {
  const { currentUser, complaints, assignComplaint, allUsers } = useApp();
  const [selectedOfficer, setSelectedOfficer] = useState('');
  const [assigningComplaintId, setAssigningComplaintId] = useState<string | null>(null);

  const officers = allUsers.filter((u) => u.role === 'officer');

  // Complaints in supervisor's department or queue
  const deptComplaints = complaints;
  const overdueCases = deptComplaints.filter((c) => c.isOverdue);
  const reopenedCases = deptComplaints.filter((c) => c.status === 'reopened');
  const escalatedCases = deptComplaints.filter((c) => c.escalationLevel > 0);

  const handleReassign = (complaintId: string) => {
    if (!selectedOfficer) {
      alert('Please select an officer from the list.');
      return;
    }
    const officerObj = officers.find((o) => o.id === selectedOfficer);
    if (officerObj) {
      assignComplaint(complaintId, officerObj.id, officerObj.name);
      setAssigningComplaintId(null);
      setSelectedOfficer('');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-6 sm:py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Supervisor Header */}
        <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-slate-100 border border-slate-200 text-slate-900 font-bold flex items-center justify-center text-lg flex-shrink-0">
              {currentUser.name[0]}
            </div>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">{currentUser.name}</h1>
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 border border-slate-200">
                  Supervisor Control
                </span>
              </div>
              <p className="text-xs text-slate-600 font-medium">
                {currentUser.designation || 'Superintending Engineer (Zone VI)'} • {currentUser.departmentName || 'GHMC / Public Works'}
              </p>
              <p className="text-[11px] text-slate-400">Jurisdiction: Department Queue & Escalation Gate</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-medium text-slate-500">Supervisory Status:</span>
            <span className="font-semibold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-lg border border-emerald-200">
              Active Enforcement
            </span>
          </div>
        </div>

        {/* Monitoring Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-1">
            <p className="text-xs font-medium text-slate-500">Department Queue</p>
            <p className="text-3xl font-bold text-slate-900 tabular-nums">{deptComplaints.length}</p>
          </div>
          <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-1">
            <p className="text-xs font-medium text-rose-700 flex items-center gap-1">
              <AlertTriangle className="w-3.5 h-3.5" /> Overdue SLA Breaches
            </p>
            <p className="text-3xl font-bold text-rose-700 tabular-nums">{overdueCases.length}</p>
          </div>
          <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-1">
            <p className="text-xs font-medium text-slate-500">Disputed / Reopened</p>
            <p className="text-3xl font-bold text-slate-900 tabular-nums">{reopenedCases.length}</p>
          </div>
          <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-1">
            <p className="text-xs font-medium text-slate-500">Active Escalations</p>
            <p className="text-3xl font-bold text-slate-900 tabular-nums">{escalatedCases.length}</p>
          </div>
        </div>

        {/* Officer Workload Distribution Overview */}
        <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Users className="w-4 h-4 text-slate-600" />
            Field Officer Workload Distribution
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {officers.map((officer) => {
              const activeCount = complaints.filter(
                (c) => c.assignedOfficerId === officer.id && c.status !== 'resolved' && c.status !== 'closed'
              ).length;
              const resolvedCount = complaints.filter(
                (c) => c.assignedOfficerId === officer.id && (c.status === 'resolved' || c.status === 'closed')
              ).length;

              return (
                <div
                  key={officer.id}
                  className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-white border border-slate-200 text-slate-800 font-bold flex items-center justify-center text-sm">
                      {officer.name[0]}
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-900">{officer.name}</p>
                      <p className="text-[11px] text-slate-500">{officer.designation || 'Engineer'}</p>
                    </div>
                  </div>

                  <div className="text-right text-xs tabular-nums">
                    <p className="font-semibold text-slate-900">{activeCount} Active Tasks</p>
                    <p className="text-[10px] text-slate-500">{resolvedCount} Completed</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Action Priority Queue: Overdue, Reopened & Escalated */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-5 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Critical Supervision Queue (SLA Breaches & Citizen Disputes)
              </h2>
              <p className="text-xs text-slate-500">
                Intervene on overdue tasks, reassign field personnel, or escalate directly to District Collector
              </p>
            </div>
            <span className="text-xs font-semibold text-rose-700 bg-rose-50 px-2.5 py-1 rounded-md border border-rose-200 self-start sm:self-center">
              Immediate Attention
            </span>
          </div>

          <div className="divide-y divide-slate-100">
            {deptComplaints.slice(0, 8).map((c) => (
              <div
                key={c.id}
                className="py-4 hover:bg-slate-50/70 px-2 sm:px-3 rounded-xl transition-colors flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
              >
                <div className="space-y-1.5 flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-slate-700">{c.id}</span>
                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded-full uppercase border ${
                        c.priority === 'critical'
                          ? 'bg-rose-50 text-rose-700 border-rose-200'
                          : 'bg-slate-100 text-slate-700 border-slate-200'
                      }`}
                    >
                      {c.priority}
                    </span>
                    {c.isOverdue && (
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200">
                        OVERDUE
                      </span>
                    )}
                    {c.status === 'reopened' && (
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200">
                        CITIZEN DISPUTED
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
                    <span>Assigned: {c.assignedOfficerName || 'Unassigned'}</span>
                    <span>•</span>
                    <span>{c.locality}, {c.district}</span>
                    <span>•</span>
                    <span className="font-medium text-slate-700">
                      SLA: {new Date(c.slaDeadline).toLocaleDateString()}
                    </span>
                  </div>

                  {assigningComplaintId === c.id && (
                    <div className="mt-3 p-3 bg-slate-50 rounded-xl border border-slate-200 flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-semibold text-slate-700">Reassign to:</span>
                      <select
                        value={selectedOfficer}
                        onChange={(e) => setSelectedOfficer(e.target.value)}
                        className="px-2 py-1 rounded border border-slate-300 bg-white"
                      >
                        <option value="">Select Officer...</option>
                        {officers.map((o) => (
                          <option key={o.id} value={o.id}>
                            {o.name} ({o.designation || 'Engineer'})
                          </option>
                        ))}
                      </select>
                      <button
                        onClick={() => handleReassign(c.id)}
                        className="px-3 py-1 bg-slate-900 text-white rounded font-semibold hover:bg-slate-800"
                      >
                        Confirm
                      </button>
                      <button
                        onClick={() => setAssigningComplaintId(null)}
                        className="px-2 py-1 text-slate-500 hover:text-slate-700"
                      >
                        Cancel
                      </button>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 flex-shrink-0 self-end sm:self-center">
                  <button
                    onClick={() => setAssigningComplaintId(c.id)}
                    className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs"
                  >
                    Reassign
                  </button>

                  <Link
                    href={`/complaints/${c.id}`}
                    className="px-4 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs flex items-center gap-1 transition-colors"
                  >
                    Review Case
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
