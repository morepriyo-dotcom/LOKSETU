import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { AppProvider } from '@/context/AppContext';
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
  title: 'LOKSETU — AI-Powered Citizen–Government Connectivity & Accountability',
  description:
    'LOKSETU connects citizens and government departments through AI-assisted grievance classification, SLA-tracked accountability, and unified public services discovery.',
  icons: {
    icon: '/favicon.ico',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-slate-50 text-slate-900 font-sans selection:bg-teal-500 selection:text-white">
        <AppProvider>
          <Suspense fallback={<div className="h-16 bg-white border-b border-slate-200" />}>
            <Header />
          </Suspense>
          <Suspense fallback={<div className="min-h-screen bg-slate-50 flex items-center justify-center p-8 text-xs text-slate-400">Loading LOKSETU GovTech Platform...</div>}>
            <main className="flex-1 flex flex-col">{children}</main>
          </Suspense>
          <Footer />
          <FloatingAssistantBot />
        </AppProvider>
      </body>
    </html>
  );
}
