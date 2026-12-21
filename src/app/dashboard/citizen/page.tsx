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
  ShieldCheck,
} from 'lucide-react';

interface RoleRequestItem {
  id: string;
  requestedRole: string;
  employeeId: string;
  district: string;
  departmentName?: string | null;
  designation: string;
  status: string;
  reviewNote?: string | null;
  createdAt: string;
}

export default function CitizenDashboard() {
  const { currentUser, complaints, districts, departments, updateUserProfile } = useApp();
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMessage, setProfileMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [roleRequests, setRoleRequests] = useState<RoleRequestItem[]>([]);
  const [showRoleForm, setShowRoleForm] = useState(false);
  const [submittingRole, setSubmittingRole] = useState(false);
  const [roleMessage, setRoleMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [roleForm, setRoleForm] = useState({
    requestedRole: 'officer',
    employeeId: '',
    district: currentUser.district || 'Hyderabad',
    departmentId: 'dept-ghmc',
    designation: '',
  });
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
    setProfileMessage({ type: 'success', text: 'Profile updated.' });
  };

  useEffect(() => {
    fetch('/api/role-requests')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.requests) setRoleRequests(data.requests);
      })
      .catch(() => {});
  }, []);

  const handleSubmitRoleRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingRole(true);
    setRoleMessage(null);
    const selectedDept = departments.find((d) => d.id === roleForm.departmentId);
    try {
      const res = await fetch('/api/role-requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          requestedRole: roleForm.requestedRole,
          employeeId: roleForm.employeeId,
          district: roleForm.district,
          departmentId: roleForm.requestedRole === 'officer' ? roleForm.departmentId : undefined,
          departmentName: roleForm.requestedRole === 'officer' ? selectedDept?.name : undefined,
          designation: roleForm.designation,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setRoleMessage({ type: 'error', text: data.error || 'Could not submit request.' });
      } else {
        if (data.request) setRoleRequests((prev) => [data.request, ...prev]);
        setShowRoleForm(false);
        setRoleMessage({
          type: 'success',
          text: 'Verification request submitted for State / Platform Admin review.',
        });
      }
    } catch {
      setRoleMessage({ type: 'error', text: 'Network error submitting request.' });
    } finally {
      setSubmittingRole(false);
    }
  };

  const latestRoleRequest = roleRequests[0];

  const myComplaints = complaints.filter((c) => c.citizenId === currentUser.id);

  const activeCases = myComplaints.filter((c) => c.status !== 'resolved' && c.status !== 'closed');
  const resolvedCases = myComplaints.filter((c) => c.status === 'resolved' || c.status === 'closed');

  return (
    <DashboardAuthGuard requiredRole="citizen">
      <div className="min-h-screen bg-slate-50">
        {/* Full-Width Civic Masthead */}
        <div className="bg-white border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="flex items-center gap-4 min-w-0">
              {currentUser.avatar ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={currentUser.avatar}
                  alt={currentUser.name}
                  className="w-12 h-12 rounded-lg object-cover border border-slate-300 flex-shrink-0"
                />
              ) : (
                <div className="w-12 h-12 rounded-lg bg-slate-900 text-white font-bold flex items-center justify-center text-lg flex-shrink-0">
                  {currentUser.name[0]}
                </div>
              )}
              <div className="min-w-0 space-y-1">
                <p className="font-mono text-[11px] uppercase tracking-widest text-slate-500">
                  CITIZEN WORKSPACE • {currentUser.district.toUpperCase()}
                </p>
                <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight truncate">
                  {currentUser.name}
                </h1>
                <p className="text-xs text-slate-500 truncate">
                  {currentUser.phone} &middot; {currentUser.email}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 flex-shrink-0">
              <Link
                href="/complaints/new"
                className="px-4 py-2.5 rounded-lg bg-slate-900 hover:bg-teal-800 text-white font-semibold text-xs transition-colors inline-flex items-center gap-2"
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
                className="px-3.5 py-2.5 rounded-lg bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 font-semibold text-xs transition-colors inline-flex items-center gap-1.5 cursor-pointer"
              >
                <UserCog className="w-4 h-4 text-slate-500" />
                {isEditingProfile ? 'Close Dossier' : 'Edit Profile'}
              </button>
              <Link
                href="/assistant"
                className="px-3.5 py-2.5 rounded-lg bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 font-semibold text-xs transition-colors inline-flex items-center gap-1.5"
              >
                <Sparkles className="w-4 h-4 text-teal-700" />
                AI Assistant
              </Link>
            </div>
          </div>

          {/* Above-the-Fold Orientation Brief */}
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-slate-200 bg-slate-50/60">
            <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 text-xs">
              <div className="py-3 sm:pr-4">
                <dt className="font-mono text-[10px] uppercase tracking-wider text-slate-500">What it is</dt>
                <dd className="text-slate-700 mt-0.5 leading-snug">
                  Official Telangana citizen grievance &amp; SLA tracking workspace.
                </dd>
              </div>
              <div className="py-3 sm:px-4">
                <dt className="font-mono text-[10px] uppercase tracking-wider text-slate-500">Who it&apos;s for</dt>
                <dd className="text-slate-700 mt-0.5 leading-snug">
                  Telangana residents reporting civic issues and tracking resolutions.
                </dd>
              </div>
              <div className="py-3 sm:px-4">
                <dt className="font-mono text-[10px] uppercase tracking-wider text-slate-500">Why it matters</dt>
                <dd className="text-slate-700 mt-0.5 leading-snug">
                  Routes every issue to the accountable department with a live SLA deadline.
                </dd>
              </div>
              <div className="py-3 sm:pl-4">
                <dt className="font-mono text-[10px] uppercase tracking-wider text-teal-800">What to do next</dt>
                <dd className="text-slate-900 font-medium mt-0.5 leading-snug">
                  File a new grievance, inspect active cases, or update your dossier.
                </dd>
              </div>
            </dl>
          </div>

          {/* Unified Horizontal Metric Strip */}
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-slate-200">
            <div className="grid grid-cols-3 divide-x divide-slate-200">
              <div
                className={`py-4 pr-4 sm:pr-6 ${
                  activeCases.length > 0 ? 'border-t-2 border-t-amber-600 -mt-[1px]' : ''
                }`}
              >
                <p className="font-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-amber-800">
                  Active Action
                </p>
                <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 tabular-nums mt-0.5">
                  {activeCases.length}
                </p>
              </div>
              <div className="py-4 px-4 sm:px-6">
                <p className="font-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-slate-500">
                  Total Filed
                </p>
                <p className="text-2xl sm:text-3xl font-bold text-slate-900 tabular-nums mt-0.5">
                  {myComplaints.length}
                </p>
              </div>
              <div className="py-4 pl-4 sm:pl-6">
                <p className="font-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-emerald-700">
                  Resolved
                </p>
                <p className="text-2xl sm:text-3xl font-bold text-emerald-700 tabular-nums mt-0.5">
                  {resolvedCases.length}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Asymmetric 12-Col Split Workspace */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          <div className="bg-white border border-slate-200 rounded-lg grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
            {/* Main Ledger: Submitted Grievances */}
            <div className="lg:col-span-8">
              <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wide">
                    Grievance Ledger
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Live SLA status, assigned department, and resolution tracking
                  </p>
                </div>
                <Link
                  href="/complaints/new"
                  className="text-xs font-semibold text-teal-700 hover:text-teal-900"
                >
                  + New Submission
                </Link>
              </div>

              <div className="divide-y divide-slate-100">
                {myComplaints.length === 0 ? (
                  <div className="py-16 px-6 text-center space-y-3">
                    <p className="text-sm font-medium text-slate-600">
                      No grievances filed under this account yet.
                    </p>
                    <Link
                      href="/complaints/new"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold"
                    >
                      <PlusCircle className="w-4 h-4" />
                      File Your First Grievance
                    </Link>
                  </div>
                ) : (
                  myComplaints.map((c) => {
                    const isResolved = c.status === 'resolved' || c.status === 'closed';
                    const isReopened = c.status === 'reopened';
                    return (
                      <div
                        key={c.id}
                        className="px-5 py-4 hover:bg-slate-50/80 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="space-y-1.5 min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-3 text-xs">
                            <span className="font-mono font-bold text-slate-900">{c.id}</span>
                            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider font-semibold text-slate-700">
                              <span
                                className={`w-1.5 h-1.5 rounded-full ${
                                  isResolved
                                    ? 'bg-emerald-600'
                                    : isReopened || c.isOverdue
                                    ? 'bg-rose-600'
                                    : 'bg-teal-600'
                                }`}
                              />
                              {c.status.replace('_', ' ')}
                            </span>
                            {c.isOverdue && (
                              <span className="font-mono text-[11px] font-bold uppercase text-rose-700">
                                [OVERDUE]
                              </span>
                            )}
                          </div>

                          <h3 className="text-sm font-semibold text-slate-900 line-clamp-2 sm:truncate">
                            {c.title}
                          </h3>

                          <p className="text-xs text-slate-500">
                            {c.category} &middot; {c.departmentName} &middot; {c.locality} &middot; Filed{' '}
                            {new Date(c.submittedAt).toLocaleDateString('en-IN', {
                              day: '2-digit',
                              month: 'short',
                              year: 'numeric',
                              timeZone: 'Asia/Kolkata',
                            })}
                          </p>
                        </div>

                        <Link
                          href={`/complaints/${c.id}`}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-slate-900 hover:text-teal-800 border border-slate-300 bg-white hover:bg-slate-50 px-3 py-2 rounded-lg flex-shrink-0 self-start sm:self-center"
                        >
                          Inspect
                          <ChevronRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Right Rail: Citizen Dossier / Editable Profile */}
            <aside id="citizen-profile" className="lg:col-span-4 bg-slate-50/60 scroll-mt-20">
              <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-2 bg-white lg:bg-transparent">
                <div>
                  <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wide">
                    Citizen Dossier
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">Editable account &amp; location record</p>
                </div>
                {!isEditingProfile && (
                  <button
                    type="button"
                    onClick={() => {
                      setProfileMessage(null);
                      setIsEditingProfile(true);
                    }}
                    className="text-xs font-semibold text-slate-900 hover:text-teal-800 underline underline-offset-4 cursor-pointer"
                  >
                    Edit
                  </button>
                )}
              </div>

              <div className="p-5 space-y-4">
                {profileMessage && (
                  <div
                    className={`px-3 py-2 rounded-lg text-xs font-medium flex items-center gap-2 border ${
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
                  <form onSubmit={handleSaveProfile} className="space-y-3.5">
                    <div className="flex items-center gap-3 pb-3 border-b border-slate-200">
                      {formState.avatar ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={formState.avatar}
                          alt={formState.name || 'Profile'}
                          className="w-12 h-12 rounded-lg object-cover border border-slate-300 flex-shrink-0"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-lg bg-slate-900 text-white font-bold flex items-center justify-center text-base flex-shrink-0">
                          {(formState.name || 'C')[0]}
                        </div>
                      )}
                      <div className="flex flex-wrap items-center gap-2">
                        <label className="cursor-pointer px-2.5 py-1.5 rounded-md bg-white hover:bg-slate-100 border border-slate-300 text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5">
                          <Camera className="w-3.5 h-3.5" />
                          Photo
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
                            className="px-2.5 py-1.5 rounded-md bg-white hover:bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700 inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            Remove
                          </button>
                        )}
                      </div>
                    </div>

                    <label className="block space-y-1">
                      <span className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                        Photo URL (optional)
                      </span>
                      <input
                        type="url"
                        value={formState.avatar}
                        onChange={(e) => setFormState((prev) => ({ ...prev, avatar: e.target.value }))}
                        placeholder="https://..."
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs text-slate-900 focus:outline-none focus:border-slate-900"
                      />
                    </label>

                    <label className="block space-y-1">
                      <span className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                        Full Name
                      </span>
                      <input
                        type="text"
                        required
                        value={formState.name}
                        onChange={(e) => setFormState((prev) => ({ ...prev, name: e.target.value }))}
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-900 focus:outline-none focus:border-slate-900"
                      />
                    </label>

                    <label className="block space-y-1">
                      <span className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                        Email Address
                      </span>
                      <input
                        type="email"
                        required
                        value={formState.email}
                        onChange={(e) => setFormState((prev) => ({ ...prev, email: e.target.value }))}
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-900 focus:outline-none focus:border-slate-900"
                      />
                    </label>

                    <label className="block space-y-1">
                      <span className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                        Mobile Number
                      </span>
                      <input
                        type="tel"
                        required
                        value={formState.phone}
                        onChange={(e) => setFormState((prev) => ({ ...prev, phone: e.target.value }))}
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-900 focus:outline-none focus:border-slate-900"
                      />
                    </label>

                    <label className="block space-y-1">
                      <span className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                        District
                      </span>
                      <select
                        value={formState.district}
                        onChange={(e) => setFormState((prev) => ({ ...prev, district: e.target.value }))}
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-900 focus:outline-none focus:border-slate-900"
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

                    <label className="block space-y-1">
                      <span className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                        Mandal / Locality
                      </span>
                      <input
                        type="text"
                        value={formState.mandal}
                        onChange={(e) => setFormState((prev) => ({ ...prev, mandal: e.target.value }))}
                        placeholder="e.g., Serilingampally"
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-900 focus:outline-none focus:border-slate-900"
                      />
                    </label>

                    <label className="block space-y-1">
                      <span className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                        Profile Label
                      </span>
                      <input
                        type="text"
                        value={formState.badge}
                        onChange={(e) => setFormState((prev) => ({ ...prev, badge: e.target.value }))}
                        placeholder="e.g., Verified Citizen"
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-900 focus:outline-none focus:border-slate-900"
                      />
                    </label>

                    <div className="flex items-center justify-end gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => {
                          setIsEditingProfile(false);
                          setProfileMessage(null);
                        }}
                        className="px-3 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={savingProfile}
                        className="px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-teal-800 disabled:opacity-60 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Save className="w-3.5 h-3.5" />
                        {savingProfile ? 'Saving...' : 'Save'}
                      </button>
                    </div>
                  </form>
                ) : (
                  <dl className="divide-y divide-slate-200 text-xs">
                    <div className="py-2.5 flex items-baseline justify-between gap-3">
                      <dt className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                        Name
                      </dt>
                      <dd className="font-semibold text-slate-900 text-right truncate">{currentUser.name}</dd>
                    </div>
                    <div className="py-2.5 flex items-baseline justify-between gap-3">
                      <dt className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                        Email
                      </dt>
                      <dd className="font-medium text-slate-800 text-right truncate">{currentUser.email}</dd>
                    </div>
                    <div className="py-2.5 flex items-baseline justify-between gap-3">
                      <dt className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                        Mobile
                      </dt>
                      <dd className="font-mono text-slate-800 text-right">{currentUser.phone}</dd>
                    </div>
                    <div className="py-2.5 flex items-baseline justify-between gap-3">
                      <dt className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                        District
                      </dt>
                      <dd className="font-medium text-slate-800 text-right">{currentUser.district}</dd>
                    </div>
                    <div className="py-2.5 flex items-baseline justify-between gap-3">
                      <dt className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                        Mandal
                      </dt>
                      <dd className="font-medium text-slate-800 text-right">
                        {currentUser.mandal || 'Not specified'}
                      </dd>
                    </div>
                    <div className="py-2.5 flex items-baseline justify-between gap-3">
                      <dt className="font-mono text-[10px] uppercase tracking-wider text-slate-500">
                        Status
                      </dt>
                      <dd className="font-medium text-teal-800 text-right">
                        {currentUser.badge || 'Verified Citizen'}
                      </dd>
                    </div>
                  </dl>
                )}

                {/* Official Role Verification Request (State-Wide Onboarding) */}
                <div className="pt-4 border-t border-slate-200 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-slate-700" />
                      <span className="text-xs font-bold text-slate-900">Official Role Access</span>
                    </div>
                    {(!latestRoleRequest || latestRoleRequest.status !== 'pending') && (
                      <button
                        type="button"
                        onClick={() => {
                          setRoleMessage(null);
                          setShowRoleForm((prev) => !prev);
                        }}
                        className="text-xs font-semibold text-teal-800 hover:text-teal-950 underline underline-offset-4 cursor-pointer"
                      >
                        {showRoleForm ? 'Close' : 'Request Access'}
                      </button>
                    )}
                  </div>

                  {roleMessage && (
                    <div
                      className={`px-3 py-2 rounded-lg text-xs font-medium border ${
                        roleMessage.type === 'success'
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          : 'bg-rose-50 text-rose-800 border-rose-200'
                      }`}
                    >
                      {roleMessage.text}
                    </div>
                  )}

                  {latestRoleRequest && !showRoleForm && (
                    <div className="p-3 rounded-lg bg-white border border-slate-200 text-xs space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono font-bold uppercase text-slate-800">
                          {latestRoleRequest.requestedRole.replace('_', ' ')}
                        </span>
                        <span
                          className={`font-mono text-[10px] font-bold uppercase ${
                            latestRoleRequest.status === 'approved'
                              ? 'text-emerald-700'
                              : latestRoleRequest.status === 'rejected'
                              ? 'text-rose-700'
                              : 'text-amber-700'
                          }`}
                        >
                          {latestRoleRequest.status}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-600">
                        ID: {latestRoleRequest.employeeId} &middot; {latestRoleRequest.district}
                      </p>
                      {latestRoleRequest.reviewNote && (
                        <p className="text-[11px] text-slate-500">{latestRoleRequest.reviewNote}</p>
                      )}
                    </div>
                  )}

                  {showRoleForm && (
                    <form onSubmit={handleSubmitRoleRequest} className="space-y-2.5 text-xs">
                      <select
                        value={roleForm.requestedRole}
                        onChange={(e) => setRoleForm((p) => ({ ...p, requestedRole: e.target.value }))}
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-900"
                      >
                        <option value="officer">Field Officer / Supervisor</option>
                        <option value="collector">District Collector</option>
                        <option value="state_admin">State Administrator</option>
                      </select>

                      <input
                        type="text"
                        required
                        value={roleForm.employeeId}
                        onChange={(e) => setRoleForm((p) => ({ ...p, employeeId: e.target.value }))}
                        placeholder="Govt Employee ID (e.g. TG-GHMC-4021)"
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-900"
                      />

                      <select
                        value={roleForm.district}
                        onChange={(e) => setRoleForm((p) => ({ ...p, district: e.target.value }))}
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-900"
                      >
                        {districts.map((d) => (
                          <option key={d.id} value={d.name}>
                            {d.name}
                          </option>
                        ))}
                      </select>

                      {roleForm.requestedRole === 'officer' && (
                        <select
                          value={roleForm.departmentId}
                          onChange={(e) => setRoleForm((p) => ({ ...p, departmentId: e.target.value }))}
                          className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-900"
                        >
                          {departments.map((d) => (
                            <option key={d.id} value={d.id}>
                              {d.name}
                            </option>
                          ))}
                        </select>
                      )}

                      <input
                        type="text"
                        required
                        value={roleForm.designation}
                        onChange={(e) => setRoleForm((p) => ({ ...p, designation: e.target.value }))}
                        placeholder="Official Designation"
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-900"
                      />

                      <button
                        type="submit"
                        disabled={submittingRole}
                        className="w-full py-2 rounded-lg bg-slate-900 hover:bg-teal-800 disabled:opacity-60 text-white font-semibold cursor-pointer"
                      >
                        {submittingRole ? 'Submitting...' : 'Submit for Admin Verification'}
                      </button>
                    </form>
                  )}
                </div>
              </div>
            </aside>
          </div>
        </div>
      </div>
    </DashboardAuthGuard>
  );
}
