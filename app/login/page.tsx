import Link from 'next/link';
import SubmitButton from '@/components/SubmitButton';
import { sendMagicLink, signInAsGuest, signInWithPassword } from '../actions';

export default function LoginPage({ searchParams }: { searchParams: { error?: string; sent?: string } }) {
  return (
    <div className="auth-wrap" style={{ marginTop: -28 }}>
      <div className="auth-card">
        <span className="brand-mark">CI</span>
        <h1>Sign in to continue</h1>
        <p className="lead">Use your email and password, or get a one-time sign-in link by email.</p>

        {searchParams.sent ? (
          <div className="notice ok">
            Link sent. Open the email on this device and click the button in it.
          </div>
        ) : (
          <form action={signInWithPassword}>
            <label className="field">
              Email address
              <input type="email" name="email" required autoComplete="username" placeholder="you@example.com" />
            </label>
            <label className="field" style={{ marginTop: 12 }}>
              Password
              <input type="password" name="password" autoComplete="current-password" />
            </label>
            <div style={{ marginTop: 14, display: 'grid', gap: 10 }}>
              <SubmitButton className="btn block" pendingText="Please wait…">Sign in</SubmitButton>
              <SubmitButton className="btn secondary block" pendingText="Please wait…" formAction={sendMagicLink} formNoValidate>
                Email me a sign-in link instead
              </SubmitButton>
            </div>
          </form>
        )}

        <div className="divider"><span>or</span></div>
        <form action={signInAsGuest}>
          <SubmitButton className="btn secondary block" pendingText="Opening…">Continue as guest</SubmitButton>
        </form>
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
