'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';

export default function DashboardIndexPage() {
  const router = useRouter();
  const { currentUser } = useApp();

  useEffect(() => {
    switch (currentUser.role) {
      case 'citizen':
        router.replace('/dashboard/citizen');
        break;
      case 'officer':
        router.replace('/dashboard/officer');
        break;
      case 'supervisor':
        router.replace('/dashboard/supervisor');
        break;
      case 'collector':
        router.replace('/dashboard/collector');
        break;
      case 'state_admin':
        router.replace('/dashboard/state');
        break;
      case 'platform_admin':
        router.replace('/dashboard/platform');
        break;
      default:
        router.replace('/dashboard/citizen');
        break;
    }
  }, [currentUser, router]);

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="text-center space-y-2">
        <div className="w-8 h-8 border-2 border-teal-600 border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-xs text-slate-500 font-medium">Redirecting to your role dashboard...</p>
      </div>
    </div>
  );
}
