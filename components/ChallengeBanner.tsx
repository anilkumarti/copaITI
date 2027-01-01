'use client';

import Link from '@/components/TapLink';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import SubmitButton from '@/components/SubmitButton';
import { acceptAndStart } from '@/app/challenges/actions';

export type BannerChallenge = {
  id: string; kind: string; title: string; questions: number; duration_sec: number; status: string; started: boolean;
  from: { name: string } | null; target: { score: number; max: number } | null;
};

const KEY = 'ch-banner-later';

// A challenge waiting for this student, at the top of every page except while a test is open.
// "Later" hides it for this visit; it comes back next time the app is opened.
export default function ChallengeBanner({ items }: { items: BannerChallenge[] }) {
  const path = usePathname();
  const [hidden, setHidden] = useState<string[]>([]);
  useEffect(() => {
    try { setHidden(JSON.parse(sessionStorage.getItem(KEY) ?? '[]')); } catch { /* private mode */ }
  }, []);

  const shown = items.filter((c) => !hidden.includes(c.id) && path !== `/challenges/${c.id}`);
  if (!shown.length || path?.startsWith('/test/')) return null;
  const c = shown[0];
  const who = c.from?.name ?? 'A friend';
  const later = () => {
    const next = [...hidden, c.id];
    setHidden(next);
    try { sessionStorage.setItem(KEY, JSON.stringify(next)); } catch { /* private mode */ }
  };

  return (
    <div className="ch-banner" role="region" aria-label="Challenge">
      <div className="container ch-banner-in">
        <span className="ch-banner-icon" aria-hidden="true">🏆</span>
        <Link href={`/challenges/${c.id}`} className="ch-banner-text">
          <b>{who} challenged you{c.target ? <> to beat <span className="ch-banner-score">{c.target.score}/{c.target.max}</span></> : ''}</b>
          <span>{c.title} · {c.questions} questions · {Math.round(c.duration_sec / 60)} min{c.target ? ' · the same questions they took' : ''}</span>
        </Link>
        <div className="ch-banner-actions">
          <form action={acceptAndStart}>
            <input type="hidden" name="id" value={c.id} />
            <SubmitButton className="btn ch-banner-go" pendingText="Opening…">{c.started ? 'Continue' : 'Accept & start'}</SubmitButton>
          </form>
          <Link href={`/challenges/${c.id}`} className="ch-banner-link">Details</Link>
          <button type="button" className="ch-banner-later" onClick={later}>Later</button>
        </div>
        {shown.length > 1 && <Link href="/challenges?tab=received" className="ch-banner-more">+{shown.length - 1} more</Link>}
      </div>
    </div>
  );
}
