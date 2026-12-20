'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useApp } from '@/context/AppContext';
import { DashboardAuthGuard } from '@/components/DashboardAuthGuard';
import {
  PlusCircle,
  Sparkles,
  ChevronRight,
  UserCog,
  Save,
  X,
  CheckCircle2,
  Camera,
  Trash2,
} from 'lucide-react';

export default function CitizenDashboard() {
  const { currentUser, complaints, districts, updateUserProfile } = useApp();
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMessage, setProfileMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [formState, setFormState] = useState({
    name: currentUser.name,
    email: currentUser.email,
    phone: currentUser.phone,
    district: currentUser.district,
    mandal: currentUser.mandal || '',
    badge: currentUser.badge || '',
    avatar: currentUser.avatar || '',
  });

  useEffect(() => {
    if (!isEditingProfile) {
      setFormState({
        name: currentUser.name,
        email: currentUser.email,
        phone: currentUser.phone,
        district: currentUser.district,
        mandal: currentUser.mandal || '',
        badge: currentUser.badge || '',
        avatar: currentUser.avatar || '',
      });
    }
  }, [currentUser, isEditingProfile]);

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 500 * 1024) {
      setProfileMessage({ type: 'error', text: 'Profile photo must be under 500 KB.' });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setFormState((prev) => ({ ...prev, avatar: reader.result as string }));
        setProfileMessage(null);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.name.trim()) {
      setProfileMessage({ type: 'error', text: 'Full name cannot be empty.' });
      return;
    }
    setSavingProfile(true);
    setProfileMessage(null);
    const result = await updateUserProfile({
      name: formState.name,
      email: formState.email,
      phone: formState.phone,
      district: formState.district,
      mandal: formState.mandal,
      badge: formState.badge,
      avatar: formState.avatar,
    });
    setSavingProfile(false);
    if (!result.ok) {
      setProfileMessage({ type: 'error', text: result.error || 'Could not update profile.' });
      return;
    }
    setIsEditingProfile(false);
    setProfileMessage({ type: 'success', text: 'Profile updated successfully.' });
  };

  const myComplaints = complaints.filter(
    (c) => c.citizenId === currentUser.id || currentUser.role === 'citizen'
  );

  const activeCases = myComplaints.filter((c) => c.status !== 'resolved' && c.status !== 'closed');
  const resolvedCases = myComplaints.filter((c) => c.status === 'resolved' || c.status === 'closed');

  return (
    <DashboardAuthGuard requiredRole="citizen">
      <div className="min-h-screen bg-slate-50 py-6 sm:py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          {/* Welcome Command Header */}
          <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 sm:gap-4 min-w-0 w-full lg:w-auto">
              {currentUser.avatar ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={currentUser.avatar}
                  alt={currentUser.name}
                  className="w-12 h-12 rounded-xl object-cover border border-slate-200 flex-shrink-0"
                />
              ) : (
                <div className="w-12 h-12 rounded-xl bg-teal-50 border border-teal-200 text-teal-700 font-bold flex items-center justify-center text-lg flex-shrink-0">
                  {currentUser.name[0]}
                </div>
              )}
              <div className="space-y-1 min-w-0 flex-1">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  Citizen Portal • {currentUser.district}
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight truncate">
                    Welcome, {currentUser.name}
                  </h1>
                  <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-teal-50 text-teal-800 border border-teal-200">
                    {currentUser.badge || 'Verified Citizen'}
                  </span>
                </div>
                <p className="text-xs text-slate-500 truncate">
                  {currentUser.phone} • {currentUser.email} • {currentUser.mandal || 'Telangana'}
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full lg:w-auto flex-shrink-0">
              <Link
                href="/complaints/new"
                className="px-5 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-semibold text-xs transition-colors flex items-center justify-center gap-2 shadow-xs"
              >
                <PlusCircle className="w-4 h-4" />
                File New Grievance
              </Link>
              <button
                type="button"
                onClick={() => {
                  setProfileMessage(null);
                  setIsEditingProfile((prev) => {
                    const next = !prev;
                    if (next) {
                      setTimeout(() => {
                        document.getElementById('citizen-profile')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                      }, 50);
                    }
                    return next;
                  });
                }}
                className="px-4 py-2.5 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 font-semibold text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <UserCog className="w-4 h-4 text-slate-500" />
                {isEditingProfile ? 'Close Profile' : 'Edit Profile'}
              </button>
              <Link
                href="/assistant"
                className="px-4 py-2.5 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 font-semibold text-xs transition-colors flex items-center justify-center gap-2"
              >
                <Sparkles className="w-4 h-4 text-teal-700" />
                AI Assistant
              </Link>
            </div>
          </div>

          {/* Attention-First KPI Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <div
              className={`sm:col-span-2 p-5 rounded-2xl border shadow-xs flex items-center justify-between gap-4 ${
                activeCases.length > 0
                  ? 'bg-amber-50/50 border-amber-200'
                  : 'bg-white border-slate-200'
              }`}
            >
              <div className="space-y-1">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-800">
                  Priority Focus • Under Active Action
                </p>
                <p className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight tabular-nums">
                  {activeCases.length}
                </p>
                <p className="text-xs text-slate-600">
                  {activeCases.length > 0
                    ? 'Open grievances currently tracked under department SLAs'
                    : 'All submitted grievances are resolved or closed'}
                </p>
              </div>
              <Link
                href="/complaints/new"
                className="px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-800 flex items-center gap-1 flex-shrink-0"
              >
                New Case
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-1">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Total Filed
              </p>
              <p className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight tabular-nums">
                {myComplaints.length}
              </p>
              <p className="text-xs text-slate-500">Lifetime submissions</p>
            </div>

            <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-1">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700">
                Resolved
              </p>
              <p className="text-2xl sm:text-3xl font-bold text-emerald-700 tracking-tight tabular-nums">
                {resolvedCases.length}
              </p>
              <p className="text-xs text-slate-500">Verified &amp; closed</p>
            </div>
          </div>

          {/* Citizen Profile Card */}
          <div id="citizen-profile" className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-4 scroll-mt-24">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3.5">
              <div>
                <h2 className="text-base font-bold text-slate-900">Citizen Profile</h2>
                <p className="text-xs text-slate-500">
                  View and update your name, contact details, location, badge, or profile photo
                </p>
              </div>
              {!isEditingProfile && (
                <button
                  type="button"
                  onClick={() => {
                    setProfileMessage(null);
                    setIsEditingProfile(true);
                  }}
                  className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-colors flex items-center gap-1.5"
                >
                  <UserCog className="w-3.5 h-3.5" />
                  Edit Details
                </button>
              )}
            </div>

            {profileMessage && (
              <div
                className={`px-3.5 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2 border ${
                  profileMessage.type === 'success'
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                    : 'bg-rose-50 text-rose-800 border-rose-200'
                }`}
              >
                <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                <span>{profileMessage.text}</span>
              </div>
            )}

            {isEditingProfile ? (
              <form onSubmit={handleSaveProfile} className="space-y-4">
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                  {formState.avatar ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={formState.avatar}
                      alt={formState.name || 'Profile'}
                      className="w-16 h-16 rounded-xl object-cover border border-slate-300 flex-shrink-0"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-xl bg-teal-50 border border-teal-200 text-teal-700 font-bold flex items-center justify-center text-xl flex-shrink-0">
                      {(formState.name || 'C')[0]}
                    </div>
                  )}
                  <div className="flex-1 space-y-2 w-full">
                    <div className="flex flex-wrap items-center gap-2">
                      <label className="cursor-pointer px-3 py-1.5 rounded-lg bg-white hover:bg-slate-100 border border-slate-300 text-xs font-bold text-slate-700 inline-flex items-center gap-1.5">
                        <Camera className="w-3.5 h-3.5" />
                        Upload Photo
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleAvatarUpload}
                          className="hidden"
                        />
                      </label>
                      {formState.avatar && (
                        <button
                          type="button"
                          onClick={() => setFormState((prev) => ({ ...prev, avatar: '' }))}
                          className="px-3 py-1.5 rounded-lg bg-white hover:bg-rose-50 border border-rose-200 text-xs font-bold text-rose-700 inline-flex items-center gap-1.5"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Remove Photo
                        </button>
                      )}
                    </div>
                    <input
                      type="url"
                      value={formState.avatar}
                      onChange={(e) => setFormState((prev) => ({ ...prev, avatar: e.target.value }))}
                      placeholder="Or paste image URL (optional)"
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                  <label className="space-y-1 block">
                    <span className="text-[11px] font-bold text-slate-600 uppercase tracking-wide">
                      Full Name
                    </span>
                    <input
                      type="text"
                      required
                      value={formState.name}
                      onChange={(e) => setFormState((prev) => ({ ...prev, name: e.target.value }))}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </label>

                  <label className="space-y-1 block">
                    <span className="text-[11px] font-bold text-slate-600 uppercase tracking-wide">
                      Email Address
                    </span>
                    <input
                      type="email"
                      required
                      value={formState.email}
                      onChange={(e) => setFormState((prev) => ({ ...prev, email: e.target.value }))}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </label>

                  <label className="space-y-1 block">
                    <span className="text-[11px] font-bold text-slate-600 uppercase tracking-wide">
                      Mobile Number
                    </span>
                    <input
                      type="tel"
                      required
                      value={formState.phone}
                      onChange={(e) => setFormState((prev) => ({ ...prev, phone: e.target.value }))}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </label>

                  <label className="space-y-1 block">
                    <span className="text-[11px] font-bold text-slate-600 uppercase tracking-wide">
                      District
                    </span>
                    <select
                      value={formState.district}
                      onChange={(e) => setFormState((prev) => ({ ...prev, district: e.target.value }))}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500"
                    >
                      {!districts.some((d) => d.name === formState.district) && formState.district && (
                        <option value={formState.district}>{formState.district}</option>
                      )}
                      {districts.map((d) => (
                        <option key={d.id} value={d.name}>
                          {d.name}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="space-y-1 block">
                    <span className="text-[11px] font-bold text-slate-600 uppercase tracking-wide">
                      Mandal / Locality
                    </span>
                    <input
                      type="text"
                      value={formState.mandal}
                      onChange={(e) => setFormState((prev) => ({ ...prev, mandal: e.target.value }))}
                      placeholder="e.g., Serilingampally"
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </label>

                  <label className="space-y-1 block">
                    <span className="text-[11px] font-bold text-slate-600 uppercase tracking-wide">
                      Profile Label / Badge
                    </span>
                    <input
                      type="text"
                      value={formState.badge}
                      onChange={(e) => setFormState((prev) => ({ ...prev, badge: e.target.value }))}
                      placeholder="e.g., Verified Citizen"
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </label>
                </div>

                <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setIsEditingProfile(false);
                      setProfileMessage(null);
                    }}
                    className="px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold inline-flex items-center gap-1.5"
                  >
                    <X className="w-3.5 h-3.5" />
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingProfile}
                    className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 disabled:opacity-60 text-white text-xs font-bold inline-flex items-center gap-1.5"
                  >
                    <Save className="w-3.5 h-3.5" />
                    {savingProfile ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </form>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                  <p className="text-[10px] font-bold text-slate-500 uppercase">Full Name</p>
                  <p className="text-xs font-bold text-slate-900 mt-0.5 truncate">{currentUser.name}</p>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                  <p className="text-[10px] font-bold text-slate-500 uppercase">Email</p>
                  <p className="text-xs font-bold text-slate-900 mt-0.5 truncate">{currentUser.email}</p>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                  <p className="text-[10px] font-bold text-slate-500 uppercase">Mobile</p>
                  <p className="text-xs font-bold text-slate-900 mt-0.5 truncate">{currentUser.phone}</p>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                  <p className="text-[10px] font-bold text-slate-500 uppercase">District & Mandal</p>
                  <p className="text-xs font-bold text-slate-900 mt-0.5 truncate">
                    {currentUser.district}
                    {currentUser.mandal ? `, ${currentUser.mandal}` : ''}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                  <p className="text-[10px] font-bold text-slate-500 uppercase">Profile Badge</p>
                  <p className="text-xs font-bold text-slate-900 mt-0.5 truncate">
                    {currentUser.badge || 'Citizen Portal'}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Primary Workspace: Grievances List */}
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
                        <span>
                          Filed:{' '}
                          {new Date(c.submittedAt).toLocaleDateString('en-IN', {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric',
                            timeZone: 'Asia/Kolkata',
                          })}
                        </span>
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
