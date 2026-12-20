import React from 'react';
import { SignIn } from '@clerk/nextjs';
import { TelanganaEmblem } from '@/components/TelanganaEmblem';

export const dynamic = 'force-dynamic';

export default function SignInPage() {
  const isClerkConfigured = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);

  return (
    <div className="min-h-[80vh] bg-slate-50 flex items-center justify-center p-4 py-12">
      <div className="w-full max-w-md flex flex-col items-center space-y-6">
        <TelanganaEmblem size="lg" showLabel={true} />

        {isClerkConfigured ? (
          <SignIn
            routing="path"
            path="/sign-in"
            signUpUrl="/sign-up"
            fallbackRedirectUrl="/dashboard"
          />
        ) : (
          <div className="w-full bg-white rounded-2xl border border-slate-200 p-6 space-y-3 text-center shadow-xs">
            <h1 className="text-lg font-bold text-slate-900">Clerk Authentication Setup</h1>
            <p className="text-xs text-slate-600 leading-relaxed">
              Add <code className="font-mono bg-slate-100 px-1.5 py-0.5 rounded">NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY</code> and{' '}
              <code className="font-mono bg-slate-100 px-1.5 py-0.5 rounded">CLERK_SECRET_KEY</code> to your{' '}
              <code className="font-mono bg-slate-100 px-1.5 py-0.5 rounded">.env</code> file (or hosting environment variables) and restart the server to enable Clerk Sign-In.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
