import SubmitButton from '@/components/SubmitButton';
import { sendAdminLink, signInAdminWithPassword } from '../actions';

export default function AdminLoginPage({ searchParams }: { searchParams: { error?: string; sent?: string } }) {
  return (
    <div className="auth-wrap" style={{ marginTop: -28 }}>
      <div className="auth-card">
        <span className="brand-mark">CI</span>
        <span className="badge exam" style={{ marginBottom: 10 }}>Admin</span>
        <h1>Admin sign in</h1>
        <p className="lead">For question-bank managers only.</p>

        <form action={signInAdminWithPassword}>
          <label className="field">
            Admin email
            <input type="email" name="email" required autoComplete="username" placeholder="admin@example.com" />
          </label>
          <label className="field" style={{ marginTop: 12 }}>
            Password
            <input type="password" name="password" required autoComplete="current-password" />
          </label>
          <div style={{ marginTop: 14 }}>
            <SubmitButton className="btn block" pendingText="Signing in…">Sign in</SubmitButton>
          </div>
        </form>

        <div className="divider"><span>or use an email link</span></div>

        {searchParams.sent ? (
          <div className="notice ok">Link sent. Open the email in this browser and click the button in it.</div>
        ) : (
          <form action={sendAdminLink}>
            <label className="field">
              Admin email
              <input type="email" name="email" required autoComplete="email" placeholder="admin@example.com" />
            </label>
            <div style={{ marginTop: 12 }}>
              <SubmitButton className="btn secondary block" pendingText="Sending…">Send admin sign-in link</SubmitButton>
            </div>
          </form>
        )}

        {searchParams.error && <div className="notice error" style={{ marginTop: 14, marginBottom: 0 }}>{searchParams.error}</div>}
        <p className="muted" style={{ fontSize: '0.82rem', margin: '14px 0 0', textAlign: 'center' }}>
          Student? <a href="/login">Go to the student sign in</a>
        </p>
      </div>
    </div>
  );
}
