'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { createClient } from '@/lib/supabase/browser';

const SHOW_VISITORS_FROM = 100; // a small number looks worse than none

// Live "online now" count (Supabase Realtime presence) and total unique visitors.
// Not shown on the test screen, the admin area or the sign-in pages.
const AUTH_PAGES = ['/login', '/signup', '/forgot-password', '/reset-password'];

export default function SiteFooter() {
  const pathname = usePathname();
  const hidden = pathname.startsWith('/test/') || pathname.startsWith('/admin') || AUTH_PAGES.some((p) => pathname.startsWith(p));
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
    <footer className="site-footer">
      {online > 0 && (
        <span className="live"><span className="dot" aria-hidden="true" /> {online} online now</span>
      )}
      {showVisitors && <span>{visitors!.toLocaleString('en-IN')} visitors so far</span>}
      <span>COPA ITI Prep</span>
    </footer>
  );
}
