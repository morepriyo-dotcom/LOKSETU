import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { AppProvider } from '@/context/AppContext';
import { ClerkAuthProvider } from '@/components/ClerkAuthProvider';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { FloatingAssistantBot } from '@/components/FloatingAssistantBot';
import { Suspense } from 'react';

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-sans',
});

export const metadata: Metadata = {
  metadataBase: new URL('https://www.loksetu.app'),
  title: 'LOKSETU | Telangana Civic Grievance & Public Services Prototype',
  description:
    'Independent GovTech demonstration prototype for citizen grievance redressal, SLA-tracked department accountability, and verified public services discovery.',
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    url: 'https://www.loksetu.app',
    siteName: 'LOKSETU',
    title: 'LOKSETU | Telangana Civic Grievance & Public Services Prototype',
    description:
      'Independent GovTech demonstration prototype for citizen grievance redressal, SLA-tracked department accountability, and verified public services discovery.',
    images: ['/images/telangana-official-emblem.jpg'],
  },
  icons: {
    icon: '/images/telangana-official-emblem.jpg',
    shortcut: '/images/telangana-official-emblem.jpg',
    apple: '/images/telangana-official-emblem.jpg',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const clerkPublishableKey = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;

  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`} suppressHydrationWarning>
      <body className="min-h-full flex flex-col bg-slate-50 text-slate-900 font-sans selection:bg-teal-500 selection:text-white" suppressHydrationWarning>
        <AppProvider>
          <ClerkAuthProvider publishableKey={clerkPublishableKey}>
            <Suspense fallback={<div className="h-16 bg-white border-b border-slate-200" />}>
              <Header />
            </Suspense>
            <Suspense fallback={<div className="min-h-screen bg-slate-50 flex items-center justify-center p-8 text-xs text-slate-400">Loading LOKSETU GovTech Platform...</div>}>
              <main className="flex-1 flex flex-col">{children}</main>
            </Suspense>
            <Footer />
            <FloatingAssistantBot />
          </ClerkAuthProvider>
        </AppProvider>
      </body>
    </html>
  );
}
