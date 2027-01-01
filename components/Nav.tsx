'use client';

import type { FocusEvent as ReactFocusEvent, PointerEvent as ReactPointerEvent, ReactNode } from 'react';
import Link from '@/components/TapLink';
import { usePathname, useRouter } from 'next/navigation';

// The same six places on every screen size. `also` lists pages that belong under an item.
const items: { href: string; label: string; also: string[]; icon: ReactNode }[] = [
  {
    href: '/dashboard',
    label: 'Home',
    also: [],
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M3 11l9-8 9 8" /><path d="M5 10v10h14V10" />
      </svg>
    ),
  },
  {
    href: '/learn',
    label: 'Learn',
    also: ['/notes', '/syllabus'],
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2z" /><path d="M4 19V5" />
      </svg>
    ),
  },
  {
    href: '/practice',
    label: 'Practice',
    also: ['/challenges'],
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M6 3h9l4 4v14H6z" /><path d="M9 13l2 2 4-4" />
      </svg>
    ),
  },
  {
    href: '/qb',
    label: 'PYQ Bank',
    also: [],
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M7 3h10v18H7z" /><path d="M4 6v15h10" /><path d="M10 8h4M10 12h4" />
      </svg>
    ),
  },
  {
    href: '/revise',
    label: 'Revise',
    also: ['/flashcards', '/drills', '/cheatsheet', '/saved'],
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4 12a8 8 0 0114-5l2 2" /><path d="M20 4v5h-5" /><path d="M20 12a8 8 0 01-14 5l-2-2" /><path d="M4 20v-5h5" />
      </svg>
    ),
  },
  {
    href: '/progress',
    label: 'Progress',
    also: ['/result', '/leaderboard'],
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4 20V4M4 20h16" /><path d="M8 16l4-5 3 3 5-7" />
      </svg>
    ),
  },
];

// With a mouse or keyboard, a menu link fetches its page's data when the pointer rests on it or it gets focus,
// so the click opens the page at once. Done on intent rather than for all six links on every page, which would
// build six pages on the server each time. Not on touch: a tap comes too soon after, and the page outline shows instantly.
function useWarm() {
  const router = useRouter();
  const go = (href: string) => router.prefetch(href, { kind: 'full' });
  return (href: string) => ({
    onPointerEnter: (e: ReactPointerEvent) => { if (e.pointerType === 'mouse') go(href); },
    onFocus: (e: ReactFocusEvent<HTMLAnchorElement>) => { if (e.currentTarget.matches(':focus-visible')) go(href); },
  });
}

const isActive = (pathname: string, item: (typeof items)[number]) => [item.href, ...item.also].some((p) => pathname === p || pathname.startsWith(`${p}/`));

// Links in the top bar (tablet and laptop).
export function Nav() {
  const pathname = usePathname();
  const warm = useWarm();
  return (
    <nav aria-label="Main" className="nav-top">
      {items.map((item) => {
        const active = isActive(pathname, item);
        return <Link key={item.href} href={item.href} {...warm(item.href)} className={`nav-link${active ? ' active' : ''}`} aria-current={active ? 'page' : undefined}><span className="nb-ico">{item.icon}</span>{item.label}</Link>;
      })}
    </nav>
  );
}

// Tab bar fixed to the bottom of the screen on phones.
export function BottomNav() {
  const pathname = usePathname();
  const warm = useWarm();
  return (
    <nav aria-label="Main" className="bottom-nav">
      {items.map((item) => {
        const active = isActive(pathname, item);
        return (
          <Link key={item.href} href={item.href} {...warm(item.href)} className={active ? 'active' : ''} aria-current={active ? 'page' : undefined}>
            {item.icon}
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
