import Link from 'next/link';
import PasswordInput from '@/components/PasswordInput';
import SubmitButton from '@/components/SubmitButton';
import { createClient } from '@/lib/supabase/server';
import { signInAsGuest, signInWithPassword } from '../actions';

export default async function LoginPage({ searchParams }: { searchParams: { error?: string } }) {
  const {
    data: { user },
  } = await createClient().auth.getUser();
  const isGuest = !!user?.is_anonymous;

  return (
    <div className="auth-wrap" style={{ marginTop: -28 }}>
      <div className="auth-card">
        <span className="brand-mark">CI</span>
        <h1>Sign in to continue</h1>
        <p className="lead">Use your email and password.</p>

        {isGuest && (
          <div className="notice info">
            You are using a guest session. <Link href="/signup">Sign up</Link> to keep your results under your email.
            Signing in to another account leaves guest results behind.
          </div>
        )}

        <form action={signInWithPassword}>
          <label className="field">
            Email address
            <input type="email" name="email" required autoComplete="username" placeholder="you@example.com" />
          </label>
          <label className="field" style={{ marginTop: 12 }}>
            Password
            <PasswordInput name="password" required autoComplete="current-password" />
          </label>
          <div style={{ marginTop: 14, display: 'grid', gap: 10 }}>
            <SubmitButton className="btn block" pendingText="Please wait…">Sign in</SubmitButton>
          </div>
        </form>
        <p className="muted" style={{ textAlign: 'center', margin: '12px 0 0', fontSize: '0.9rem' }}>
          <Link href="/forgot-password">Forgot password?</Link> · New here? <Link href="/signup">Create an account</Link>
        </p>

        {isGuest ? (
          <p className="muted" style={{ textAlign: 'center', margin: '14px 0 0' }}><Link href="/dashboard">Back to the dashboard</Link></p>
        ) : (
          <>
            <div className="divider"><span>or</span></div>
            <form action={signInAsGuest}>
              <SubmitButton className="btn secondary block" pendingText="Opening…">Continue as guest</SubmitButton>
            </form>
          </>
        )}
        <p className="muted" style={{ fontSize: '0.82rem', margin: '10px 0 0', textAlign: 'center' }}>
          No email needed. Guest progress stays on this browser and is lost if you sign out or clear data.
        </p>

        {searchParams.error && <div className="notice error" style={{ marginTop: 14, marginBottom: 0 }}>{searchParams.error}</div>}

        <div className="divider"><span>staff</span></div>
        <Link href="/admin/login" className="btn ghost block">Admin login</Link>
      </div>
    </div>
  );
}
