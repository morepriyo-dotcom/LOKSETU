'use client';

import React, { useEffect } from 'react';
import { ClerkProvider, useUser } from '@clerk/nextjs';
import { useApp } from '@/context/AppContext';
import { findUserByIdentifier } from '@/lib/auth';

const ClerkSessionSync: React.FC = () => {
  const { isLoaded, isSignedIn, user } = useUser();
  const { allUsers, isAuthenticated, authSession, loginUser } = useApp();

  useEffect(() => {
    if (!isLoaded || !isSignedIn || !user) return;

    const primaryEmail = user.primaryEmailAddress?.emailAddress || '';
    const primaryPhone = user.primaryPhoneNumber?.phoneNumber || '';
    const identifier = primaryEmail || primaryPhone || user.id;

    if (isAuthenticated && authSession?.userId === user.id) return;

    const matchedOfficial =
      allUsers.find((u) => u.id === user.id) ||
      (primaryEmail && findUserByIdentifier(allUsers, primaryEmail)) ||
      (primaryPhone && findUserByIdentifier(allUsers, primaryPhone)) ||
      null;

    const profile = matchedOfficial || {
      id: user.id,
      name: user.fullName || user.firstName || primaryEmail.split('@')[0] || 'Verified Citizen',
      email: primaryEmail || `${user.id}@citizen.telangana.gov.in`,
      phone: primaryPhone || '+91 90000 00000',
      role: 'citizen' as const,
      district: 'Hyderabad',
      mandal: 'Serilingampally',
      avatar: user.imageUrl,
      badge: 'Clerk Verified',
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
  }, [isLoaded, isSignedIn, user, allUsers, isAuthenticated, authSession?.userId, loginUser]);

  return null;
};

export const ClerkAuthProvider: React.FC<{
  publishableKey?: string;
  children: React.ReactNode;
}> = ({ publishableKey, children }) => {
  if (!publishableKey) {
    return <>{children}</>;
  }

  return (
    <ClerkProvider
      publishableKey={publishableKey}
      signInUrl="/sign-in"
      signUpUrl="/sign-up"
    >
      <ClerkSessionSync />
      {children}
    </ClerkProvider>
  );
};
