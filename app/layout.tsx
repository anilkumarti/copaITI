import type { Metadata } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { signOut } from './actions';
import './globals.css';

export const metadata: Metadata = {
  title: 'COPA ITI Prep',
  description: 'Practice and mock tests for MP ITI Training Officer (COPA).',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="topbar">
          <Link href="/dashboard" className="brand">COPA ITI Prep</Link>
          <nav>
            <Link href="/dashboard">Dashboard</Link>
            <Link href="/practice">Practice</Link>
            <Link href="/archive">Archive</Link>
            <form action={signOut}>
              <button type="submit" className="link-button">Sign out</button>
            </form>
          </nav>
        </header>
        <main className="container">{children}</main>
      </body>
    </html>
  );
}
