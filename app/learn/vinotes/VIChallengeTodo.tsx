'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { readBest } from './VIBest';

// The VI Challenge line in Home's "Today" list. Its score is kept in this browser, so the tick is set here.
export default function VIChallengeTodo({ day, size }: { day: string; size: number }) {
  const [score, setScore] = useState<number | null>(null);
  useEffect(() => {
    const s = readBest()[`vi-challenge-${day}`];
    if (typeof s === 'number') setScore(s);
  }, [day]);
  const done = score !== null;
  return (
    <li className={done ? 'done' : ''}>
      <i aria-hidden="true">{done ? '✓' : ''}</i>
      <div>
        <Link href="/learn/vinotes/challenge" className="todo-link">VI Challenge</Link>
        <small>{done ? `Done today · ${score}%` : `${size} VInotes questions on what you are studying`}</small>
      </div>
    </li>
  );
}
