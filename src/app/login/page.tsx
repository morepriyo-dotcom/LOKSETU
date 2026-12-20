'use client';

import React from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { TelanganaEmblem } from '@/components/TelanganaEmblem';
import { LoginFormCard } from '@/components/LoginFormCard';
import { ACTOR_PORTALS, ActorSlug } from '@/lib/auth';
import { useApp } from '@/context/AppContext';
import { getDashboardPathForRole, getActorPortalByRole } from '@/lib/auth';
import {
  User,
  Wrench,
  Landmark,
  Compass,
  Settings,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  LogOut,
} from 'lucide-react';

const ACTOR_ICONS: Record<ActorSlug, React.ReactNode> = {
  citizen: <User className="w-5 h-5" />,
  officer: <Wrench className="w-5 h-5" />,
  collector: <Landmark className="w-5 h-5" />,
  state: <Compass className="w-5 h-5" />,
  platform: <Settings className="w-5 h-5" />,
};

export default function LoginHubPage() {
  const searchParams = useSearchParams();
  const redirect = searchParams.get('redirect') || undefined;
  const { isAuthenticated, currentUser, logout } = useApp();
  const activePortal = getActorPortalByRole(currentUser.role);

  return (
    <div className="min-h-screen bg-slate-50 py-8 sm:py-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Top Brand Banner */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 sm:p-6 rounded-3xl border border-slate-200 shadow-xs">
          <div className="space-y-2">
            <TelanganaEmblem size="lg" showLabel={true} />
            <p className="text-xs text-slate-500 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-teal-600 flex-shrink-0" />
              Role-Separated Authentication • Email &amp; Phone Number Sign-In
            </p>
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
                onClick={logout}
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

          {/* Right: Separate Login Pages for Each Actor */}
          <div className="lg:col-span-6 space-y-4">
            <div className="bg-white rounded-3xl border border-slate-200 shadow-xs p-5 sm:p-7 space-y-4">
              <div className="space-y-1">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 text-[11px] font-bold">
                  Dedicated Actor Portals
                </span>
                <h2 className="text-lg sm:text-xl font-black text-slate-900 tracking-tight">
                  Separate Login Pages by Stakeholder Role
                </h2>
                <p className="text-xs text-slate-600">
                  Select your specific civic or administrative role to open its dedicated sign-in portal and responsible dashboard.
                </p>
              </div>

              <div className="space-y-3">
                {ACTOR_PORTALS.map((portal) => (
                  <Link
                    key={portal.slug}
                    href={portal.loginPath}
                    className="block p-4 rounded-2xl border border-slate-200 bg-slate-50/50 hover:bg-white hover:border-teal-300 hover:shadow-xs transition-all group"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3 min-w-0">
                        <div
                          className={`w-10 h-10 rounded-xl ${portal.accentBg} ${portal.accentText} border ${portal.accentBorder} flex items-center justify-center flex-shrink-0`}
                        >
                          {ACTOR_ICONS[portal.slug]}
                        </div>
                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-sm font-bold text-slate-900 group-hover:text-teal-700 transition-colors">
                              {portal.title}
                            </h3>
                            <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${portal.badgeClass}`}>
                              {portal.shortTitle}
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 leading-snug">{portal.subtitle}</p>
                          <div className="flex flex-wrap gap-x-3 gap-y-1 pt-1">
                            {portal.highlights.map((h) => (
                              <span key={h} className="text-[10px] text-slate-600 font-medium flex items-center gap-1">
                                <CheckCircle2 className={`w-3 h-3 ${portal.accentText}`} />
                                {h}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>

                      <span className="p-2 rounded-xl bg-white border border-slate-200 text-slate-500 group-hover:text-teal-700 group-hover:border-teal-300 transition-colors flex-shrink-0 self-center">
                        <ArrowRight className="w-4 h-4" />
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
