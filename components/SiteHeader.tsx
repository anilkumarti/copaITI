'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BottomNav, Nav } from './Nav';
import StreakBadge from './StreakBadge';

// Site header and phone tab bar. Hidden during a test so the exam gets the whole screen,
// reduced to the brand on sign-in pages, and switched to admin links inside /admin.
export default function SiteHeader({
  signOutAction,
  signOutAdminAction,
}: {
  signOutAction: () => Promise<void>;
  signOutAdminAction: () => Promise<void>;
}) {
  const pathname = usePathname();
  if (pathname.startsWith('/test/')) return null;

  if (pathname.startsWith('/admin')) {
    const onLogin = pathname.startsWith('/admin/login');
    const link = (href: string, label: string, active: boolean) => (
      <Link href={href} className={`nav-link${active ? ' active' : ''}`}>{label}</Link>
    );
    return (
      <header className="topbar admin">
        <div className="topbar-inner">
          <Link href={onLogin ? '/admin/login' : '/admin'} className="brand">
            <span className="brand-mark">CI</span>
            <span className="brand-text">COPA ITI Admin</span>
          </Link>
          {!onLogin && (
            <div className="topbar-right">
              <nav aria-label="Admin" className="admin-nav">
                {link('/admin', 'Papers', pathname === '/admin')}
                {link('/admin/new', 'New paper', pathname.startsWith('/admin/new'))}
              </nav>
              <form action={signOutAdminAction}>
                <button type="submit" className="signout">Sign out</button>
              </form>
            </div>
          )}
        </div>
      </header>
    );
  }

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
              <StreakBadge />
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
