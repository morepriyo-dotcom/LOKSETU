'use client';

import React from 'react';
import Link from 'next/link';
import { useParams, useSearchParams } from 'next/navigation';
import { TelanganaEmblem } from '@/components/TelanganaEmblem';
import { LoginFormCard } from '@/components/LoginFormCard';
import { ACTOR_PORTALS, ActorSlug, getActorPortalBySlug } from '@/lib/auth';
import {
  ArrowLeft,
  CheckCircle2,
  ShieldCheck,
  User,
  Wrench,
  Landmark,
  Compass,
  Settings,
} from 'lucide-react';

const ACTOR_ICONS: Record<ActorSlug, React.ReactNode> = {
  citizen: <User className="w-6 h-6" />,
  officer: <Wrench className="w-6 h-6" />,
  collector: <Landmark className="w-6 h-6" />,
  state: <Compass className="w-6 h-6" />,
  platform: <Settings className="w-6 h-6" />,
};

export default function ActorLoginPage() {
  const params = useParams<{ actor: string }>();
  const searchParams = useSearchParams();
  const redirect = searchParams.get('redirect') || undefined;

  const portal = getActorPortalBySlug(params?.actor || '');

  if (!portal) {
    return (
      <div className="min-h-[70vh] bg-slate-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-3xl border border-slate-200 p-8 text-center space-y-4">
          <h1 className="text-xl font-black text-slate-900">Portal Not Found</h1>
          <p className="text-xs text-slate-600">
            The requested actor login portal does not exist. Choose a valid role from the login hub.
          </p>
          <Link
            href="/login"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-teal-600 text-white text-xs font-bold"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to All Actor Logins
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-8 sm:py-12">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Back Link */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-teal-700 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            All Actor Login Portals
          </Link>

          <span className="text-[11px] font-semibold text-slate-500 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-teal-600" />
            Destination: <span className="font-mono text-slate-800">{portal.dashboardPath}</span>
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Info Panel */}
          <div className="lg:col-span-5 bg-white rounded-3xl border border-slate-200 p-6 sm:p-7 space-y-6 shadow-xs">
            <TelanganaEmblem size="md" showLabel={true} />

            <div className={`p-4 rounded-2xl ${portal.accentBg} border ${portal.accentBorder} space-y-3`}>
              <div className="flex items-center gap-3">
                <div className={`w-11 h-11 rounded-xl bg-white border ${portal.accentBorder} ${portal.accentText} flex items-center justify-center flex-shrink-0`}>
                  {ACTOR_ICONS[portal.slug]}
                </div>
                <div>
                  <span className={`text-[10px] font-bold uppercase tracking-wider ${portal.accentText}`}>
                    Dedicated Actor Auth
                  </span>
                  <h1 className="text-lg font-black text-slate-900 leading-tight">
                    {portal.title}
                  </h1>
                </div>
              </div>
              <p className="text-xs text-slate-700 leading-relaxed">{portal.subtitle}</p>
            </div>

            <div className="space-y-2.5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Responsible Dashboard Capabilities
              </p>
              <ul className="space-y-2">
                {portal.highlights.map((item) => (
                  <li key={item} className="flex items-center gap-2 text-xs text-slate-700 font-medium">
                    <CheckCircle2 className={`w-4 h-4 ${portal.accentText} flex-shrink-0`} />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Switch to other actor login pages */}
            <div className="pt-4 border-t border-slate-100 space-y-2">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Switch Actor Login Page
              </p>
              <div className="flex flex-wrap gap-1.5">
                {ACTOR_PORTALS.map((other) => {
                  const isCurrent = other.slug === portal.slug;
                  return (
                    <Link
                      key={other.slug}
                      href={other.loginPath}
                      className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border transition-colors ${
                        isCurrent
                          ? `${other.badgeClass} font-bold`
                          : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {other.shortTitle}
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Auth Card */}
          <div className="lg:col-span-7">
            <LoginFormCard portal={portal} redirectTo={redirect || portal.dashboardPath} />
          </div>
        </div>
      </div>
    </div>
  );
}
