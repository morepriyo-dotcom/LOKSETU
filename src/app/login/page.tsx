'use client';

import React from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { TelanganaEmblem } from '@/components/TelanganaEmblem';
import { LoginFormCard } from '@/components/LoginFormCard';
import { useClerkSignOut } from '@/components/ClerkAuthProvider';
import { useApp } from '@/context/AppContext';
import { getDashboardPathForRole, getActorPortalByRole } from '@/lib/auth';
import {
  ArrowRight,
  ShieldCheck,
  LogOut,
  FilePlus2,
  Search,
  Building2,
  Sparkles,
  Lock,
} from 'lucide-react';

export default function LoginHubPage() {
  const searchParams = useSearchParams();
  const redirect = searchParams.get('redirect') || undefined;
  const { isAuthenticated, currentUser, logout } = useApp();
  const clerkSignOut = useClerkSignOut();
  const activePortal = getActorPortalByRole(currentUser.role);

  const handleSignOut = async () => {
    if (clerkSignOut) {
      await clerkSignOut();
    }
    logout();
  };

  return (
    <div className="min-h-screen bg-slate-50 py-8 sm:py-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Top Brand Banner */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 sm:p-6 rounded-2xl border border-slate-200">
          <div className="flex items-center gap-3.5">
            <TelanganaEmblem size="lg" showLabel={false} />
            <div className="space-y-0.5">
              <h1 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight">
                LOKSETU Authentication Portal
              </h1>
              <p className="text-xs text-slate-500 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-teal-600 flex-shrink-0" />
                Official Authentication &bull; Verified Account Sign-In
              </p>
            </div>
          </div>

          {isAuthenticated && (
            <div className="flex flex-wrap items-center gap-2 bg-teal-50/70 border border-teal-200 px-3.5 py-2.5 rounded-2xl">
              <div className="text-xs">
                <p className="font-bold text-slate-900">{currentUser.name}</p>
                <p className="text-[11px] text-teal-700 font-semibold">{activePortal.shortTitle} Session Active</p>
              </div>
              <Link
                href={getDashboardPathForRole(currentUser.role)}
                className="px-3 py-1.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold transition-colors"
              >
                Open Dashboard
              </Link>
              <button
                type="button"
                onClick={handleSignOut}
                className="p-1.5 rounded-xl text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                title="Sign Out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {/* Main 2-Column Layout: Email/Phone Login + Separate Actor Login Pages */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Left: Email or Phone Login Form */}
          <div className="lg:col-span-6">
            <LoginFormCard redirectTo={redirect} />
          </div>

          {/* Right: Citizen Services & Platform Guide */}
          <div className="lg:col-span-6 space-y-4">
            <div className="bg-white rounded-3xl border border-slate-200 shadow-xs p-5 sm:p-7 space-y-5">
              <div className="space-y-1.5">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-teal-50 text-teal-700 border border-teal-200 text-[11px] font-bold">
                  Telangana Citizen Portal
                </span>
                <h2 className="text-lg sm:text-xl font-black text-slate-900 tracking-tight">
                  Public Grievance &amp; Services Access
                </h2>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Sign in with your verified account to manage grievances, update your citizen profile, and track department SLA progress.
                </p>
              </div>

              <div className="space-y-3">
                <Link
                  href="/complaints/new"
                  className="block p-4 rounded-2xl border border-slate-200 bg-slate-50/50 hover:bg-white hover:border-teal-300 hover:shadow-xs transition-all group"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-700 border border-teal-200 flex items-center justify-center flex-shrink-0">
                        <FilePlus2 className="w-5 h-5" />
                      </div>
                      <div className="min-w-0 space-y-0.5">
                        <h3 className="text-sm font-bold text-slate-900 group-hover:text-teal-700 transition-colors">
                          File a New Grievance
                        </h3>
                        <p className="text-xs text-slate-500">
                          Submit civic complaints for water, roads, power, sanitation, or municipal services.
                        </p>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-teal-700 flex-shrink-0" />
                  </div>
                </Link>

                <Link
                  href="/complaints/track"
                  className="block p-4 rounded-2xl border border-slate-200 bg-slate-50/50 hover:bg-white hover:border-teal-300 hover:shadow-xs transition-all group"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 border border-slate-200 flex items-center justify-center flex-shrink-0">
                        <Search className="w-5 h-5" />
                      </div>
                      <div className="min-w-0 space-y-0.5">
                        <h3 className="text-sm font-bold text-slate-900 group-hover:text-teal-700 transition-colors">
                          Track Grievance Status
                        </h3>
                        <p className="text-xs text-slate-500">
                          Look up live ticket progress, assigned department, and SLA timelines by Grievance ID.
                        </p>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-teal-700 flex-shrink-0" />
                  </div>
                </Link>

                <Link
                  href="/services"
                  className="block p-4 rounded-2xl border border-slate-200 bg-slate-50/50 hover:bg-white hover:border-teal-300 hover:shadow-xs transition-all group"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 border border-slate-200 flex items-center justify-center flex-shrink-0">
                        <Building2 className="w-5 h-5" />
                      </div>
                      <div className="min-w-0 space-y-0.5">
                        <h3 className="text-sm font-bold text-slate-900 group-hover:text-teal-700 transition-colors">
                          Telangana Public Services
                        </h3>
                        <p className="text-xs text-slate-500">
                          Explore official state departments, service workflows, and citizen applications.
                        </p>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-teal-700 flex-shrink-0" />
                  </div>
                </Link>

                <Link
                  href="/assistant"
                  className="block p-4 rounded-2xl border border-slate-200 bg-slate-50/50 hover:bg-white hover:border-teal-300 hover:shadow-xs transition-all group"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-700 border border-indigo-200 flex items-center justify-center flex-shrink-0">
                        <Sparkles className="w-5 h-5" />
                      </div>
                      <div className="min-w-0 space-y-0.5">
                        <h3 className="text-sm font-bold text-slate-900 group-hover:text-teal-700 transition-colors">
                          AI Civic Assistant
                        </h3>
                        <p className="text-xs text-slate-500">
                          Get instant guidance in English or Telugu for filing and routing complaints.
                        </p>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-teal-700 flex-shrink-0" />
                  </div>
                </Link>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex items-start gap-2.5">
                <Lock className="w-4 h-4 text-teal-700 flex-shrink-0 mt-0.5" />
                <p className="text-[11px] text-slate-600 leading-relaxed">
                  Authentication is secured with verified sessions. Once signed in, you can edit your profile details anytime from your dashboard.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
