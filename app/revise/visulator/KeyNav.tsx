'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

// ← and → move to the previous and next photo, unless the student is typing or a picture is open full screen.
export default function KeyNav({ prev, next }: { prev: string; next: string }) {
  const router = useRouter();
  useEffect(() => {
    router.prefetch(next);
    const on = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      const t = e.target as HTMLElement | null;
      if (t?.closest('input, textarea, select, [contenteditable], [role=dialog]') || document.querySelector('[role=dialog]')) return;
      if (e.key === 'ArrowRight') router.push(next);
      if (e.key === 'ArrowLeft') router.push(prev);
    };
    window.addEventListener('keydown', on);
    return () => window.removeEventListener('keydown', on);
  }, [router, prev, next]);
  return null;
}
