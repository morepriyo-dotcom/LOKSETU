'use client';

import React from 'react';
import { useApp } from '@/context/AppContext';
import Link from 'next/link';
import {
  User,
  PlusCircle,
  Clock,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Sparkles,
  Building2,
  Calendar,
  Search,
  ExternalLink,
  ChevronRight,
} from 'lucide-react';

export default function CitizenDashboard() {
  const { currentUser, complaints } = useApp();

  // Filter complaints filed by this citizen or show demo citizen's complaints
  const myComplaints = complaints.filter(
    (c) => c.citizenId === currentUser.id || currentUser.role === 'citizen'
  );

  const activeCases = myComplaints.filter((c) => c.status !== 'resolved' && c.status !== 'closed');
  const resolvedCases = myComplaints.filter((c) => c.status === 'resolved' || c.status === 'closed');

  return (
    <div className="min-h-screen bg-slate-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Welcome Header */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-teal-100 border border-teal-200 text-teal-900 font-bold flex items-center justify-center text-xl shadow-xs">
              {currentUser.name[0]}
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-black text-slate-900">
                  Welcome, {currentUser.name}
                </h1>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-sky-100 text-sky-800 border border-sky-200">
                  Citizen Portal
                </span>
              </div>
              <p className="text-xs text-slate-500">
                {currentUser.phone} • {currentUser.district}, {currentUser.mandal || 'Telangana'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/complaints/new"
              className="px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs shadow-xs transition-colors flex items-center gap-2"
            >
              <PlusCircle className="w-4 h-4" />
              File New Grievance
            </Link>
            <Link
              href="/assistant"
              className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs transition-colors flex items-center gap-2"
            >
              <Sparkles className="w-4 h-4 text-teal-400" />
              AI Assistant
            </Link>
          </div>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-1">
            <p className="text-xs font-semibold text-slate-500">Total Filed Grievances</p>
            <p className="text-3xl font-extrabold text-slate-900">{myComplaints.length}</p>
          </div>
          <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-1">
            <p className="text-xs font-semibold text-slate-500">Under Active Action / SLA</p>
            <p className="text-3xl font-extrabold text-blue-600">{activeCases.length}</p>
          </div>
          <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-1">
            <p className="text-xs font-semibold text-slate-500">Successfully Resolved</p>
            <p className="text-3xl font-extrabold text-emerald-600">{resolvedCases.length}</p>
          </div>
        </div>

        {/* Complaints List */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-xs">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">Your Submitted Grievances</h2>
              <p className="text-xs text-slate-500">Track progress, check officer remarks, and verify resolution</p>
            </div>
            <Link
              href="/complaints/new"
              className="text-xs font-bold text-teal-600 hover:text-teal-800 flex items-center gap-1"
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
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-teal-600 text-white text-xs font-bold"
                >
                  <PlusCircle className="w-4 h-4" />
                  File Your First Grievance
                </Link>
              </div>
            ) : (
              myComplaints.map((c) => (
                <div
                  key={c.id}
                  className="py-4 hover:bg-slate-50/70 px-3 rounded-xl transition-colors flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5 flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-teal-700">{c.id}</span>
                      <span
                        className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase ${
                          c.status === 'resolved' || c.status === 'closed'
                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                            : c.status === 'reopened'
                            ? 'bg-rose-100 text-rose-800 border border-rose-200'
                            : 'bg-blue-100 text-blue-800 border border-blue-200'
                        }`}
                      >
                        {c.status.replace('_', ' ')}
                      </span>
                      <span className="text-[10px] font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                        {c.category}
                      </span>
                      {c.isOverdue && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-rose-100 text-rose-800">
                          OVERDUE
                        </span>
                      )}
                    </div>

                    <h4 className="text-sm font-bold text-slate-900 truncate">{c.title}</h4>

                    <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500">
                      <span>{c.departmentName}</span>
                      <span>•</span>
                      <span>{c.locality}</span>
                      <span>•</span>
                      <span>Filed: {new Date(c.submittedAt).toLocaleDateString()}</span>
                    </div>
                  </div>

                  <Link
                    href={`/complaints/${c.id}`}
                    className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs flex items-center gap-1.5 transition-colors self-end sm:self-center"
                  >
                    Track Progress
                    <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
                  </Link>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
