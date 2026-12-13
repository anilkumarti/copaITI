'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BottomNav, Nav } from './Nav';

// Site header and phone tab bar. Hidden during a test so the exam gets the whole screen,
// and reduced to the brand on the sign-in page.
export default function SiteHeader({ signOutAction }: { signOutAction: () => Promise<void> }) {
  const pathname = usePathname();
  if (pathname.startsWith('/test/')) return null;
  const onLogin = pathname.startsWith('/login');

  return (
    <>
      <header className="topbar">
        <div className="topbar-inner">
          <Link href={onLogin ? '/login' : '/dashboard'} className="brand">
            <span className="brand-mark">CI</span>
            <span className="brand-text">COPA ITI Prep</span>
          </Link>
          {!onLogin && (
            <div className="topbar-right">
              <Nav />
              <form action={signOutAction}>
                <button type="submit" className="signout">Sign out</button>
              </form>
            </div>
          )}
        </div>
      </header>
      {!onLogin && <BottomNav />}
    </>
  );
}
