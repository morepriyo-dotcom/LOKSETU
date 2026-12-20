'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import { UserRole } from '@/types';
import { getActorPortalByRole } from '@/lib/auth';
import { Lock, ArrowRight, ShieldAlert } from 'lucide-react';

interface DashboardAuthGuardProps {
  requiredRole: UserRole;
  children: React.ReactNode;
}

export const DashboardAuthGuard: React.FC<DashboardAuthGuardProps> = ({
  requiredRole,
  children,
}) => {
  const router = useRouter();
  const { isAuthenticated, authLoaded, currentUser } = useApp();

  const requiredPortal = getActorPortalByRole(requiredRole);
  const currentPortal = getActorPortalByRole(currentUser.role);

  useEffect(() => {
    if (authLoaded && !isAuthenticated) {
      router.replace(`${requiredPortal.loginPath}?redirect=${encodeURIComponent(requiredPortal.dashboardPath)}`);
    }
  }, [authLoaded, isAuthenticated, requiredPortal, router]);

  if (!authLoaded) {
    return (
      <div className="min-h-[60vh] bg-slate-50 flex items-center justify-center p-4">
        <div className="text-center space-y-2.5">
          <div className="w-8 h-8 border-2 border-teal-600 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs text-slate-500 font-medium">Verifying authenticated session...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-[70vh] bg-slate-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 text-center space-y-4 shadow-xs">
          <div className={`w-12 h-12 rounded-2xl ${requiredPortal.accentBg} ${requiredPortal.accentText} border ${requiredPortal.accentBorder} flex items-center justify-center mx-auto`}>
            <Lock className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <h2 className="text-lg font-black text-slate-900">Authentication Required</h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              Sign in via the <strong>{requiredPortal.title}</strong> page using your email or phone number to access this workspace.
            </p>
          </div>
          <Link
            href={requiredPortal.loginPath}
            className={`w-full py-3 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-colors ${requiredPortal.buttonClass}`}
          >
            <span>Open {requiredPortal.shortTitle} Login</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    );
  }

  if (currentUser.role !== requiredRole) {
    return (
      <div className="min-h-[70vh] bg-slate-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 text-center space-y-5 shadow-xs">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-700 border border-amber-200 flex items-center justify-center mx-auto">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div className="space-y-1.5">
            <h2 className="text-lg font-black text-slate-900">Role Separation Enforced</h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              You are currently signed in as <strong>{currentUser.name}</strong> ({currentPortal.shortTitle}). This dashboard is restricted to <strong>{requiredPortal.shortTitle}</strong> accounts.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2.5">
            <Link
              href={currentPortal.dashboardPath}
              className="flex-1 py-2.5 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs text-center transition-colors"
            >
              My Dashboard
            </Link>
            <Link
              href={requiredPortal.loginPath}
              className={`flex-1 py-2.5 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-colors ${requiredPortal.buttonClass}`}
            >
              <span>Login as {requiredPortal.shortTitle}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};
