'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const items = [
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/practice', label: 'Practice' },
  { href: '/archive', label: 'Archive' },
];

// Top navigation with the current section highlighted.
export default function Nav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Main">
      {items.map((item) => {
        const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
        return (
          <Link key={item.href} href={item.href} className={`nav-link${active ? ' active' : ''}`}>
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
