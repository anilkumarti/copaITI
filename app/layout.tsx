import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import SiteFooter from '@/components/SiteFooter';
import SiteHeader from '@/components/SiteHeader';
import { signOut } from './actions';
import { signOutAdmin } from './admin/actions';
import './globals.css';

export const metadata: Metadata = {
  title: 'COPA ITI Prep',
  description: 'Practice and mock tests for MP ITI Training Officer (COPA).',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#1d3a72',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <SiteHeader signOutAction={signOut} signOutAdminAction={signOutAdmin} />
        <main className="container">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
