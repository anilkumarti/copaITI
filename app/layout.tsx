import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import SiteFooter from '@/components/SiteFooter';
import { CoachProvider } from '@/components/coach/CoachProvider';
import SiteHeader from '@/components/SiteHeader';
import PwaRegister from '@/components/PwaRegister';
import { createClient } from '@/lib/supabase/server';
import { signOutAdmin } from './admin/actions';
import './globals.css';

export const metadata: Metadata = {
  title: 'COPA ITI Prep',
  description: 'Practice and mock tests for MP ITI Training Officer (COPA).',
  applicationName: 'COPA ITI Prep',
  icons: { icon: '/icons/icon-192.png', apple: '/icons/apple-touch-icon.png' },
  appleWebApp: { capable: true, title: 'COPA Prep', statusBarStyle: 'default' },
  openGraph: { title: 'COPA ITI Prep', description: 'Practice and mock tests for the MP ITI Training Officer (COPA) exam.', siteName: 'COPA ITI Prep', type: 'website' },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#1d3a72',
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  let account: { guest: boolean; name: string } | null = null;
  if (user) {
    const { data: profile } = await supabase.from('profiles').select('display_name').eq('id', user.id).maybeSingle();
    account = { guest: !!user.is_anonymous, name: user.is_anonymous ? 'Guest' : profile?.display_name ?? user.email?.split('@')[0] ?? 'Me' };
  }
  return (
    <html lang="en">
      <body>
        <CoachProvider enabled={!!account}>
          <SiteHeader account={account} signOutAdminAction={signOutAdmin} />
          <PwaRegister signedIn={!!account} />
          <main className="container">{children}</main>
          <SiteFooter signedIn={!!account && !account.guest} hasNav={!!account} />
        </CoachProvider>
      </body>
    </html>
  );
}
