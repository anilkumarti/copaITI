'use client';

import Link from '@/components/TapLink';
import { usePathname } from 'next/navigation';
import { BottomNav, Nav } from './Nav';
import StreakBadge from './StreakBadge';
import ChallengeButton from './ChallengeButton';
import { QuickSetButton } from './QuickSet';
import BackButton from './BackButton';
import BrandMark from '@/components/BrandMark';
import './navbar.css';

// Site header and phone tab bar. Hidden during a test so the exam gets the whole screen,
// reduced to the brand on sign-in pages, and switched to admin links inside /admin.
export default function SiteHeader({
  account,
  signOutAdminAction,
}: {
  account: { id: string; guest: boolean; name: string } | null;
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
            <BrandMark />
            <span className="brand-text">COPA ITI Admin</span>
          </Link>
          {!onLogin && (
            <div className="topbar-right">
              <nav aria-label="Admin" className="admin-nav">
                {link('/admin', 'Papers', pathname === '/admin')}
                {link('/admin/questions', 'Questions', pathname.startsWith('/admin/questions'))}
                {link('/admin/new', 'New paper', pathname.startsWith('/admin/new'))}
                {link('/admin/leaderboard', 'Students', pathname.startsWith('/admin/leaderboard'))}
                {link('/admin/flashcards', 'Flashcards', pathname.startsWith('/admin/flashcards'))}
                {link('/admin/hindi', 'Hindi', pathname.startsWith('/admin/hindi'))}
                {link('/admin/pyq', 'PYQ papers', pathname.startsWith('/admin/pyq'))}
                {link('/admin/qb', 'PYQ Bank', pathname.startsWith('/admin/qb'))}
                {link('/admin/sheets', 'Sheets import', pathname.startsWith('/admin/sheets'))}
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

  const ROOTS = ['/', '/dashboard', '/learn', '/practice', '/revise', '/progress'];
  const onLogin = ['/login', '/signup', '/forgot-password', '/reset-password'].some((p) => pathname.startsWith(p));
  if (!account && !onLogin) {
    return (
      <header className="topbar">
        <div className="topbar-inner">
          <Link href="/" className="brand"><BrandMark /><span className="brand-text" translate="no">COPA ITI Prep</span></Link>
          <div className="topbar-right"><Link href="/login" className="signout">Sign in</Link><Link href="/signup" className="signup-btn">Sign up</Link></div>
        </div>
      </header>
    );
  }
  return (
    <>
      <header className="topbar nb">
        <div className="topbar-inner">
          {!onLogin && !ROOTS.includes(pathname) && <BackButton pathname={pathname} />}
          <Link href={account ? '/dashboard' : '/'} className="brand">
            <BrandMark />
            <span className="brand-text" translate="no">COPA ITI Prep</span>
          </Link>
          {!onLogin && <Nav />}
          {!onLogin && (
            <div className="topbar-right">
              {account && <QuickSetButton />}
              {account && <StreakBadge userId={account.id} hidden />}
              {account && !account.guest && <ChallengeButton />}
              <span className="nb-sep" aria-hidden="true" />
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
