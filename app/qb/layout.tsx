import type { ReactNode } from 'react';
import '@/app/qb/qb.css';

// Loads the PYQ Bank styles for these pages only.
export default function QbLayout({ children }: { children: ReactNode }) {
  return children;
}
