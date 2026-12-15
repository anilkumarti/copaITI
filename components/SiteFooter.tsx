'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { createClient } from '@/lib/supabase/browser';

const SHOW_VISITORS_FROM = 100; // a small number looks worse than none

// Live "online now" count (Supabase Realtime presence) and total unique visitors.
// Not shown on the test screen or the admin area. Live counts only load for signed-in students.

export default function SiteFooter({ signedIn = false, hasNav = false }: { signedIn?: boolean; hasNav?: boolean }) {
  const pathname = usePathname();
  const hidden = pathname.startsWith('/test/') || pathname.startsWith('/admin');
  const supabase = useMemo(() => createClient(), []);
  const [online, setOnline] = useState(0);
  const [visitors, setVisitors] = useState<number | null>(null);

  useEffect(() => {
    if (hidden) return;
    let cancelled = false;
    let cleanup: (() => void) | undefined;
    (async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user || cancelled) return;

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
    })();
    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, [hidden, supabase]);

  if (hidden) return null;
  const showVisitors = visitors !== null && visitors >= SHOW_VISITORS_FROM;
  return (
    <footer className={`site-footer${hasNav ? ' with-nav' : ''}`}>
      <div className="foot-grid">
        <div className="foot-brand">
          <div className="foot-logo"><span className="brand-mark">CI</span> COPA ITI Prep</div>
          <p>Free practice papers, mock tests and daily AI revision points for the MP ITI Training Officer (COPA) recruitment exam.</p>
        </div>
        <nav className="foot-col" aria-label="Footer">
          <h3>{signedIn ? 'Quick links' : 'Get started'}</h3>
          {signedIn ? (
            <>
              <Link href="/dashboard">Dashboard</Link>
              <Link href="/practice">Practice papers</Link>
              <Link href="/notes">Exam notes</Link>
              <Link href="/archive">Test archive</Link>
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
        <div className="foot-col">
          <h3>How it helps</h3>
          <span>Topic-wise and mixed papers</span>
          <span>Timed exam mode, 72 s a question</span>
          <span>Weak-topic tracking and daily goals</span>
          <span>Mistake review with explanations</span>
        </div>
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
