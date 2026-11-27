'use client';

import React, { useState } from 'react';
import { useApp } from '@/context/AppContext';
import { UserRole } from '@/types';
import {
  User,
  Shield,
  Building2,
  Landmark,
  Compass,
  Settings,
  ChevronDown,
  RotateCcw,
  Sparkles,
  CheckCircle2,
  ExternalLink,
} from 'lucide-react';
import Link from 'next/link';

interface DemoRoleSwitcherProps {
  fullWidth?: boolean;
}

export const DemoRoleSwitcher: React.FC<DemoRoleSwitcherProps> = ({ fullWidth = false }) => {
  const { currentUser, switchRole, resetToDefaultData } = useApp();
  const [isOpen, setIsOpen] = useState(false);

  const roles: {
    role: UserRole;
    name: string;
    designation: string;
    icon: React.ReactNode;
    dashboardPath: string;
    badgeColor: string;
    badgeText: string;
  }[] = [
    {
      role: 'citizen',
      name: 'Kavitha Reddy',
      designation: 'Citizen (Hyderabad)',
      icon: <User className="w-4 h-4 text-sky-600" />,
      dashboardPath: '/dashboard/citizen',
      badgeColor: 'bg-sky-100 text-sky-800 border-sky-200',
      badgeText: 'Citizen Portal',
    },
    {
      role: 'officer',
      name: 'Er. Rajesh Kumar',
      designation: 'Executive Engineer (GHMC)',
      icon: <Building2 className="w-4 h-4 text-emerald-600" />,
      dashboardPath: '/dashboard/officer',
      badgeColor: 'bg-emerald-100 text-emerald-800 border-emerald-200',
      badgeText: 'Officer Workbench',
    },
    {
      role: 'supervisor',
      name: 'Suresh Sharma',
      designation: 'Superintending Engineer (Zone VI)',
      icon: <Shield className="w-4 h-4 text-amber-600" />,
      dashboardPath: '/dashboard/supervisor',
      badgeColor: 'bg-amber-100 text-amber-800 border-amber-200',
      badgeText: 'Supervisor Queue',
    },
    {
      role: 'collector',
      name: 'Anuradha Rao, IAS',
      designation: 'District Collector, Hyderabad',
      icon: <Landmark className="w-4 h-4 text-purple-600" />,
      dashboardPath: '/dashboard/collector',
      badgeColor: 'bg-purple-100 text-purple-800 border-purple-200',
      badgeText: 'Collector Command',
    },
    {
      role: 'state_admin',
      name: 'Dr. P. Venkatesh, IAS',
      designation: 'Principal Secretary (ITE&C)',
      icon: <Compass className="w-4 h-4 text-blue-600" />,
      dashboardPath: '/dashboard/state',
      badgeColor: 'bg-blue-100 text-blue-800 border-blue-200',
      badgeText: 'State Analytics',
    },
    {
      role: 'platform_admin',
      name: 'LOKSETU Core Systems',
      designation: 'Platform System Architect',
      icon: <Settings className="w-4 h-4 text-slate-700" />,
      dashboardPath: '/dashboard/platform',
      badgeColor: 'bg-slate-100 text-slate-800 border-slate-300',
      badgeText: 'Platform Admin',
    },
  ];

  const currentRoleConfig = roles.find((r) => r.role === currentUser.role) || roles[0];

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center justify-between gap-2 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 shadow-xs transition-all text-left cursor-pointer ${
          fullWidth ? 'w-full' : ''
        }`}
        title="Switch Demo Role for Presentation"
      >
        <div className="flex items-center gap-2 min-w-0">
          <span className="flex items-center justify-center w-6 h-6 rounded-md bg-slate-100 flex-shrink-0">
            {currentRoleConfig.icon}
          </span>
          <div className="flex flex-col text-xs leading-tight min-w-0">
            <span className="font-semibold text-slate-800 flex items-center gap-1.5 flex-wrap">
              <span className="truncate">{currentUser.name}</span>
              <span className={`text-[10px] px-1.5 py-0.2 rounded border font-medium ${currentRoleConfig.badgeColor}`}>
                {currentRoleConfig.badgeText}
              </span>
            </span>
            <span className="text-[11px] text-slate-500 truncate max-w-[180px] sm:max-w-[200px]">
              {currentUser.designation || currentUser.role}
            </span>
          </div>
        </div>
        <ChevronDown className={`w-3.5 h-3.5 text-slate-400 flex-shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
          />
          <div
            className={`${
              fullWidth
                ? 'mt-2 w-full relative z-50'
                : 'fixed inset-x-3 top-24 sm:top-auto sm:inset-x-auto sm:absolute sm:right-0 sm:mt-2 w-auto sm:w-96 z-50'
            } rounded-xl bg-white shadow-2xl border border-slate-200 p-2 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-150`}
          >
            <div className="p-2 border-b border-slate-100 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-teal-600" />
                  Presentation Role Switcher
                </p>
                <p className="text-[11px] text-slate-500">
                  Select any persona to test end-to-end workflows
                </p>
              </div>
              <button
                onClick={() => {
                  if (confirm('Reset synthetic database to original 15 complaints and test users?')) {
                    resetToDefaultData();
                    setIsOpen(false);
                  }
                }}
                className="flex items-center gap-1 px-2 py-1 text-[11px] text-rose-600 hover:bg-rose-50 rounded border border-rose-200"
                title="Reset synthetic data"
              >
                <RotateCcw className="w-3 h-3" />
                Reset
              </button>
            </div>

            <div className="divide-y divide-slate-100 max-h-80 overflow-y-auto my-1">
              {roles.map((item) => {
                const isSelected = currentUser.role === item.role;
                return (
                  <div
                    key={item.role}
                    className={`flex items-center justify-between p-2.5 rounded-lg transition-colors cursor-pointer ${
                      isSelected ? 'bg-teal-50/70 border border-teal-200' : 'hover:bg-slate-50'
                    }`}
                    onClick={() => {
                      switchRole(item.role);
                      setIsOpen(false);
                    }}
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-white shadow-xs border border-slate-200">
                        {item.icon}
                      </div>
                      <div className="text-left">
                        <div className="flex items-center gap-1.5">
                          <p className="text-xs font-semibold text-slate-900">{item.name}</p>
                          <span className={`text-[10px] px-1.5 py-0.2 rounded border font-medium ${item.badgeColor}`}>
                            {item.badgeText}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500">{item.designation}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Link
                        href={item.dashboardPath}
                        onClick={(e) => {
                          e.stopPropagation();
                          switchRole(item.role);
                          setIsOpen(false);
                        }}
                        className="text-[11px] text-teal-700 hover:text-teal-900 font-medium px-2 py-1 rounded bg-teal-100/60 hover:bg-teal-200/60 flex items-center gap-1"
                        title={`Open ${item.badgeText}`}
                      >
                        Dash
                        <ExternalLink className="w-2.5 h-2.5" />
                      </Link>
                      {isSelected && <CheckCircle2 className="w-4 h-4 text-teal-600" />}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="p-2 bg-slate-50 rounded-b-lg border-t border-slate-100 text-[11px] text-slate-600">
              <span className="font-semibold text-slate-700">Notice:</span> Each role demonstrates strictly segregated permissions, workflows, and access controls.
            </div>
          </div>
        </>
      )}
    </div>
  );
};
