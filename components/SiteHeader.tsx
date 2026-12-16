'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BottomNav, Nav } from './Nav';
import { CoachButton } from './coach/CoachProvider';
import StreakBadge from './StreakBadge';
import NoticesBell from './NoticesBell';
import BackButton from './BackButton';

// Site header and phone tab bar. Hidden during a test so the exam gets the whole screen,
// reduced to the brand on sign-in pages, and switched to admin links inside /admin.
export default function SiteHeader({
  account,
  signOutAdminAction,
}: {
  account: { guest: boolean; name: string } | null;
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
          {!onLogin && pathname !== '/admin' && <BackButton pathname={pathname} admin />}
          <Link href={onLogin ? '/admin/login' : '/admin'} className="brand">
            <span className="brand-mark">CI</span>
            <span className="brand-text">COPA ITI Admin</span>
          </Link>
          {!onLogin && (
            <div className="topbar-right">
              <nav aria-label="Admin" className="admin-nav">
                {link('/admin', 'Papers', pathname === '/admin')}
                {link('/admin/questions', 'Questions', pathname.startsWith('/admin/questions'))}
                {link('/admin/new', 'New paper', pathname.startsWith('/admin/new'))}
                {link('/admin/leaderboard', 'Students', pathname.startsWith('/admin/leaderboard'))}
                {link('/admin/syllabus', 'Syllabus', pathname.startsWith('/admin/syllabus'))}
                {link('/admin/notes', 'Notes', pathname.startsWith('/admin/notes'))}
                {link('/admin/announcements', 'Announcements', pathname.startsWith('/admin/announcements'))}
                {link('/admin/users', 'Users', pathname.startsWith('/admin/users'))}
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

  const ROOTS = ['/', '/dashboard', '/practice', '/syllabus', '/notes', '/archive', '/drills', '/leaderboard', '/more'];
  const onLogin = ['/login', '/signup', '/forgot-password', '/reset-password'].some((p) => pathname.startsWith(p));
  return (
    <>
      <header className="topbar">
        <div className="topbar-inner">
          {!onLogin && !ROOTS.includes(pathname) && <BackButton pathname={pathname} />}
          <Link href={onLogin ? '/login' : '/dashboard'} className="brand">
            <span className="brand-mark">CI</span>
            <span className="brand-text" translate="no">COPA ITI Prep</span>
          </Link>
          {!onLogin && (
            <div className="topbar-right">
              <StreakBadge />
              {account && !account.guest && <NoticesBell />}
              {account && <CoachButton />}
              <Nav />
              {account?.guest ? (
                <>
                  <Link href="/login" className="signout">Sign in</Link>
                  <Link href="/signup" className="signup-btn">Sign up</Link>
                </>
              ) : account ? (
                <Link href="/profile" className="profile-chip" aria-label="Your profile" title="Your profile">
                  <span className="avatar">{account.name.trim().charAt(0).toUpperCase() || '?'}</span>
                  <span className="profile-name">{account.name}</span>
                </Link>
              ) : null}
            </div>
          )}
        </div>
      </header>
      {!onLogin && <BottomNav />}
    </>
  );
}
