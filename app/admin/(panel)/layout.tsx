import type { ReactNode } from 'react';
import Link from 'next/link';
import { missingUpdates } from '@/lib/dbUpdates';
import { serverKeyFingerprint } from '@/lib/serverKey';
import { getProfile, getSessionUser } from '@/lib/session';
import { createClient } from '@/lib/supabase/server';
import { signOutAdmin } from '../actions';
import BrandMark from '@/components/BrandMark';

export const metadata = { title: { default: 'Admin', template: '%s · COPA ITI Admin' } };

// Every admin page sits behind this check. The database enforces it again on every write.
export default async function AdminPanelLayout({ children }: { children: ReactNode }) {
  const [user, profile] = await Promise.all([getSessionUser(), getProfile()]);

  if (profile?.role !== 'admin') {
    return (
      <div className="auth-wrap" style={{ marginTop: -28 }}>
        <div className="auth-card">
          <BrandMark />
          <h1>No admin access</h1>
          <p className="lead">
            {user?.guest ? 'Guest sessions cannot open the admin area.' : 'This account is not an admin.'} Ask the site owner to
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

  // The database keeps the fingerprint of this server's key, so it can tell the website from a student calling it directly.
  const key = serverKeyFingerprint();
  const [missing] = await Promise.all([
    missingUpdates(),
    key ? createClient().rpc('admin_sync_server_key', { p_hash: key }) : null,
  ]);
  return (
    <>
      {missing.length > 0 && (
        <div className="notice error" role="alert">
          The database has not had {missing.length === 1 ? 'an update' : 'updates'} this version of the app needs: <b>{missing.join(', ')}</b>.
          Run {missing.length === 1 ? 'that file' : 'those files, in order,'} from <code>supabase/migrations</code> in the Supabase SQL editor.
        </div>
      )}
      {children}
    </>
  );
}
