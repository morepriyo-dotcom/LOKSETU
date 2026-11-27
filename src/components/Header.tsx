'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useApp } from '@/context/AppContext';
import { Logo } from '@/components/Logo';
import { DemoRoleSwitcher } from '@/components/DemoRoleSwitcher';
import {
  Bell,
  Languages,
  Menu,
  X,
  Sparkles,
  CheckCheck,
} from 'lucide-react';

export const Header: React.FC = () => {
  const pathname = usePathname();
  const {
    currentUser,
    notifications,
    markNotificationRead,
    clearAllNotifications,
    language,
    toggleLanguage,
  } = useApp();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);

  // Filter notifications for current user or their role
  const userNotifs = notifications.filter(
    (n) => n.recipientId === currentUser.id || n.recipientRole === currentUser.role || n.recipientId === 'all'
  );
  const unreadCount = userNotifs.filter((n) => !n.read).length;

  const getDashboardHref = () => {
    switch (currentUser.role) {
      case 'citizen':
        return '/dashboard/citizen';
      case 'officer':
        return '/dashboard/officer';
      case 'supervisor':
        return '/dashboard/supervisor';
      case 'collector':
        return '/dashboard/collector';
      case 'state_admin':
        return '/dashboard/state';
      case 'platform_admin':
        return '/dashboard/platform';
      default:
        return '/dashboard/citizen';
    }
  };

  const navLinks = [
    { href: '/', label: language === 'te' ? 'హోమ్' : 'Home' },
    { href: '/services', label: language === 'te' ? 'ప్రభుత్వ సేవలు' : 'Services Directory' },
    { href: '/complaints/new', label: language === 'te' ? 'ఫిర్యాదు నమోదు' : 'File Grievance' },
    { href: '/complaints/track', label: language === 'te' ? 'ట్రాకింగ్' : 'Live Tracker' },
    { href: '/assistant', label: language === 'te' ? 'AI అసిస్టెంట్' : 'AI Assistant', icon: <Sparkles className="w-3.5 h-3.5 text-teal-600" /> },
    { href: getDashboardHref(), label: language === 'te' ? 'డాష్‌బోర్డ్' : 'Dashboard', highlight: true },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200">
      {/* Statutory GovTech Research Disclaimer Bar */}
      <div className="bg-slate-900 text-slate-300 px-3 sm:px-4 py-1.5 text-[10px] sm:text-[11px] border-b border-slate-800">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-1 text-center sm:text-left">
          <div className="flex items-center gap-1.5 justify-center">
            <span className="inline-block w-2 h-2 rounded-full bg-teal-400 animate-pulse flex-shrink-0" />
            <span className="font-semibold text-white">PROTOTYPE:</span>
            <span className="hidden sm:inline">LOKSETU is an independent GovTech research system. Verified external services open on official government portals.</span>
            <span className="sm:hidden">GovTech research demo • Portals open in new tab</span>
          </div>
          <div className="hidden sm:flex items-center gap-3 text-[11px]">
            <span className="text-teal-400 font-medium">Digital Public Infrastructure (DPI) Ready</span>
            <span className="text-slate-500">•</span>
            <span className="text-slate-400">DPDP Act 2023 Aligned</span>
          </div>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14 sm:h-16 gap-2">
          {/* Brand Logo */}
          <Link href="/" className="hover:opacity-95 transition-opacity flex-shrink-0">
            <Logo size="md" showTagline={false} />
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-1 xl:gap-2">
            {navLinks.map((link) => {
              const isActive = pathname === link.href || (link.href !== '/' && pathname.startsWith(link.href));
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all flex items-center gap-1.5 ${
                    isActive
                      ? 'bg-slate-100 text-teal-800 shadow-xs'
                      : link.highlight
                      ? 'bg-teal-50 text-teal-700 hover:bg-teal-100/70 border border-teal-200'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  {link.icon}
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Action Tools: Language, Notifications, Demo Switcher */}
          <div className="flex items-center gap-1.5 sm:gap-3">
            {/* Language Selector */}
            <button
              onClick={toggleLanguage}
              className="flex items-center gap-1 px-2 sm:px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors border border-slate-200 cursor-pointer"
              title="Toggle English / తెలుగు"
            >
              <Languages className="w-3.5 h-3.5 text-teal-600" />
              <span className="font-semibold hidden sm:inline">{language === 'en' ? 'తెలుగు' : 'English'}</span>
              <span className="font-semibold sm:hidden">{language === 'en' ? 'తె' : 'EN'}</span>
            </button>

            {/* Notifications Dropdown */}
            <div className="relative">
              <button
                onClick={() => setNotifDropdownOpen(!notifDropdownOpen)}
                className="relative p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors border border-slate-200 cursor-pointer"
                title="Notifications"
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
                  <div className="fixed inset-x-3 top-24 sm:top-auto sm:inset-x-auto sm:absolute sm:right-0 sm:mt-2 w-auto sm:w-96 rounded-xl bg-white shadow-2xl border border-slate-200 z-50 p-3 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-150">
                    <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                      <div className="flex items-center gap-2">
                        <Bell className="w-4 h-4 text-teal-600" />
                        <span className="text-xs font-bold text-slate-900">Notifications ({unreadCount} new)</span>
                      </div>
                      {unreadCount > 0 && (
                        <button
                          onClick={clearAllNotifications}
                          className="text-[11px] text-teal-600 hover:text-teal-800 flex items-center gap-1 font-medium"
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
                            }}
                            className={`p-2.5 rounded-lg my-1 transition-colors cursor-pointer text-left ${
                              n.read ? 'bg-slate-50/60 opacity-80' : 'bg-teal-50/40 border-l-2 border-teal-500'
                            }`}
                          >
                            <p className="text-xs font-semibold text-slate-900 leading-tight">{n.title}</p>
                            <p className="text-[11px] text-slate-600 mt-0.5 leading-snug">{n.message}</p>
                            <div className="flex items-center justify-between mt-1 text-[10px] text-slate-400">
                              <span>{new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                              {n.link && (
                                <Link href={n.link} className="text-teal-600 hover:underline flex items-center gap-0.5">
                                  View details
                                </Link>
                              )}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Quick Role Switcher (desktop & tablet) */}
            <div className="hidden md:block">
              <DemoRoleSwitcher />
            </div>

            {/* Mobile Menu Trigger */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle navigation menu"
              className="lg:hidden p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors border border-slate-200 cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 pt-3 pb-6 space-y-3 animate-in slide-in-from-top-4 duration-200 max-h-[calc(100dvh-5rem)] overflow-y-auto">
          <div className="md:hidden pb-2 border-b border-slate-100">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
              Active Role / Persona
            </p>
            <DemoRoleSwitcher fullWidth />
          </div>
          <div className="grid grid-cols-1 gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`px-3 py-2.5 text-xs font-semibold rounded-lg flex items-center justify-between ${
                  pathname === link.href ? 'bg-teal-50 text-teal-800' : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                <span className="flex items-center gap-2">
                  {link.icon}
                  {link.label}
                </span>
                {link.highlight && (
                  <span className="text-[10px] bg-teal-100 text-teal-800 px-2 py-0.5 rounded font-bold">
                    Active Role
                  </span>
                )}
              </Link>
            ))}
          </div>
        </div>
      )}
    </header>
  );
};
