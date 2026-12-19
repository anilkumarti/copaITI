'use client';

import { useEffect, useRef, useState, useTransition } from 'react';
import { usePathname, useRouter } from 'next/navigation';

const PAGES = ['/dashboard', '/progress', '/leaderboard'];
const THRESHOLD = 72;

// Pull down at the top of Home, Progress or the leaderboard to reload its data without a full page refresh.
export default function PullToRefresh() {
  const pathname = usePathname();
  const router = useRouter();
  const [pull, setPull] = useState(0);
  const [pending, start] = useTransition();
  const startY = useRef<number | null>(null);
  const active = PAGES.some((p) => pathname === p);

  useEffect(() => {
    if (!active) return;
    document.documentElement.classList.add('ptr-on');
    const onStart = (e: TouchEvent) => { startY.current = window.scrollY <= 0 ? e.touches[0].clientY : null; };
    const onMove = (e: TouchEvent) => {
      if (startY.current === null) return;
      const dy = e.touches[0].clientY - startY.current;
      if (dy <= 0) { setPull(0); return; }
      if (window.scrollY > 0) { startY.current = null; setPull(0); return; }
      setPull(Math.min(dy * 0.5, 96));
    };
    const onEnd = () => {
      const was = startY.current !== null;
      startY.current = null;
      setPull((p) => {
        if (was && p >= THRESHOLD / 2) start(() => router.refresh());
        return 0;
      });
    };
    window.addEventListener('touchstart', onStart, { passive: true });
    window.addEventListener('touchmove', onMove, { passive: true });
    window.addEventListener('touchend', onEnd);
    window.addEventListener('touchcancel', onEnd);
    return () => {
      document.documentElement.classList.remove('ptr-on');
      window.removeEventListener('touchstart', onStart);
      window.removeEventListener('touchmove', onMove);
      window.removeEventListener('touchend', onEnd);
      window.removeEventListener('touchcancel', onEnd);
    };
  }, [active, router]);

  if (!active || (pull === 0 && !pending)) return null;
  const ready = pull >= THRESHOLD / 2;
  return (
    <div className="ptr" style={{ transform: `translate(-50%, ${pending ? 56 : pull}px)` }} role="status" aria-label={pending ? 'Refreshing' : ready ? 'Release to refresh' : 'Pull to refresh'}>
      <svg className={pending ? 'ptr-spin' : ''} style={{ transform: pending ? undefined : `rotate(${pull * 3}deg)` }} width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 12a8 8 0 11-2.3-5.7" /><path d="M20 4v5h-5" /></svg>
    </div>
  );
}
