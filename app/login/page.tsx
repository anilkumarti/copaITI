import SubmitButton from '@/components/SubmitButton';
import { sendMagicLink, signInAsGuest } from '../actions';

export default function LoginPage({ searchParams }: { searchParams: { error?: string; sent?: string } }) {
  return (
    <div className="auth-wrap" style={{ marginTop: -28 }}>
      <div className="auth-card">
        <span className="brand-mark">CI</span>
        <h1>Sign in to continue</h1>
        <p className="lead">Enter your email and we will send you a secure sign-in link. No password needed.</p>

        {searchParams.sent ? (
          <div className="notice ok">
            Link sent. Open the email on this device and click the button in it.
          </div>
        ) : (
          <form action={sendMagicLink}>
            <label className="field">
              Email address
              <input type="email" name="email" required autoComplete="email" placeholder="you@example.com" />
            </label>
            <SubmitButton className="btn block" pendingText="Sending…">Send sign-in link</SubmitButton>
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
      </div>
    </div>
  );
}
