import type { Metadata } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';
import Nav from '@/components/Nav';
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
          <div className="topbar-inner">
            <Link href="/dashboard" className="brand">
              <span className="brand-mark">CI</span>
              <span>COPA ITI Prep</span>
            </Link>
            <div className="topbar-right">
              <Nav />
              <form action={signOut}>
                <button type="submit" className="signout">Sign out</button>
              </form>
            </div>
          </div>
        </header>
        <main className="container">{children}</main>
      </body>
    </html>
  );
}
