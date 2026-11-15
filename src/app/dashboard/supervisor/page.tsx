'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import Link from 'next/link';
import {
  Shield,
  Users,
  AlertTriangle,
  Clock,
  CheckCircle2,
  Building2,
  RotateCcw,
  ChevronRight,
  ExternalLink,
  Search,
  Filter,
} from 'lucide-react';

export default function SupervisorDashboard() {
  const { currentUser, complaints, assignComplaint, escalateComplaint, allUsers } = useApp();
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
    <div className="min-h-screen bg-slate-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Supervisor Header */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-amber-100 border border-amber-200 text-amber-900 font-bold flex items-center justify-center text-xl shadow-xs">
              {currentUser.name[0]}
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-black text-slate-900">{currentUser.name}</h1>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-800 border border-amber-200">
                  Supervisor Control
                </span>
              </div>
              <p className="text-xs text-slate-600 font-medium">
                {currentUser.designation || 'Superintending Engineer (Zone VI)'} • {currentUser.departmentName || 'GHMC / Public Works'}
              </p>
              <p className="text-[11px] text-slate-400">Jurisdiction: Department Queue & Escalation Gate</p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="font-bold text-slate-500">Supervisory Status:</span>
            <span className="font-bold text-emerald-800 bg-emerald-50 px-3 py-1 rounded-lg border border-emerald-200">
              Active Enforcement
            </span>
          </div>
        </div>

        {/* Monitoring Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-1">
            <p className="text-xs font-semibold text-slate-500">Department Queue</p>
            <p className="text-3xl font-extrabold text-slate-900">{deptComplaints.length}</p>
          </div>
          <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-1">
            <p className="text-xs font-semibold text-rose-600 flex items-center gap-1">
              <AlertTriangle className="w-3.5 h-3.5" /> Overdue SLA Breaches
            </p>
            <p className="text-3xl font-extrabold text-rose-600">{overdueCases.length}</p>
          </div>
          <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-1">
            <p className="text-xs font-semibold text-purple-600">Disputed / Reopened Cases</p>
            <p className="text-3xl font-extrabold text-purple-600">{reopenedCases.length}</p>
          </div>
          <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-1">
            <p className="text-xs font-semibold text-blue-600">Active Escalations (Lvl 1 & 2)</p>
            <p className="text-3xl font-extrabold text-blue-600">{escalatedCases.length}</p>
          </div>
        </div>

        {/* Officer Workload Distribution Overview */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Users className="w-4 h-4 text-teal-600" />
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
                  className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-teal-100 text-teal-800 font-bold flex items-center justify-center text-sm">
                      {officer.name[0]}
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-900">{officer.name}</p>
                      <p className="text-[11px] text-slate-500">{officer.designation || 'Engineer'}</p>
                    </div>
                  </div>

                  <div className="text-right text-xs">
                    <p className="font-bold text-teal-700">{activeCount} Active Tasks</p>
                    <p className="text-[10px] text-slate-400">{resolvedCount} Completed</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Action Priority Queue: Overdue, Reopened & Escalated */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-xs">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Critical Supervision Queue (SLA Breaches & Citizen Disputes)
              </h2>
              <p className="text-xs text-slate-500">
                Intervene on overdue tasks, reassign field personnel, or escalate directly to District Collector
              </p>
            </div>
            <span className="text-xs font-bold text-rose-700 bg-rose-50 px-2.5 py-1 rounded-md border border-rose-200">
              Immediate Attention
            </span>
          </div>

          <div className="divide-y divide-slate-100">
            {deptComplaints.slice(0, 8).map((c) => (
              <div
                key={c.id}
                className="py-4 hover:bg-slate-50/70 px-3 rounded-xl transition-colors flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
              >
                <div className="space-y-1.5 flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-teal-700">{c.id}</span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                        c.priority === 'critical'
                          ? 'bg-rose-100 text-rose-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {c.priority}
                    </span>
                    {c.isOverdue && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-rose-100 text-rose-800 border border-rose-200">
                        OVERDUE
                      </span>
                    )}
                    {c.status === 'reopened' && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-purple-100 text-purple-800 border border-purple-200 animate-pulse">
                        CITIZEN DISPUTED
                      </span>
                    )}
                    {c.escalationLevel > 0 && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-100 text-blue-800 border border-blue-200">
                        LVL {c.escalationLevel} ESCALATED
                      </span>
                    )}
                  </div>

                  <h4 className="text-sm font-bold text-slate-900 truncate">{c.title}</h4>

                  <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500">
                    <span>Assigned: {c.assignedOfficerName || 'Unassigned'}</span>
                    <span>•</span>
                    <span>{c.locality}, {c.district}</span>
                    <span>•</span>
                    <span className="font-semibold text-teal-700">
                      SLA: {new Date(c.slaDeadline).toLocaleDateString()}
                    </span>
                  </div>

                  {assigningComplaintId === c.id && (
                    <div className="mt-3 p-3 bg-amber-50 rounded-xl border border-amber-200 flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-bold text-slate-700">Reassign to:</span>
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
                        className="px-3 py-1 bg-teal-600 text-white rounded font-bold hover:bg-teal-700"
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
                    className="px-3 py-1.5 rounded-xl border border-slate-300 hover:bg-slate-100 text-slate-700 font-semibold text-xs"
                  >
                    Reassign
                  </button>

                  <Link
                    href={`/complaints/${c.id}`}
                    className="px-4 py-1.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs flex items-center gap-1 shadow-xs transition-colors"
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
