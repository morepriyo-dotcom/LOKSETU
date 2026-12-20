import type { UserProfile, UserRole } from '@/types';

export type ActorSlug = 'citizen' | 'officer' | 'collector' | 'state' | 'platform';

export interface ActorPortalConfig {
  slug: ActorSlug;
  role: UserRole;
  title: string;
  shortTitle: string;
  subtitle: string;
  loginPath: string;
  dashboardPath: string;
  accentBg: string;
  accentText: string;
  accentBorder: string;
  badgeClass: string;
  buttonClass: string;
  highlights: string[];
  demoPasscode: string;
}

export const ACTOR_PORTALS: ActorPortalConfig[] = [
  {
    slug: 'citizen',
    role: 'citizen',
    title: 'Citizen Grievance & Services Portal',
    shortTitle: 'Citizen',
    subtitle: 'File civic complaints, track SLA timers, verify resolutions, and access public services.',
    loginPath: '/login/citizen',
    dashboardPath: '/dashboard/citizen',
    accentBg: 'bg-sky-50',
    accentText: 'text-sky-700',
    accentBorder: 'border-sky-200',
    badgeClass: 'bg-sky-50 text-sky-800 border-sky-200',
    buttonClass: 'bg-slate-900 hover:bg-slate-800 text-white',
    highlights: [
      'Bilingual AI intake (English / Telugu)',
      'Real-time SLA countdown & photo proof',
      '1-click dispute & reopen if unresolved',
    ],
    demoPasscode: 'citizen@123',
  },
  {
    slug: 'officer',
    role: 'officer',
    title: 'Field Officer & Supervisor Workbench',
    shortTitle: 'Officer',
    subtitle: 'Manage assigned cases, deploy repair crews, upload evidence, and handle escalations.',
    loginPath: '/login/officer',
    dashboardPath: '/dashboard/officer',
    accentBg: 'bg-emerald-50',
    accentText: 'text-emerald-700',
    accentBorder: 'border-emerald-200',
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    buttonClass: 'bg-slate-900 hover:bg-slate-800 text-white',
    highlights: [
      'Priority & SLA-sorted case queue',
      'Mandatory photographic resolution proof',
      'Supervisor escalation & crew reassignment',
    ],
    demoPasscode: 'officer@123',
  },
  {
    slug: 'collector',
    role: 'collector',
    title: 'District Collector Command Center',
    shortTitle: 'Collector',
    subtitle: 'Oversee district-wide departmental performance, SLA breaches, and Level 2 escalations.',
    loginPath: '/login/collector',
    dashboardPath: '/dashboard/collector',
    accentBg: 'bg-slate-100',
    accentText: 'text-slate-800',
    accentBorder: 'border-slate-300',
    badgeClass: 'bg-slate-100 text-slate-800 border-slate-300',
    buttonClass: 'bg-slate-900 hover:bg-slate-800 text-white',
    highlights: [
      'Level 2 Collector Desk escalations',
      'Departmental accountability matrix',
      'Exportable district audit briefings',
    ],
    demoPasscode: 'collector@123',
  },
  {
    slug: 'state',
    role: 'state_admin',
    title: 'State Administration & Policy Analytics',
    shortTitle: 'State Admin',
    subtitle: 'Cross-district governance benchmarking, systemic issue clustering, and policy signals.',
    loginPath: '/login/state',
    dashboardPath: '/dashboard/state',
    accentBg: 'bg-blue-50',
    accentText: 'text-blue-700',
    accentBorder: 'border-blue-200',
    badgeClass: 'bg-blue-50 text-blue-800 border-blue-200',
    buttonClass: 'bg-slate-900 hover:bg-slate-800 text-white',
    highlights: [
      'Statewide district governance index',
      'Recurring civic issue clustering',
      'Executive policy briefing export',
    ],
    demoPasscode: 'state@123',
  },
  {
    slug: 'platform',
    role: 'platform_admin',
    title: 'Platform Core & Security Admin',
    shortTitle: 'Platform Admin',
    subtitle: 'Configure AI screening thresholds, SLA defaults, and inspect immutable audit logs.',
    loginPath: '/login/platform',
    dashboardPath: '/dashboard/platform',
    accentBg: 'bg-slate-100',
    accentText: 'text-slate-800',
    accentBorder: 'border-slate-300',
    badgeClass: 'bg-slate-100 text-slate-800 border-slate-300',
    buttonClass: 'bg-slate-900 hover:bg-slate-800 text-white',
    highlights: [
      'AI confidence & SLA threshold controls',
      'Immutable security event audit ledger',
      'Synthetic database reset & health monitor',
    ],
    demoPasscode: 'admin@123',
  },
];

export function getActorPortalBySlug(slug: string): ActorPortalConfig | undefined {
  return ACTOR_PORTALS.find((p) => p.slug === slug);
}

export function getActorPortalByRole(role: UserRole): ActorPortalConfig {
  return ACTOR_PORTALS.find((p) => p.role === role) || ACTOR_PORTALS[0];
}

export function getDashboardPathForRole(role: UserRole): string {
  return getActorPortalByRole(role).dashboardPath;
}

export function detectIdentifierType(identifier: string): 'email' | 'phone' | 'invalid' {
  const trimmed = identifier.trim();
  if (!trimmed) return 'invalid';
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) return 'email';
  const digits = trimmed.replace(/\D/g, '');
  if (digits.length >= 10 && digits.length <= 13) return 'phone';
  return 'invalid';
}

export function findUserByIdentifier(
  users: UserProfile[],
  identifier: string,
  requiredRole?: UserRole
): UserProfile | undefined {
  const trimmed = identifier.trim().toLowerCase();
  const digits = identifier.replace(/\D/g, '');

  return users.find((u) => {
    if (requiredRole && u.role !== requiredRole) return false;
    const emailMatch = u.email.toLowerCase() === trimmed;
    const phoneDigits = u.phone.replace(/\D/g, '');
    const phoneMatch = digits.length >= 10 && phoneDigits.endsWith(digits.slice(-10));
    return emailMatch || phoneMatch;
  });
}

export function verifyDemoPasscode(role: UserRole, passcode: string): boolean {
  const trimmed = passcode.trim();
  if (!trimmed) return false;
  const portal = getActorPortalByRole(role);
  return trimmed === portal.demoPasscode || trimmed === 'loksetu123' || trimmed === 'demo123';
}
