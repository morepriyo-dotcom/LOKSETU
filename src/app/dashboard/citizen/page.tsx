'use client';

import React from 'react';
import Link from 'next/link';
import { useApp } from '@/context/AppContext';
import { DashboardAuthGuard } from '@/components/DashboardAuthGuard';
import { PlusCircle, Sparkles, ChevronRight } from 'lucide-react';

export default function CitizenDashboard() {
  const { currentUser, complaints } = useApp();

  const myComplaints = complaints.filter(
    (c) => c.citizenId === currentUser.id || currentUser.role === 'citizen'
  );

  const activeCases = myComplaints.filter((c) => c.status !== 'resolved' && c.status !== 'closed');
  const resolvedCases = myComplaints.filter((c) => c.status === 'resolved' || c.status === 'closed');

  return (
    <DashboardAuthGuard requiredRole="citizen">
      <div className="min-h-screen bg-slate-50 py-6 sm:py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          {/* Welcome Header */}
          <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 border-t-4 border-t-teal-600 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 sm:gap-4 min-w-0 w-full md:w-auto">
              <div className="w-12 h-12 rounded-xl bg-teal-50 border border-teal-200 text-teal-700 font-bold flex items-center justify-center text-lg flex-shrink-0">
                {currentUser.name[0]}
              </div>
              <div className="space-y-1 min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-lg sm:text-2xl font-black text-slate-900 tracking-tight truncate">
                    Welcome, {currentUser.name}
                  </h1>
                  <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-teal-50 text-teal-800 border border-teal-200">
                    Citizen Portal
                  </span>
                </div>
                <p className="text-xs text-slate-500 truncate">
                  {currentUser.phone} • {currentUser.district}, {currentUser.mandal || 'Telangana'}
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full md:w-auto">
              <Link
                href="/complaints/new"
                className="px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs transition-colors flex items-center justify-center gap-2 shadow-xs"
              >
                <PlusCircle className="w-4 h-4" />
                File New Grievance
              </Link>
              <Link
                href="/assistant"
                className="px-4 py-2.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-800 border border-indigo-200 font-bold text-xs transition-colors flex items-center justify-center gap-2"
              >
                <Sparkles className="w-4 h-4 text-indigo-600" />
                AI Assistant
              </Link>
            </div>
          </div>

          {/* Stats Row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
            <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200 border-l-4 border-l-teal-500 shadow-xs space-y-1">
              <p className="text-xs font-semibold text-slate-500">Total Filed Grievances</p>
              <p className="text-2xl sm:text-3xl font-black text-slate-900 tabular-nums">
                {myComplaints.length}
              </p>
            </div>
            <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200 border-l-4 border-l-amber-500 shadow-xs space-y-1">
              <p className="text-xs font-semibold text-amber-800">Under Active Action / SLA</p>
              <p className="text-2xl sm:text-3xl font-black text-amber-700 tabular-nums">
                {activeCases.length}
              </p>
            </div>
            <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200 border-l-4 border-l-emerald-500 shadow-xs space-y-1">
              <p className="text-xs font-semibold text-emerald-700">Successfully Resolved</p>
              <p className="text-2xl sm:text-3xl font-black text-emerald-700 tabular-nums">
                {resolvedCases.length}
              </p>
            </div>
          </div>

          {/* Complaints List */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 space-y-5 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-base font-bold text-slate-900">Your Submitted Grievances</h2>
                <p className="text-xs text-slate-500">
                  Track progress, check officer remarks, and verify resolution
                </p>
              </div>
              <Link
                href="/complaints/new"
                className="text-xs font-bold text-teal-700 hover:text-teal-900 flex items-center gap-1"
              >
                + Submit Another
              </Link>
            </div>

            <div className="divide-y divide-slate-100">
              {myComplaints.length === 0 ? (
                <div className="py-12 text-center space-y-3">
                  <p className="text-xs text-slate-500">You haven&apos;t filed any grievances yet.</p>
                  <Link
                    href="/complaints/new"
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-teal-600 text-white text-xs font-bold"
                  >
                    <PlusCircle className="w-4 h-4" />
                    File Your First Grievance
                  </Link>
                </div>
              ) : (
                myComplaints.map((c) => (
                  <div
                    key={c.id}
                    className="py-4 hover:bg-slate-50/70 px-1 sm:px-3 rounded-xl transition-colors flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3.5"
                  >
                    <div className="space-y-1.5 w-full sm:flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                        <span className="font-mono text-xs font-bold text-teal-700 bg-teal-50 px-2 py-0.5 rounded border border-teal-200">
                          {c.id}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase border ${
                            c.status === 'resolved' || c.status === 'closed'
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : c.status === 'reopened'
                              ? 'bg-rose-50 text-rose-700 border-rose-200'
                              : 'bg-sky-50 text-sky-700 border-sky-200'
                          }`}
                        >
                          {c.status.replace('_', ' ')}
                        </span>
                        <span className="text-[10px] font-medium text-slate-600 bg-slate-100 px-2 py-0.5 rounded">
                          {c.category}
                        </span>
                        {c.isOverdue && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200">
                            OVERDUE
                          </span>
                        )}
                      </div>

                      <h4 className="text-sm font-bold text-slate-900 line-clamp-2 sm:truncate">
                        {c.title}
                      </h4>

                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500">
                        <span>{c.departmentName}</span>
                        <span>{c.locality}</span>
                        <span>Filed: {new Date(c.submittedAt).toLocaleDateString()}</span>
                      </div>
                    </div>

                    <Link
                      href={`/complaints/${c.id}`}
                      className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors flex-shrink-0"
                    >
                      Track Progress
                      <ChevronRight className="w-3.5 h-3.5 text-teal-600" />
                    </Link>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </DashboardAuthGuard>
  );
}
