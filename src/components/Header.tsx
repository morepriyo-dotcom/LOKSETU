'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import { useClerkSignOut } from '@/components/ClerkAuthProvider';
import { TelanganaEmblem } from '@/components/TelanganaEmblem';
import { getActorPortalByRole, getDashboardPathForRole } from '@/lib/auth';
import {
  Bell,
  Languages,
  Menu,
  X,
  CheckCheck,
  LogIn,
  LogOut,
  LayoutDashboard,
  ChevronDown,
  Users,
} from 'lucide-react';

export const Header: React.FC = () => {
  const pathname = usePathname();
  const router = useRouter();
  const clerkSignOut = useClerkSignOut();
  const {
    currentUser,
    isAuthenticated,
    logout,
    notifications,
    markNotificationRead,
    clearAllNotifications,
    language,
    toggleLanguage,
  } = useApp();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);

  const handleSignOut = async () => {
    setAccountMenuOpen(false);
    setMobileMenuOpen(false);
    if (clerkSignOut) {
      await clerkSignOut();
    }
    logout();
    router.push('/login');
  };

  const userNotifs = notifications.filter(
    (n) =>
      n.recipientId === currentUser.id ||
      n.recipientRole === currentUser.role ||
      n.recipientId === 'all'
  );
  const unreadCount = userNotifs.filter((n) => !n.read).length;

  const activePortal = getActorPortalByRole(currentUser.role);
  const responsibleDashboardHref = getDashboardPathForRole(currentUser.role);

  const navLinks: { href: string; label: string }[] = [
    { href: '/', label: language === 'te' ? 'హోమ్' : 'Home' },
    { href: '/services', label: language === 'te' ? 'ప్రభుత్వ సేవలు' : 'Services Directory' },
    { href: '/complaints/new', label: language === 'te' ? 'ఫిర్యాదు నమోదు' : 'File Grievance' },
    { href: '/complaints/track', label: language === 'te' ? 'ట్రాకింగ్' : 'Live Tracker' },
    { href: '/assistant', label: language === 'te' ? 'AI సహాయకుడు' : 'AI Assistant' },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200">
      {/* Official Government of Telangana Utility Bar */}
      <div className="bg-slate-900 text-slate-300 px-3 sm:px-4 py-1.5 text-[10px] sm:text-[11px] border-b border-slate-800">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="inline-block w-2 h-2 rounded-full bg-amber-400 flex-shrink-0" />
            <span className="font-bold text-amber-300 flex-shrink-0">
              GOVERNMENT OF TELANGANA • తెలంగాణ ప్రభుత్వం
            </span>
            <span className="hidden md:inline truncate text-slate-300">
              | Unified Citizen Grievance &amp; Public Services Portal (ITE&amp;C Dept.)
            </span>
          </div>
          <div className="hidden sm:flex items-center gap-3 text-[11px] flex-shrink-0">
            <span className="text-slate-200 font-medium">Prajavani / MeeSeva Integrated</span>
            <span className="text-slate-600">•</span>
            <span className="text-slate-400">Helpline: 1800-425-0000</span>
          </div>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14 sm:h-16 gap-2">
          {/* Telangana State Emblem + LOKSETU Portal Identity */}
          <Link href="/" className="hover:opacity-95 transition-opacity flex items-center gap-2.5 flex-shrink-0 min-w-0">
            <TelanganaEmblem size="md" showLabel={false} />
            <div className="min-w-0 leading-tight">
              <span className="block text-sm sm:text-base font-black tracking-tight text-slate-900">
                LOKSETU
              </span>
              <span className="hidden sm:block text-[10px] font-semibold uppercase tracking-wider text-teal-800">
                Telangana Civic Portal
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links (No Dashboard link in top bar) */}
          <nav className="hidden lg:flex items-center gap-1 xl:gap-2">
            {navLinks.map((link) => {
              const isActive =
                pathname === link.href || (link.href !== '/' && pathname.startsWith(link.href));
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`px-3.5 py-2 text-xs font-semibold rounded-xl transition-all flex items-center gap-1.5 ${
                    isActive
                      ? 'bg-teal-50 text-teal-800 border border-teal-200 shadow-2xs'
                      : 'text-slate-600 hover:text-teal-800 hover:bg-slate-50'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Action Tools */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 flex-shrink-0">
            {/* Language Selector */}
            <button
              type="button"
              onClick={toggleLanguage}
              className="flex items-center gap-1 px-2.5 py-2 text-xs font-medium text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors border border-slate-200 cursor-pointer min-h-[38px]"
              title="Toggle English / తెలుగు"
            >
              <Languages className="w-3.5 h-3.5 text-teal-600" />
              <span className="font-semibold hidden sm:inline">
                {language === 'en' ? 'తెలుగు' : 'English'}
              </span>
              <span className="font-semibold sm:hidden">{language === 'en' ? 'తె' : 'EN'}</span>
            </button>

            {/* Notifications Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifDropdownOpen(!notifDropdownOpen);
                  setAccountMenuOpen(false);
                }}
                className="relative p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-colors border border-slate-200 cursor-pointer min-h-[38px] min-w-[38px] flex items-center justify-center"
                title="Notifications"
                aria-label="Notifications"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 flex items-center justify-center min-w-4 h-4 px-1 rounded-full bg-rose-500 text-white text-[10px] font-bold shadow-xs">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifDropdownOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setNotifDropdownOpen(false)} />
                  <div className="fixed inset-x-3 top-[5.75rem] sm:top-auto sm:inset-x-auto sm:absolute sm:right-0 sm:mt-2 w-auto sm:w-96 rounded-2xl bg-white shadow-2xl border border-slate-200 z-50 p-3 overflow-hidden">
                    <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                      <div className="flex items-center gap-2">
                        <Bell className="w-4 h-4 text-teal-600" />
                        <span className="text-xs font-bold text-slate-900">
                          Notifications ({unreadCount} new)
                        </span>
                      </div>
                      {unreadCount > 0 && (
                        <button
                          type="button"
                          onClick={clearAllNotifications}
                          className="text-[11px] text-teal-600 hover:text-teal-800 flex items-center gap-1 font-medium cursor-pointer"
                        >
                          <CheckCheck className="w-3 h-3" />
                          Mark all read
                        </button>
                      )}
                    </div>

                    <div className="divide-y divide-slate-100 max-h-72 overflow-y-auto my-1">
                      {userNotifs.length === 0 ? (
                        <div className="py-6 text-center text-xs text-slate-500">
                          No notifications at this time
                        </div>
                      ) : (
                        userNotifs.slice(0, 5).map((n) => (
                          <div
                            key={n.id}
                            onClick={() => {
                              markNotificationRead(n.id);
                              setNotifDropdownOpen(false);
                              if (n.link) router.push(n.link);
                            }}
                            className={`p-2.5 rounded-xl my-1 transition-colors cursor-pointer text-left ${
                              n.read
                                ? 'bg-slate-50/60 opacity-80'
                                : 'bg-teal-50/50 border-l-2 border-teal-500'
                            }`}
                          >
                            <p className="text-xs font-semibold text-slate-900 leading-tight">{n.title}</p>
                            <p className="text-[11px] text-slate-600 mt-0.5 leading-snug">{n.message}</p>
                            <div className="flex items-center justify-between mt-1 text-[10px] text-slate-400">
                              <span>
                                {new Date(n.createdAt).toLocaleTimeString('en-IN', {
                                  hour: '2-digit',
                                  minute: '2-digit',
                                  timeZone: 'Asia/Kolkata',
                                })}
                              </span>
                              {n.link && <span className="text-teal-600 font-semibold">View details</span>}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Auth CTA / Authenticated Account Menu (Desktop & Tablet) */}
            <div className="hidden md:block relative">
              {!isAuthenticated ? (
                <Link
                  href="/login"
                  className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-teal-800 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors min-h-[38px]"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>{language === 'te' ? 'లాగిన్' : 'Login'}</span>
                </Link>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setAccountMenuOpen(!accountMenuOpen);
                      setNotifDropdownOpen(false);
                    }}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 shadow-2xs transition-all cursor-pointer min-h-[38px]"
                  >
                    <span
                      className={`w-6 h-6 rounded-lg ${activePortal.accentBg} ${activePortal.accentText} border ${activePortal.accentBorder} font-bold text-xs flex items-center justify-center flex-shrink-0`}
                    >
                      {currentUser.name[0]}
                    </span>
                    <div className="text-left leading-tight max-w-[150px]">
                      <p className="text-xs font-bold text-slate-900 truncate">{currentUser.name}</p>
                      <p className={`text-[10px] font-semibold truncate ${activePortal.accentText}`}>
                        {activePortal.shortTitle}
                      </p>
                    </div>
                    <ChevronDown
                      className={`w-3.5 h-3.5 text-slate-400 transition-transform ${
                        accountMenuOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {accountMenuOpen && (
                    <>
                      <div className="fixed inset-0 z-40" onClick={() => setAccountMenuOpen(false)} />
                      <div className="absolute right-0 mt-2 w-72 rounded-2xl bg-white shadow-2xl border border-slate-200 z-50 p-2 space-y-1">
                        <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                          <p className="text-xs font-bold text-slate-900 truncate">{currentUser.name}</p>
                          <p className="text-[11px] text-slate-500 truncate">
                            {currentUser.email} • {currentUser.phone}
                          </p>
                          <span
                            className={`inline-block mt-1.5 text-[10px] font-bold px-2 py-0.5 rounded-full border ${activePortal.badgeClass}`}
                          >
                            {activePortal.shortTitle}
                          </span>
                        </div>

                        <Link
                          href={responsibleDashboardHref}
                          onClick={() => setAccountMenuOpen(false)}
                          className="w-full px-3 py-2.5 rounded-xl hover:bg-teal-50 text-teal-800 font-bold text-xs flex items-center gap-2 transition-colors"
                        >
                          <LayoutDashboard className="w-4 h-4 text-teal-600" />
                          Open My Responsible Dashboard
                        </Link>

                        <Link
                          href="/login"
                          onClick={() => setAccountMenuOpen(false)}
                          className="w-full px-3 py-2.5 rounded-xl hover:bg-slate-50 text-slate-700 font-semibold text-xs flex items-center gap-2 transition-colors"
                        >
                          <Users className="w-4 h-4 text-indigo-600" />
                          Switch Actor Login Portal
                        </Link>

                        <button
                          type="button"
                          onClick={handleSignOut}
                          className="w-full px-3 py-2.5 rounded-xl hover:bg-rose-50 text-rose-700 font-semibold text-xs flex items-center gap-2 transition-colors cursor-pointer text-left"
                        >
                          <LogOut className="w-4 h-4" />
                          Sign Out
                        </button>
                      </div>
                    </>
                  )}
                </>
              )}
            </div>

            {/* Mobile Menu Trigger */}
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(!mobileMenuOpen);
                setNotifDropdownOpen(false);
              }}
              aria-label="Toggle navigation menu"
              className="lg:hidden p-2 text-slate-700 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-colors border border-slate-200 cursor-pointer min-h-[38px] min-w-[38px] flex items-center justify-center"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 pt-3 pb-6 space-y-4 max-h-[calc(100dvh-5.75rem)] overflow-y-auto shadow-xl">
          {/* Navigation Links (No Dashboard link in top bar) */}
          <div className="grid grid-cols-1 gap-1.5">
            {navLinks.map((link) => {
              const isActive =
                pathname === link.href || (link.href !== '/' && pathname.startsWith(link.href));
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`px-3.5 py-3 text-sm font-semibold rounded-xl flex items-center justify-between min-h-[44px] ${
                    isActive
                      ? 'bg-teal-50 text-teal-800 border border-teal-200'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <span>{link.label}</span>
                </Link>
              );
            })}
          </div>

          {/* Mobile Auth / Account Section */}
          <div className="pt-3 border-t border-slate-200 space-y-2.5">
            {!isAuthenticated ? (
              <div className="space-y-2">
                <Link
                  href="/sign-in"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full py-3 px-4 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-sm flex items-center justify-center gap-2 min-h-[44px]"
                >
                  <LogIn className="w-4 h-4" />
                  Sign In with Clerk
                </Link>
                <p className="text-[11px] text-slate-500 text-center">
                  Separate login portals available for Citizen, Officer &amp; Supervisor, Collector, State &amp; Admin.
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-900 truncate">{currentUser.name}</p>
                    <p className="text-[11px] text-slate-500 truncate">{currentUser.phone}</p>
                  </div>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border flex-shrink-0 ${activePortal.badgeClass}`}>
                    {activePortal.shortTitle}
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-2">
                  <Link
                    href={responsibleDashboardHref}
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-full py-2.5 px-4 rounded-xl bg-teal-600 text-white font-bold text-xs flex items-center justify-center gap-2 min-h-[44px]"
                  >
                    <LayoutDashboard className="w-4 h-4" />
                    Open My Dashboard
                  </Link>
                  <div className="grid grid-cols-2 gap-2">
                    <Link
                      href="/login"
                      onClick={() => setMobileMenuOpen(false)}
                      className="py-2.5 px-3 rounded-xl bg-slate-100 text-slate-800 font-bold text-xs flex items-center justify-center gap-1.5 min-h-[44px]"
                    >
                      <Users className="w-3.5 h-3.5 text-indigo-600" />
                      Switch Actor
                    </Link>
                    <button
                      type="button"
                      onClick={handleSignOut}
                      className="py-2.5 px-3 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 font-bold text-xs flex items-center justify-center gap-1.5 min-h-[44px] cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      Sign Out
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
