'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { ComponentProps } from 'react';

// A Link that loads its page ahead only when the student is about to open it (pointer over it, finger down,
// or keyboard focus), instead of as soon as it scrolls into view. Menus and Home show many links at once,
// and loading every one of them in the background slowed the page that was opening on phones.
export default function TapLink({ prefetch, onPointerEnter, onTouchStart, onFocus, ...props }: ComponentProps<typeof Link>) {
  const router = useRouter();
  const ahead = () => {
    if (prefetch === false || typeof props.href !== 'string' || !props.href.startsWith('/')) return;
    router.prefetch(props.href);
  };
  return (
    <Link
      {...props}
      prefetch={false}
      onPointerEnter={(e) => { ahead(); onPointerEnter?.(e); }}
      onTouchStart={(e) => { ahead(); onTouchStart?.(e); }}
      onFocus={(e) => { ahead(); onFocus?.(e); }}
    />
  );
}
