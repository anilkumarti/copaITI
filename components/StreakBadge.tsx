'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { browserClient } from '@/lib/supabase/lazy';
import Icon from '@/components/Icon';
import { nextToastSlot } from '@/lib/toastQueue';

type Streak = { day: string; current: number; best: number };

// Shows the daily visit streak. The first visit of each day records it, pops the badge and shows a short toast.
// Later pages the same day read it from this browser, so the server is called once a day.
// The user comes from the server-rendered page, so no sign-in check is made from the browser.
// With hidden, it only records the visit and shows the once-a-day toast; the count lives on Profile and the leaderboard.
export default function StreakBadge({ userId, hidden = false }: { userId: string; hidden?: boolean }) {
  const pathname = usePathname();
  const [streak, setStreak] = useState<Streak | null>(null);
  const [pop, setPop] = useState(false);
  const [toast, setToast] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (cancelled) return;
      const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
      const key = `copa:streak:${userId}`;
      try {
        const cached = JSON.parse(window.localStorage.getItem(key) ?? 'null') as Streak | null;
        if (cached?.day === today) {
          setStreak(cached);
          return;
        }
      } catch {
        // Storage may be blocked; the server call below still works.
      }

      const { data, error } = await (await browserClient()).rpc('touch_streak');
      const row = Array.isArray(data) ? data[0] : data;
      if (error || !row || cancelled) return;
      const next = { day: today, current: row.current_streak as number, best: row.best_streak as number };
      setStreak(next);
      try {
        window.localStorage.setItem(key, JSON.stringify(next));
      } catch {
        // ignore
      }
      if (row.is_new_day) {
        setPop(true);
        window.setTimeout(() => {
          setToast(true);
          window.setTimeout(() => setToast(false), 4500);
        }, nextToastSlot(4500));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [pathname, userId]);

  if (!streak) return null;
  const label = `${streak.current}-day streak. Best: ${streak.best} days.`;
  return (
    <>
      {!hidden && (
        <span className={`streak-badge${pop ? ' pop' : ''}`} title={label} aria-label={label}>
          <Icon name="flame" size={16} filled /> {streak.current}
        </span>
      )}
      {toast && (
        <div className="streak-toast" role="status">
          {streak.current === 1
            ? 'Streak started. Come back tomorrow to keep it going.'
            : `Day ${streak.current} in a row. Best so far: ${streak.best}.`}
        </div>
      )}
    </>
  );
}
