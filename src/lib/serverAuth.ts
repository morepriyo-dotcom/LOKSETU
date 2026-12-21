import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { getServerSession } from '@/lib/session';
import { getPrisma, isDatabaseConfigured } from '@/lib/prisma';
import type { UserRole } from '@/types';

export interface AuthenticatedActor {
  userId: string;
  role: UserRole;
  source: 'session' | 'clerk';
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
