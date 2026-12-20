'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { SignIn } from '@clerk/nextjs';
import { useApp } from '@/context/AppContext';
import {
  ActorPortalConfig,
  detectIdentifierType,
  getDashboardPathForRole,
} from '@/lib/auth';
import {
  Mail,
  Phone,
  Lock,
  KeyRound,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  UserPlus,
} from 'lucide-react';

interface LoginFormCardProps {
  portal?: ActorPortalConfig;
  redirectTo?: string;
}

export const LoginFormCard: React.FC<LoginFormCardProps> = ({ portal, redirectTo }) => {
  const router = useRouter();
  const { loginUser } = useApp();
  const isClerkEnabled = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);

  const canRegister = !portal || portal.role === 'citizen';

  const [identifier, setIdentifier] = useState('');
  const [authMode, setAuthMode] = useState<'password' | 'otp' | 'register'>('otp');
  const [passcode, setPasscode] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [citizenName, setCitizenName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [infoBanner, setInfoBanner] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const detectedType = detectIdentifierType(identifier);

  const handleSendOtp = async () => {
    setError(null);
    setInfoBanner(null);

    if (detectedType === 'invalid') {
      setError('Please enter a valid email address or 10-digit mobile number first.');
      return;
    }

    setIsSendingOtp(true);
    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'send_otp',
          identifier,
          requiredRole: portal?.role,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to send verification OTP.');
        return;
      }
      setOtpSent(true);
      setInfoBanner(data.message || `A 6-digit verification OTP has been sent to ${identifier.trim()}.`);
    } catch {
      setError('Unable to reach the authentication server. Please try again.');
    } finally {
      setIsSendingOtp(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfoBanner(null);

    if (detectedType === 'invalid') {
      setError('Please enter a valid email address or 10-digit mobile number.');
      return;
    }

    if (authMode === 'register') {
      if (!citizenName.trim()) {
        setError('Please enter your full name.');
        return;
      }
      if (passcode.trim().length < 8) {
        setError('Password must be at least 8 characters long.');
        return;
      }
    } else if (authMode === 'password' && !passcode.trim()) {
      setError('Please enter your password.');
      return;
    } else if (authMode === 'otp' && !/^\d{6}$/.test(otp.trim())) {
      setError('Please enter the 6-digit verification OTP sent to your email or phone.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: authMode === 'register' ? 'register' : 'login',
          identifier,
          passcode,
          otp,
          authMode: authMode === 'register' ? 'password' : authMode,
          requiredRole: portal?.role,
          citizenName,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Authentication failed. Please check your credentials.');
        return;
      }

      loginUser(data.user, data.session);
      const targetPath = redirectTo || data.redirectTo || getDashboardPathForRole(data.user.role);
      router.push(targetPath);
    } catch {
      setError('Unable to reach the authentication server. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const accentBtnClass = portal?.buttonClass || 'bg-slate-900 hover:bg-slate-800 text-white';

  if (isClerkEnabled) {
    return (
      <div className="flex flex-col items-center space-y-4 w-full">
        <SignIn
          routing="hash"
          signUpUrl="/sign-up"
          fallbackRedirectUrl={redirectTo || portal?.dashboardPath || '/dashboard'}
          fallback={
            <div className="w-full max-w-[400px] h-[420px] rounded-2xl border border-slate-200 bg-white p-6 space-y-4 animate-pulse">
              <div className="h-5 w-40 bg-slate-200 rounded" />
              <div className="h-3 w-56 bg-slate-100 rounded" />
              <div className="h-10 w-full bg-slate-100 rounded-lg mt-4" />
              <div className="h-10 w-full bg-slate-100 rounded-lg" />
              <div className="h-10 w-full bg-slate-200 rounded-lg mt-2" />
            </div>
          }
          appearance={{
            elements: {
              rootBox: 'w-full flex justify-center',
              card: 'shadow-none border border-slate-200 rounded-2xl bg-white',
              formButtonPrimary: 'bg-slate-900 hover:bg-teal-800 text-white shadow-none',
            },
          }}
        />
      </div>
    );
  }

  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-5 sm:p-8 space-y-6">
      <div className="space-y-1.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            {portal ? portal.title : 'Sign In — Government of Telangana'}
          </h2>
          {portal && (
            <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${portal.badgeClass}`}>
              {portal.shortTitle}
            </span>
          )}
        </div>
        <p className="text-xs sm:text-sm text-slate-600">
          {portal
            ? portal.subtitle
            : 'Authenticate using your registered Email Address or Mobile Phone Number.'}
        </p>
      </div>

      {/* Auth Mode Toggle */}
      <div className={`grid ${canRegister ? 'grid-cols-3' : 'grid-cols-2'} gap-1.5 p-1 rounded-xl bg-slate-100 border border-slate-200`}>
        <button
          type="button"
          onClick={() => {
            setAuthMode('otp');
            setError(null);
          }}
          className={`py-2 px-2.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer min-h-[40px] ${
            authMode === 'otp'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <KeyRound className="w-3.5 h-3.5" />
          <span>Official OTP</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setAuthMode('password');
            setError(null);
          }}
          className={`py-2 px-2.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer min-h-[40px] ${
            authMode === 'password'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Lock className="w-3.5 h-3.5" />
          <span>Password</span>
        </button>

        {canRegister && (
          <button
            type="button"
            onClick={() => {
              setAuthMode('register');
              setError(null);
            }}
            className={`py-2 px-2.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer min-h-[40px] ${
              authMode === 'register'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>Register</span>
          </button>
        )}
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium flex items-start gap-2">
          <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {infoBanner && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-medium flex items-start gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
          <span>{infoBanner}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {authMode === 'register' && (
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 block">Full Name *</label>
            <input
              type="text"
              value={citizenName}
              onChange={(e) => setCitizenName(e.target.value)}
              placeholder="Enter your full name"
              className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-slate-300"
              required
            />
          </div>
        )}

        {/* Email or Phone Identifier */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-slate-700 flex items-center justify-between">
            <span>Email Address or Mobile Number *</span>
            {identifier.trim() && (
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                {detectedType === 'email'
                  ? 'Email'
                  : detectedType === 'phone'
                  ? 'Mobile'
                  : 'Enter email or 10-digit phone'}
              </span>
            )}
          </label>
          <div className="relative">
            {detectedType === 'phone' ? (
              <Phone className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            ) : (
              <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            )}
            <input
              type="text"
              inputMode="email"
              autoComplete="username"
              value={identifier}
              onChange={(e) => {
                setIdentifier(e.target.value);
                setOtpSent(false);
              }}
              placeholder={
                portal && portal.role !== 'citizen'
                  ? 'Official email or mobile number'
                  : 'name@example.com or +91 98480 00000'
              }
              className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-slate-300"
              required
            />
          </div>
        </div>

        {/* Password or OTP Input */}
        {authMode === 'otp' ? (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-700">6-Digit Verification OTP *</label>
              {otpSent && (
                <button
                  type="button"
                  disabled={isSendingOtp}
                  onClick={handleSendOtp}
                  className="text-xs font-bold text-slate-700 hover:text-slate-900 underline cursor-pointer disabled:opacity-50"
                >
                  Resend OTP
                </button>
              )}
            </div>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="Enter 6-digit OTP"
                className="flex-1 px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm font-mono tracking-widest text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-slate-300"
                required
              />
              <button
                type="button"
                disabled={isSendingOtp}
                onClick={handleSendOtp}
                className="px-4 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 font-bold text-xs border border-slate-200 cursor-pointer whitespace-nowrap disabled:opacity-50"
              >
                {isSendingOtp ? 'Sending...' : otpSent ? 'OTP Sent' : 'Send Official OTP'}
              </button>
            </div>
            <p className="text-[11px] text-slate-500">
              OTPs are single-use, cryptographically generated, and expire after 5 minutes.
            </p>
          </div>
        ) : (
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 block">
              {authMode === 'register' ? 'Create Password (min 8 chars) *' : 'Password *'}
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                autoComplete={authMode === 'register' ? 'new-password' : 'current-password'}
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                placeholder={authMode === 'register' ? 'Minimum 8 characters' : 'Enter your password'}
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-slate-300"
                required
              />
            </div>
          </div>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className={`w-full py-3.5 px-5 rounded-xl font-bold text-sm shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer min-h-[46px] disabled:opacity-60 ${accentBtnClass}`}
        >
          <span>
            {isSubmitting
              ? 'Verifying...'
              : authMode === 'register'
              ? 'Create Account & Sign In'
              : portal
              ? `Sign In to ${portal.shortTitle} Dashboard`
              : 'Sign In'}
          </span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
};
