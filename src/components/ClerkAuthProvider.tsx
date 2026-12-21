'use client';

import React, { createContext, useContext, useEffect, useRef } from 'react';
import { ClerkProvider, useClerk, useUser } from '@clerk/nextjs';
import { useApp } from '@/context/AppContext';
import { findUserByIdentifier } from '@/lib/auth';

type ClerkSignOutFn = (() => Promise<void>) | null;

const ClerkSignOutContext = createContext<ClerkSignOutFn>(null);

export const useClerkSignOut = () => useContext(ClerkSignOutContext);

const ClerkSessionSync: React.FC<{ signingOutRef: React.MutableRefObject<boolean> }> = ({
  signingOutRef,
}) => {
  const { isLoaded, isSignedIn, user } = useUser();
  const { allUsers, isAuthenticated, authSession, loginUser } = useApp();

  useEffect(() => {
    if (signingOutRef.current || !isLoaded || !isSignedIn || !user) return;

    const primaryEmail = user.primaryEmailAddress?.emailAddress || '';
    const primaryPhone = user.primaryPhoneNumber?.phoneNumber || '';
    const identifier = primaryEmail || primaryPhone || user.id;

    if (isAuthenticated && authSession?.userId === user.id) return;

    const publicMeta = (user.publicMetadata || {}) as {
      role?: string;
      district?: string;
      departmentId?: string;
      departmentName?: string;
      designation?: string;
      canSupervise?: boolean;
    };
    const validRoles = ['citizen', 'officer', 'collector', 'state_admin', 'platform_admin'] as const;
    const metaRole = validRoles.includes(publicMeta.role as (typeof validRoles)[number])
      ? (publicMeta.role as (typeof validRoles)[number])
      : undefined;

    const matchedOfficial =
      allUsers.find((u) => u.id === user.id) ||
      (primaryEmail && findUserByIdentifier(allUsers, primaryEmail)) ||
      (primaryPhone && findUserByIdentifier(allUsers, primaryPhone)) ||
      null;

    const profile = matchedOfficial
      ? {
          ...matchedOfficial,
          ...(metaRole ? { role: metaRole } : {}),
          ...(publicMeta.district ? { district: publicMeta.district } : {}),
          ...(publicMeta.departmentId ? { departmentId: publicMeta.departmentId } : {}),
          ...(publicMeta.departmentName ? { departmentName: publicMeta.departmentName } : {}),
          ...(publicMeta.designation ? { designation: publicMeta.designation } : {}),
        }
      : {
          id: user.id,
          name: user.fullName || user.firstName || primaryEmail.split('@')[0] || 'Verified Citizen',
          email: primaryEmail || `${user.id}@citizen.telangana.gov.in`,
          phone: primaryPhone || '+91 90000 00000',
          role: metaRole || ('citizen' as const),
          canSupervise: Boolean(publicMeta.canSupervise),
          district: publicMeta.district || 'Hyderabad',
          mandal: 'Serilingampally',
          departmentId: publicMeta.departmentId,
          departmentName: publicMeta.departmentName,
          designation: publicMeta.designation,
          avatar: user.imageUrl,
          badge: metaRole && metaRole !== 'citizen' ? 'Verified Official' : 'Clerk Verified',
          createdAt: new Date().toISOString(),
        };

    loginUser(profile, {
      userId: profile.id,
      role: profile.role,
      identifier,
      method: primaryPhone && !primaryEmail ? 'phone' : 'email',
      authMode: 'otp',
      loggedInAt: new Date().toISOString(),
    });
  }, [isLoaded, isSignedIn, user, allUsers, isAuthenticated, authSession?.userId, loginUser, signingOutRef]);

  return null;
};

const ClerkSignOutBridge: React.FC<{
  signingOutRef: React.MutableRefObject<boolean>;
  children: React.ReactNode;
}> = ({ signingOutRef, children }) => {
  const { signOut } = useClerk();

  const handleClerkSignOut = async () => {
    signingOutRef.current = true;
    try {
      await signOut();
    } finally {
      signingOutRef.current = false;
    }
  };

  return (
    <ClerkSignOutContext.Provider value={handleClerkSignOut}>
      {children}
    </ClerkSignOutContext.Provider>
  );
};

export const ClerkAuthProvider: React.FC<{
  publishableKey?: string;
  children: React.ReactNode;
}> = ({ publishableKey, children }) => {
  const signingOutRef = useRef(false);

  if (!publishableKey) {
    return <>{children}</>;
  }

  return (
    <ClerkProvider
      publishableKey={publishableKey}
      signInUrl="/sign-in"
      signUpUrl="/sign-up"
    >
      <ClerkSignOutBridge signingOutRef={signingOutRef}>
        <ClerkSessionSync signingOutRef={signingOutRef} />
        {children}
      </ClerkSignOutBridge>
    </ClerkProvider>
  );
};
