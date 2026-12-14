'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { createClient } from '@/lib/supabase/browser';
import Icon from '@/components/Icon';

type Streak = { day: string; current: number; best: number };

// Shows the daily visit streak. The first visit of each day records it, pops the badge and shows a short toast.
// Later pages the same day read it from this browser, so the server is called once a day.
export default function StreakBadge() {
  const pathname = usePathname();
  const supabase = useMemo(() => createClient(), []);
  const [streak, setStreak] = useState<Streak | null>(null);
  const [pop, setPop] = useState(false);
  const [toast, setToast] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user || cancelled) return;

      const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
      const key = `copa:streak:${user.id}`;
      try {
        const cached = JSON.parse(window.localStorage.getItem(key) ?? 'null') as Streak | null;
        if (cached?.day === today) {
          setStreak(cached);
          return;
        }
      } catch {
        // Storage may be blocked; the server call below still works.
      }

      const { data, error } = await supabase.rpc('touch_streak');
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
        setToast(true);
        window.setTimeout(() => setToast(false), 4500);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [pathname, supabase]);

  if (!streak) return null;
  const label = `${streak.current}-day streak. Best: ${streak.best} days.`;
  return (
    <>
      <span className={`streak-badge${pop ? ' pop' : ''}`} title={label} aria-label={label}>
        <Icon name="flame" size={16} filled /> {streak.current}
      </span>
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
