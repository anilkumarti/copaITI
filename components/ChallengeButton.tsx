'use client';

import Link from '@/components/TapLink';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import Icon from '@/components/Icon';
import { quickChallengeInfo } from '@/app/challenges/actions';

// Top bar: opens the Challenges page, with the number of challenges waiting for this student.
export default function ChallengeButton() {
  const path = usePathname();
  const [waiting, setWaiting] = useState(0);
  useEffect(() => {
    let alive = true;
    quickChallengeInfo().then((i) => { if (alive) setWaiting(i.waiting); }, () => {});
    return () => { alive = false; };
  }, [path]);

  const here = path === '/challenges' || path?.startsWith('/challenges/');
  const label = waiting ? `Challenges. ${waiting} waiting for you.` : 'Challenge a friend';
  return (
    <Link href="/challenges" className="streak-badge ch-btn" aria-label={label} title={label} aria-current={here ? 'page' : undefined}>
      <Icon name="swords" size={16} /><span className="ch-btn-text">Challenge</span>
      {!!waiting && <span className="ch-btn-dot" aria-hidden="true">{waiting}</span>}
    </Link>
  );
}
