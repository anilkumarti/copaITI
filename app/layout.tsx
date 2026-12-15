import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import SiteFooter from '@/components/SiteFooter';
import { CoachProvider } from '@/components/coach/CoachProvider';
import SiteHeader from '@/components/SiteHeader';
import PwaRegister from '@/components/PwaRegister';
import ReminderWatcher from '@/components/ReminderWatcher';
import PullToRefresh from '@/components/PullToRefresh';
import FocusPrompt, { type PromptSubject } from '@/components/FocusPrompt';
import { subjectStyle } from '@/lib/subjectStyle';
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
  let prompt: { subjects: PromptSubject[]; current: string[] } | null = null;
  if (user) {
    const { data: profile, error: profileErr } = await supabase.from('profiles').select('display_name, focus_subjects, focus_mode, focus_asked_on').eq('id', user.id).maybeSingle();
    const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
    const asked = (profile?.focus_asked_on as string | null) ?? null;
    if (!profileErr && asked !== today && (profile?.focus_mode !== 'keep' || asked === null)) {
      const { data: subs } = await supabase.from('subjects').select('id, name_en, slug, track').order('track').order('sort_order');
      prompt = {
        subjects: ((subs ?? []) as { id: string; name_en: string; slug: string; track: string }[]).map((s) => ({ id: s.id, name: s.name_en, track: s.track, icon: subjectStyle(s.slug).icon })),
        current: ((profile?.focus_subjects as string[] | null) ?? []),
      };
    }
    account = { guest: !!user.is_anonymous, name: user.is_anonymous ? 'Guest' : profile?.display_name ?? user.email?.split('@')[0] ?? 'Me' };
  }
  return (
    <html lang="en">
      <body>
        <a href="#main" className="skip-link">Skip to content</a>
        <CoachProvider enabled={!!account}>
          <SiteHeader account={account} signOutAdminAction={signOutAdmin} />
          <PwaRegister signedIn={!!account} />
          {account && <ReminderWatcher />}
          <PullToRefresh />
          {prompt && <FocusPrompt subjects={prompt.subjects} current={prompt.current} />}
          <main id="main" tabIndex={-1} className="container">{children}</main>
          <SiteFooter signedIn={!!account && !account.guest} hasNav={!!account} />
        </CoachProvider>
      </body>
    </html>
  );
}
