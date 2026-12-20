'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import {
  Search,
  Clock,
  AlertTriangle,
  Building2,
  Calendar,
  ChevronRight,
} from 'lucide-react';

export default function TrackComplaintsPage() {
  const router = useRouter();
  const { complaints } = useApp();
  const [searchId, setSearchId] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchId.trim()) {
      router.push(`/complaints/${searchId.trim().toUpperCase()}`);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'resolved':
      case 'closed':
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">RESOLVED</span>;
      case 'in_progress':
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800 border border-blue-200">IN PROGRESS</span>;
      case 'reopened':
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-800 border border-rose-200">REOPENED / DISPUTED</span>;
      default:
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200">{status.replace('_', ' ').toUpperCase()}</span>;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-10">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-teal-50 border border-teal-200 text-teal-800 text-xs font-bold">
            <Clock className="w-3.5 h-3.5 text-teal-600" />
            LIVE SLA & AUDIT TRACKER
          </div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">
            Track Grievance Status & SLA Progress
          </h1>
          <p className="text-xs sm:text-sm text-slate-600">
            Enter your unique grievance reference number to inspect real-time departmental assignments, field crew updates, and verification milestones.
          </p>
        </div>

        {/* Search Box */}
        <div className="max-w-xl mx-auto">
          <form
            onSubmit={handleSearch}
            className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 p-2 rounded-2xl bg-white border border-slate-300 shadow-md"
          >
            <div className="flex items-center gap-2 flex-1 min-w-0 px-2">
              <Search className="w-5 h-5 text-slate-400 flex-shrink-0" />
              <input
                type="text"
                value={searchId}
                onChange={(e) => setSearchId(e.target.value)}
                placeholder="e.g. LKS-2026-7841, LKS-2026-7842..."
                className="w-full bg-transparent border-none text-sm text-slate-900 placeholder-slate-400 focus:outline-hidden py-1.5"
              />
            </div>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs flex-shrink-0 transition-colors shadow-xs cursor-pointer"
            >
              Track Case
            </button>
          </form>
        </div>

        {/* Recent Cases Index */}
        <div className="bg-white rounded-3xl border border-slate-200 p-4 sm:p-8 space-y-6 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900">All Submitted Grievances</h3>
              <p className="text-xs text-slate-500">Click any case to inspect real-time timeline and officer evidence</p>
            </div>
            <span className="text-xs font-bold text-teal-700 bg-teal-50 px-2.5 py-1 rounded-md border border-teal-200">
              {complaints.length} Records
            </span>
          </div>

          <div className="divide-y divide-slate-100">
            {complaints.map((c) => (
              <div
                key={c.id}
                onClick={() => router.push(`/complaints/${c.id}`)}
                className="py-4 hover:bg-slate-50/80 rounded-xl px-2 sm:px-3 transition-colors cursor-pointer flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 group"
              >
                <div className="space-y-1.5 w-full sm:flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-mono text-xs font-bold text-teal-800">{c.id}</span>
                    {getStatusBadge(c.status)}
                    <span className="font-mono text-[11px] uppercase font-semibold text-slate-500">
                      {c.priority}
                    </span>
                    {c.isOverdue && (
                      <span className="font-mono text-[11px] font-bold text-rose-700 inline-flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3" />
                        OVERDUE
                      </span>
                    )}
                    {c.escalationLevel > 0 && (
                      <span className="font-mono text-[11px] font-bold text-slate-700">
                        LVL {c.escalationLevel}
                      </span>
                    )}
                  </div>

                  <h4 className="text-sm font-bold text-slate-900 line-clamp-2 sm:truncate group-hover:text-teal-700 transition-colors">
                    {c.title}
                  </h4>

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500">
                    <span className="flex items-center gap-1">
                      <Building2 className="w-3 h-3 text-slate-400 flex-shrink-0" />
                      <span className="truncate max-w-[200px] sm:max-w-none">{c.departmentName}</span>
                    </span>
                    <span>{c.locality}, {c.district}</span>
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-slate-400 flex-shrink-0" />
                      {new Date(c.submittedAt).toLocaleDateString('en-IN', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                        timeZone: 'Asia/Kolkata',
                      })}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-shrink-0 self-end sm:self-center">
                  <span className="text-xs font-bold text-teal-600 group-hover:translate-x-0.5 transition-transform flex items-center gap-1">
                    Inspect Timeline
                    <ChevronRight className="w-4 h-4" />
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
