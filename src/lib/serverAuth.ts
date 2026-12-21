import { NextResponse } from 'next/server';
import { auth, currentUser } from '@clerk/nextjs/server';
import { getServerSession } from '@/lib/session';
import { getPrisma, isDatabaseConfigured } from '@/lib/prisma';
import type { Complaint, UserRole } from '@/types';

export interface AuthenticatedActor {
  userId: string;
  role: UserRole;
  source: 'session' | 'clerk';
}

const OFFICIAL_ROLES: UserRole[] = ['officer', 'collector', 'state_admin', 'platform_admin'];

export function isOfficialRole(role: UserRole): boolean {
  return OFFICIAL_ROLES.includes(role);
}

export function redactComplaintForActor(
  complaint: Complaint,
  actor: AuthenticatedActor | null
): Complaint {
  if (actor && (isOfficialRole(actor.role) || complaint.citizenId === actor.userId)) {
    return complaint;
  }

  return {
    ...complaint,
    citizenId: '',
    citizenName: 'Verified Citizen',
    citizenPhone: '',
    citizenEmail: undefined,
    address: '',
    coordinates: undefined,
    attachments: [],
    actionHistory: (complaint.actionHistory || []).filter((entry) => !entry.isInternal),
  };
}

export async function resolveAuthoritativeActorName(actor: AuthenticatedActor): Promise<string> {
  if (isDatabaseConfigured()) {
    try {
      const prisma = getPrisma();
      const dbUser = await prisma.user.findUnique({
        where: { id: actor.userId },
        select: { name: true },
      });
      if (dbUser?.name) return dbUser.name;
    } catch {
      // Fallback below
    }
  }

  if (actor.source === 'clerk' && process.env.CLERK_SECRET_KEY) {
    try {
      const clerkUser = await currentUser();
      const fullName = clerkUser?.fullName || clerkUser?.firstName;
      if (fullName) return fullName;
    } catch {
      // Fallback below
    }
  }

  return isOfficialRole(actor.role) ? 'Authorized Official' : 'Verified Citizen';
}

export async function getAuthenticatedActor(): Promise<AuthenticatedActor | null> {
  const session = await getServerSession();
  if (session?.userId && session?.role) {
    return {
      userId: session.userId,
      role: session.role,
      source: 'session',
    };
  }

  if (process.env.CLERK_SECRET_KEY) {
    try {
      const { userId } = await auth();
      if (userId) {
        let role: UserRole = 'citizen';
        if (isDatabaseConfigured()) {
          const prisma = getPrisma();
          const dbUser = await prisma.user.findUnique({
            where: { id: userId },
            select: { role: true },
          });
          if (dbUser?.role) {
            role = dbUser.role as UserRole;
          }
        }
        return {
          userId,
          role,
          source: 'clerk',
        };
      }
    } catch {
      // Clerk context unavailable for this request
    }
  }

  return null;
}

export async function requireAuthenticatedActor(): Promise<
  { actor: AuthenticatedActor; error?: never } | { actor?: never; error: NextResponse }
> {
  const actor = await getAuthenticatedActor();
  if (!actor) {
    return {
      error: NextResponse.json({ error: 'Authentication required.' }, { status: 401 }),
    };
  }
  return { actor };
}

export async function requireActorRole(
  allowedRoles: UserRole[]
): Promise<{ actor: AuthenticatedActor; error?: never } | { actor?: never; error: NextResponse }> {
  const result = await requireAuthenticatedActor();
  if (result.error) return result;
  if (!allowedRoles.includes(result.actor.role)) {
    return {
      error: NextResponse.json({ error: 'Forbidden: insufficient permissions.' }, { status: 403 }),
    };
  }
  return result;
}
