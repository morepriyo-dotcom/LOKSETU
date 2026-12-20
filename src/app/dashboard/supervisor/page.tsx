'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function SupervisorRedirectPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/dashboard/officer?tab=supervision');
  }, [router]);

  return (
    <div className="min-h-[60vh] bg-slate-50 flex items-center justify-center p-4">
      <div className="text-center space-y-2">
        <div className="w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-xs text-slate-500 font-medium">
          Redirecting to Unified Officer &amp; Supervision Workbench...
        </p>
      </div>
    </div>
  );
}
