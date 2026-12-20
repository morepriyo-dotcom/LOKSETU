'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import {
  ACTOR_PORTALS,
  ActorPortalConfig,
  detectIdentifierType,
  findUserByIdentifier,
  getActorPortalByRole,
  getDashboardPathForRole,
  verifyDemoPasscode,
} from '@/lib/auth';
import { UserProfile } from '@/types';
import {
  Mail,
  Phone,
  Lock,
  KeyRound,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  UserCheck,
} from 'lucide-react';

interface LoginFormCardProps {
  portal?: ActorPortalConfig;
  redirectTo?: string;
}

export const LoginFormCard: React.FC<LoginFormCardProps> = ({ portal, redirectTo }) => {
  const router = useRouter();
  const { allUsers, loginUser } = useApp();

  const [identifier, setIdentifier] = useState('');
  const [authMode, setAuthMode] = useState<'password' | 'otp'>('password');
  const [passcode, setPasscode] = useState('');
  const [otp, setOtp] = useState('');
  const [sentOtp, setSentOtp] = useState<string | null>(null);
  const [citizenName, setCitizenName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [infoBanner, setInfoBanner] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const detectedType = detectIdentifierType(identifier);
  const actorAccounts = portal
    ? allUsers.filter((u) => u.role === portal.role)
    : allUsers;

  const isNewCitizenCandidate =
    (!portal || portal.role === 'citizen') &&
    detectedType !== 'invalid' &&
    !findUserByIdentifier(allUsers, identifier);

  const handleSendOtp = async () => {
    setError(null);
    setInfoBanner(null);

    if (detectedType === 'invalid') {
      setError('Please enter a valid email address or 10-digit phone number first.');
      return;
    }

    if (portal && portal.role !== 'citizen') {
      const matched = findUserByIdentifier(allUsers, identifier, portal.role);
      if (!matched) {
        setError(`No authorized ${portal.shortTitle} account matches that email or phone number.`);
        return;
      }
    }

    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'send_otp', identifier }),
      });
      const data = await res.json();
      if (res.ok && data.demoOtp) {
        setSentOtp(data.demoOtp);
        setInfoBanner(`Verification code sent to ${identifier.trim()} • Demo OTP: ${data.demoOtp}`);
        return;
      }
    } catch {
      // fallback below
    }

    const fallbackOtp = '482910';
    setSentOtp(fallbackOtp);
    setInfoBanner(`Verification code sent to ${identifier.trim()} • Demo OTP: ${fallbackOtp}`);
  };

  const handleQuickFill = (user: UserProfile) => {
    const userPortal = getActorPortalByRole(user.role);
    setIdentifier(user.email);
    setPasscode(userPortal.demoPasscode);
    setAuthMode('password');
    setError(null);
    setInfoBanner(`Filled credentials for ${user.name} (${user.phone} / ${user.email})`);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (detectedType === 'invalid') {
      setError('Please enter a valid email address or mobile number.');
      return;
    }

    if (authMode === 'password' && !passcode.trim()) {
      setError('Please enter your access passcode.');
      return;
    }

    if (authMode === 'otp' && !otp.trim()) {
      setError('Please enter the 6-digit verification OTP.');
      return;
    }

    setIsSubmitting(true);

    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'login',
          identifier,
          passcode,
          otp,
          expectedOtp: sentOtp || '',
          authMode,
          requiredRole: portal?.role,
          citizenName,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Authentication failed. Check your credentials.');
        setIsSubmitting(false);
        return;
      }

      loginUser(data.user, data.session);
      const targetPath = redirectTo || data.redirectTo || getDashboardPathForRole(data.user.role);
      router.push(targetPath);
    } catch {
      // Client-side fallback if API unreachable
      const requiredRole = portal?.role;
      let matchedUser = findUserByIdentifier(allUsers, identifier, requiredRole);

      if (!matchedUser && (!requiredRole || requiredRole === 'citizen')) {
        const isOfficial = findUserByIdentifier(allUsers, identifier);
        if (!isOfficial) {
          const clean = identifier.trim();
          matchedUser = {
            id: `usr-citizen-${Date.now()}`,
            name: citizenName.trim() || (detectedType === 'email' ? clean.split('@')[0] : 'Verified Citizen'),
            email: detectedType === 'email' ? clean : `${clean.replace(/\D/g, '')}@citizen.loksetu.in`,
            phone: detectedType === 'phone' ? clean : '+91 90000 00000',
            role: 'citizen',
            district: 'Hyderabad',
            mandal: 'Serilingampally',
            badge: 'Authenticated Citizen',
            createdAt: new Date().toISOString(),
          };
        }
      }

      if (!matchedUser) {
        setError('No matching account found for that email or phone number.');
        setIsSubmitting(false);
        return;
      }

      const validAuth =
        authMode === 'otp'
          ? otp.trim() === '123456' || otp.trim() === '482910' || (sentOtp && otp.trim() === sentOtp)
          : verifyDemoPasscode(matchedUser.role, passcode);

      if (!validAuth) {
        setError('Invalid passcode or OTP. Please check and try again.');
        setIsSubmitting(false);
        return;
      }

      loginUser(matchedUser, {
        userId: matchedUser.id,
        role: matchedUser.role,
        identifier: identifier.trim(),
        method: detectedType,
        authMode,
        loggedInAt: new Date().toISOString(),
      });

      const targetPath = redirectTo || getDashboardPathForRole(matchedUser.role);
      router.push(targetPath);
    }
  };

  const accentBtnClass = portal?.buttonClass || 'bg-teal-600 hover:bg-teal-700 text-white';

  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-5 sm:p-8 space-y-6">
      <div className="space-y-1.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            {portal ? portal.title : 'Sign In to LOKSETU'}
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
            : 'Authenticate using your registered Email Address or Mobile Phone Number to open your dashboard.'}
        </p>
      </div>

      {/* Auth Mode Toggle (Passcode vs OTP) */}
      <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-100 border border-slate-200">
        <button
          type="button"
          onClick={() => {
            setAuthMode('password');
            setError(null);
          }}
          className={`py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer min-h-[40px] ${
            authMode === 'password'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Lock className="w-3.5 h-3.5 text-teal-600" />
          Email / Phone + Passcode
        </button>
        <button
          type="button"
          onClick={() => {
            setAuthMode('otp');
            setError(null);
          }}
          className={`py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer min-h-[40px] ${
            authMode === 'otp'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <KeyRound className="w-3.5 h-3.5 text-indigo-600" />
          OTP Verification
        </button>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium flex items-start gap-2">
          <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {infoBanner && (
        <div className="p-3.5 rounded-xl bg-teal-50 border border-teal-200 text-teal-900 text-xs font-medium flex items-start gap-2">
          <CheckCircle2 className="w-4 h-4 text-teal-600 flex-shrink-0 mt-0.5" />
          <span>{infoBanner}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Email or Phone Identifier */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-slate-700 flex items-center justify-between">
            <span>Email Address or Phone Number *</span>
            {identifier.trim() && (
              <span
                className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                  detectedType === 'email'
                    ? 'bg-sky-50 text-sky-700 border border-sky-200'
                    : detectedType === 'phone'
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : 'bg-slate-100 text-slate-500'
                }`}
              >
                {detectedType === 'email'
                  ? 'Email detected'
                  : detectedType === 'phone'
                  ? 'Phone detected'
                  : 'Enter email or 10-digit phone'}
              </span>
            )}
          </label>
          <div className="relative">
            {detectedType === 'phone' ? (
              <Phone className="w-4 h-4 text-emerald-600 absolute left-3.5 top-1/2 -translate-y-1/2" />
            ) : (
              <Mail className="w-4 h-4 text-teal-600 absolute left-3.5 top-1/2 -translate-y-1/2" />
            )}
            <input
              type="text"
              inputMode="email"
              autoComplete="username"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder={
                portal && portal.role !== 'citizen'
                  ? 'Official email or mobile (e.g. +91 94401 55678)'
                  : 'kavitha.reddy@example.com or +91 98480 22334'
              }
              className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-teal-500/25 focus:border-teal-500"
              required
            />
          </div>
        </div>

        {/* Optional Name for New Citizen */}
        {isNewCitizenCandidate && (
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700">
              Full Name (First-time Citizen Sign-In)
            </label>
            <input
              type="text"
              value={citizenName}
              onChange={(e) => setCitizenName(e.target.value)}
              placeholder="Enter your full name"
              className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-teal-500/25 focus:border-teal-500"
            />
          </div>
        )}

        {/* Passcode or OTP Input */}
        {authMode === 'password' ? (
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-700">Access Passcode *</label>
              <span className="text-[11px] text-slate-500 font-mono">
                Demo: {portal ? portal.demoPasscode : 'Loksetu@2026'}
              </span>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                autoComplete="current-password"
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                placeholder="Enter passcode"
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-teal-500/25 focus:border-teal-500"
                required
              />
            </div>
          </div>
        ) : (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-700">6-Digit OTP Code *</label>
              <button
                type="button"
                onClick={handleSendOtp}
                className="text-xs font-bold text-teal-700 hover:text-teal-800 underline cursor-pointer"
              >
                {sentOtp ? 'Resend OTP' : 'Send OTP'}
              </button>
            </div>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                placeholder="Enter 6-digit OTP (e.g. 482910)"
                className="flex-1 px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm font-mono tracking-widest text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-teal-500/25 focus:border-teal-500"
                required
              />
              {!sentOtp && (
                <button
                  type="button"
                  onClick={handleSendOtp}
                  className="px-4 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs border border-slate-200 cursor-pointer whitespace-nowrap"
                >
                  Get Demo OTP
                </button>
              )}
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
              ? 'Verifying & Opening Dashboard...'
              : portal
              ? `Sign In to ${portal.shortTitle} Dashboard`
              : 'Authenticate & Continue'}
          </span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </form>

      {/* Quick Demo Credentials Helper */}
      <div className="pt-4 border-t border-slate-100 space-y-2.5">
        <div className="flex items-center justify-between">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            {portal ? `Quick Fill ${portal.shortTitle} Account` : 'Quick Fill Demo Accounts'}
          </p>
          <span className="text-[10px] text-slate-400">1-Click Test Fill</span>
        </div>

        <div className="grid grid-cols-1 gap-2">
          {actorAccounts.map((user) => {
            const p = ACTOR_PORTALS.find((ap) => ap.role === user.role) || ACTOR_PORTALS[0];
            return (
              <button
                key={user.id}
                type="button"
                onClick={() => handleQuickFill(user)}
                className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-white hover:border-teal-300 transition-all flex items-center justify-between gap-2 text-left cursor-pointer"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-xs font-bold text-slate-900 truncate">{user.name}</span>
                    <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded border ${p.badgeClass}`}>
                      {user.canSupervise ? 'Senior Officer & Supervisor' : p.shortTitle}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 truncate mt-0.5">
                    {user.email} • {user.phone}
                  </p>
                </div>
                <span className="text-[11px] font-bold text-teal-700 bg-teal-50 px-2.5 py-1 rounded-lg border border-teal-200 flex items-center gap-1 flex-shrink-0">
                  <UserCheck className="w-3 h-3" />
                  Fill
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
