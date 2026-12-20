'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import { getDashboardPathForRole } from '@/lib/auth';

export default function DashboardIndexPage() {
  const router = useRouter();
  const { currentUser } = useApp();

  useEffect(() => {
    router.replace(getDashboardPathForRole(currentUser.role));
  }, [currentUser.role, router]);

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="text-center space-y-2">
        <div className="w-8 h-8 border-2 border-slate-900 border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-xs text-slate-500 font-medium">Opening dashboard...</p>
      </div>
    </div>
  );
}
