'use client';

import { useRouter } from 'next/navigation';

// Where "back" goes when there is no browser history to return to (page opened directly or in a new tab).
function parentOf(path: string): string {
  if (path.startsWith('/result/')) return '/progress';
  if (path.startsWith('/practice/paper/') || /^\/practice\/[^/]+$/.test(path)) return '/practice';
  if (/^\/(notes|syllabus)$/.test(path)) return '/learn';
  if (path.startsWith('/notes/')) return '/notes';
  if (/^\/(flashcards|drills|cheatsheet|saved)$/.test(path)) return '/revise';
  if (path === '/plan') return '/dashboard';
  if (path === '/leaderboard') return '/progress';
  if (path.startsWith('/admin/leaderboard/')) return '/admin/leaderboard';
  if (path.startsWith('/admin/')) return '/admin';
  const parts = path.split('/').filter(Boolean);
  return parts.length > 1 ? `/${parts.slice(0, -1).join('/')}` : '/dashboard';
}

export default function BackButton({ pathname, admin = false }: { pathname: string; admin?: boolean }) {
  const router = useRouter();
  const go = () => {
    if (typeof window !== 'undefined' && window.history.length > 1) router.back();
    else router.push(parentOf(pathname));
  };
  return (
    <button type="button" className={`back-btn${admin ? ' admin' : ''}`} onClick={go} aria-label="Go back" title="Back">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M19 12H5" /><path d="M11 6l-6 6 6 6" />
      </svg>
    </button>
  );
}
