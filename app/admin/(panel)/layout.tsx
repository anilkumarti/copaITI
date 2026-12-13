import type { ReactNode } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { signOutAdmin } from '../actions';

// Every admin page sits behind this check. The database enforces it again on every write.
export default async function AdminPanelLayout({ children }: { children: ReactNode }) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { data: profile } = user
    ? await supabase.from('profiles').select('role').eq('id', user.id).maybeSingle()
    : { data: null };

  if (profile?.role !== 'admin') {
    return (
      <div className="auth-wrap" style={{ marginTop: -28 }}>
        <div className="auth-card">
          <span className="brand-mark">CI</span>
          <h1>No admin access</h1>
          <p className="lead">
            {user?.is_anonymous ? 'Guest sessions cannot open the admin area.' : 'This account is not an admin.'} Ask the site owner to
            grant your account the admin role, or sign in with a different account.
          </p>
          <form action={signOutAdmin}>
            <button className="btn block" type="submit">Sign in with another account</button>
          </form>
          <p style={{ textAlign: 'center', margin: '14px 0 0', fontSize: '0.9rem' }}>
            <Link href="/dashboard">Back to the student app</Link>
          </p>
        </div>
      </div>
    );
  }
  return <>{children}</>;
}
