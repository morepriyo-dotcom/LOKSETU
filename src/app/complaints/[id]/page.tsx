import React, { Suspense } from 'react';
import { initialComplaints } from '@/data/mockData';
import { ComplaintDetailClient } from './ComplaintDetailClient';

export function generateStaticParams() {
  return initialComplaints.map((c) => ({
    id: c.id,
  }));
}

export default async function ComplaintDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-8">
          <div className="text-center space-y-2">
            <div className="w-8 h-8 border-2 border-teal-600 border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-xs text-slate-500 font-medium">Loading Grievance #{id}...</p>
          </div>
        </div>
      }
    >
      <ComplaintDetailClient complaintId={id} />
    </Suspense>
  );
}
