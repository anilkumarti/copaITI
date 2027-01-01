import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { preconnect } from 'react-dom';
import SiteFooter from '@/components/SiteFooter';
import SiteHeader from '@/components/SiteHeader';
import PwaRegister from '@/components/PwaRegister';
import ReminderWatcher from '@/components/ReminderWatcher';
import PullToRefresh from '@/components/PullToRefresh';
import Motion from '@/components/Motion';
import DailyPopup from '@/components/DailyPopup';
import QuickSet from '@/components/QuickSet';
import PushPrompt from '@/components/PushPrompt';
import ChallengeBanner, { type BannerChallenge } from '@/components/ChallengeBanner';
import FocusPrompt, { type PromptSubject } from '@/components/FocusPrompt';
import { istDay } from '@/lib/focus';
import { asLang } from '@/lib/lang';
import { getProfile, getSessionUser, nameOf } from '@/lib/session';
import { subjectStyle } from '@/lib/subjectStyle';
import { createClient } from '@/lib/supabase/server';
import { signOutAdmin } from './admin/actions';
import { Inter } from 'next/font/google';
import './globals.css';
import './glass.css';
import './motion.css';
import './podcasts.css';

const inter = Inter({ subsets: ['latin'], display: 'swap', variable: '--font-inter' });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'https://copaitiexam.vercel.app'),
  title: { default: 'COPA ITI Prep: MP ITI Training Officer practice', template: '%s · COPA ITI Prep' },
  description: 'Practice and mock tests for MP ITI Training Officer (COPA).',
  applicationName: 'COPA ITI Prep',
  icons: { icon: '/icons/icon-192.png', apple: '/icons/apple-touch-icon.png' },
  appleWebApp: { capable: true, title: 'COPA Prep', statusBarStyle: 'default' },
  openGraph: { title: 'COPA ITI Prep', description: 'Practice and mock tests for the MP ITI Training Officer (COPA) exam.', siteName: 'COPA ITI Prep', type: 'website' },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#ffffff',
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const user = await getSessionUser();
  // Signed-in pages call the database straight from the browser (badge counts, the quick set): open that
  // connection while the page is still loading, instead of after it.
  if (user && process.env.NEXT_PUBLIC_SUPABASE_URL) preconnect(process.env.NEXT_PUBLIC_SUPABASE_URL, { crossOrigin: 'anonymous' });
  // Profile and the challenge banner are fetched side by side: this layout runs before every full page load.
  const [profile, bannerRes] = await Promise.all([
    getProfile(),
    user && !user.guest ? createClient().rpc('challenge_banner') : null,
  ]);
  const quickSets = !!user && !!profile?.quick_sets; // the set opens by itself with the app
  const account = user ? { id: user.id, guest: user.guest, name: nameOf(user, profile) } : null;
  let prompt: { subjects: PromptSubject[]; current: string[] } | null = null;
  // Once a day, unless the student keeps their subjects or has a study plan, which already says what to do.
  if (profile && !profile.plan_minutes && profile.focus_asked_on !== istDay() && (profile.focus_mode !== 'keep' || !profile.focus_asked_on)) {
    const { data: subs } = await createClient().from('subjects').select('id, name_en, slug, track').order('track', { ascending: false }).order('sort_order');
    prompt = {
      subjects: ((subs ?? []) as { id: string; name_en: string; slug: string; track: string }[]).map((s) => ({ id: s.id, name: s.name_en, track: s.track, icon: subjectStyle(s.slug).icon })),
      current: profile.focus_subjects ?? [],
    };
  }
  // Challenges this student still has to take, shown as a banner at the top.
  const banner = (bannerRes?.data ?? []) as BannerChallenge[];
  return (
    <html lang="en" className={inter.variable} data-scroll-behavior="smooth">
      <body>
        <a href="#main" className="skip-link">Skip to content</a>
        <SiteHeader account={account} signOutAdminAction={signOutAdmin} />
        {banner.length > 0 && <ChallengeBanner items={banner} />}
        <PwaRegister signedIn={!!account} />
        {account && <ReminderWatcher />}
        <PullToRefresh />
        <Motion />
        {prompt && <FocusPrompt subjects={prompt.subjects} current={prompt.current} />}
        {/* With quick sets on, the set opens with the app instead of the one-question popup. */}
        {user && !quickSets && <DailyPopup key={user.id} userId={user.id} language={asLang(profile?.language)} wait={!!prompt} />}
        {user && <QuickSet key={`qs-${user.id}`} userId={user.id} language={asLang(profile?.language)} auto={quickSets && !prompt} every={profile?.quick_set_every ?? 'visit'} />}
        {account && !account.guest && <PushPrompt key={`push-${account.id}`} />}
        <main id="main" tabIndex={-1} className="container">{children}</main>
        <SiteFooter signedIn={!!account && !account.guest} hasNav={!!account} userId={account?.id ?? null} />
      </body>
    </html>
  );
}
