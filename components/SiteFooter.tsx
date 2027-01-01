'use client';

import Link from '@/components/TapLink';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { afterLoad } from '@/lib/afterLoad';
import { browserClient } from '@/lib/supabase/lazy';
import BrandMark from '@/components/BrandMark';

const SHOW_VISITORS_FROM = 100; // a small number looks worse than none

// Live "online now" count (Supabase Realtime presence) and total unique visitors.
// Not shown on the test screen or the admin area. Live counts only load for signed-in students.

export default function SiteFooter({ signedIn = false, hasNav = false, userId = null }: { signedIn?: boolean; hasNav?: boolean; userId?: string | null }) {
  const pathname = usePathname();
  const hidden = pathname.startsWith('/test/') || pathname.startsWith('/admin');
  const [online, setOnline] = useState(0);
  const [visitors, setVisitors] = useState<number | null>(null);

  useEffect(() => {
    if (hidden || !userId) return;
    let cancelled = false;
    let cleanup: (() => void) | undefined;
    // The "online now" count opens a live connection: start it only once the page is up and quiet.
    const stop = afterLoad(() => void (async () => {
      const supabase = await browserClient();
      if (cancelled) return;
      const channel = supabase.channel('online', { config: { presence: { key: crypto.randomUUID() } } });
      channel
        .on('presence', { event: 'sync' }, () => setOnline(Object.keys(channel.presenceState()).length))
        .subscribe(async (status) => {
          if (status === 'SUBSCRIBED') await channel.track({ at: Date.now() });
        });
      cleanup = () => void supabase.removeChannel(channel);
      if (cancelled) cleanup();

      const { data } = await supabase.rpc('site_stats');
      const row = Array.isArray(data) ? data[0] : data;
      if (!cancelled && row) setVisitors(row.total_visitors as number);
    })(), 1500);
    return () => {
      cancelled = true;
      stop();
      cleanup?.();
    };
  }, [hidden, userId]);

  if (hidden) return null;
  const showVisitors = visitors !== null && visitors >= SHOW_VISITORS_FROM;
  return (
    <footer className={`site-footer${hasNav ? ' with-nav' : ''}`}>
      <div className="foot-grid">
        <div className="foot-brand">
          <div className="foot-logo"><BrandMark /> COPA ITI Prep</div>
          <p>Free practice papers, full mocks, notes and daily revision for the MP ITI Training Officer (COPA) recruitment exam.</p>
        </div>
        <nav className="foot-col" aria-label="Footer">
          <h3>{signedIn ? 'Quick links' : 'Get started'}</h3>
          {signedIn ? (
            <>
              <Link href="/learn">Topics and notes</Link>
              <Link href="/practice">Practice papers</Link>
              <Link href="/syllabus">Syllabus tracker</Link>
              <Link href="/progress">Your progress</Link>
              <Link href="/profile">Your profile</Link>
            </>
          ) : (
            <>
              <Link href="/login">Sign in</Link>
              <Link href="/signup">Create a free account</Link>
              <Link href="/forgot-password">Forgot password</Link>
            </>
          )}
        </nav>
        {/* A pitch for visitors; signed-in students already know, so their footer stays short. */}
        {!signedIn && pathname !== '/' && <div className="foot-col">
          <h3>How it helps</h3>
          <span>Full mocks: 100 questions in 2 hours</span>
          <span>Notes, cards and a quiz for every topic</span>
          <span>Revision that brings back what you missed</span>
          <span>An explanation for every question</span>
        </div>}
      </div>
      <div className="foot-bottom">
        <div className="foot-stats">
          {online > 0 && <span className="live"><span className="dot" aria-hidden="true" /> {online} online now</span>}
          {showVisitors && <span>{visitors!.toLocaleString('en-IN')} visitors so far</span>}
        </div>
        <div className="foot-note">
          Practice material for exam preparation. This is not an official exam website; always check the official notice for dates and syllabus.
          <span> © {new Date().getFullYear()} COPA ITI Prep</span>
        </div>
      </div>
    </footer>
  );
}
