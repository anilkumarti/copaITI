'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { readBest } from './VIBest';

// The right-hand side of the VI Challenge card: locked until the Daily challenge is done, then a start
// button, then today's score (kept in this browser).
export default function VIChallengeStatus({ day, unlocked }: { day: string; unlocked: boolean }) {
  const [score, setScore] = useState<number | null>(null);
  useEffect(() => {
    const s = readBest()[`vi-challenge-${day}`];
    if (typeof s === 'number') setScore(s);
  }, [day]);

  if (!unlocked) {
    return (
      <div className="vin-daily-action">
        <span className="vin-daily-state">Opens after today&apos;s Daily challenge</span>
        <Link href="/learn/vinotes/challenge" className="btn secondary">See how it works</Link>
      </div>
    );
  }
  if (score !== null) {
    return (
      <div className="vin-daily-action">
        <span className={`vin-daily-state done ${score >= 80 ? 'good' : score >= 50 ? 'mid' : 'low'}`}>✓ Done today · {score}%</span>
        <Link href="/learn/vinotes/challenge" className="btn secondary">Try it again</Link>
      </div>
    );
  }
  return (
    <div className="vin-daily-action">
      <span className="vin-daily-state ready">Ready for you</span>
      <Link href="/learn/vinotes/challenge" className="btn">Start today&apos;s challenge</Link>
    </div>
  );
}
