import SubmitButton from '@/components/SubmitButton';
import { sendAdminLink } from '../actions';

export default function AdminLoginPage({ searchParams }: { searchParams: { error?: string; sent?: string } }) {
  return (
    <div className="auth-wrap" style={{ marginTop: -28 }}>
      <div className="auth-card">
        <span className="brand-mark">CI</span>
        <span className="badge exam" style={{ marginBottom: 10 }}>Admin</span>
        <h1>Admin sign in</h1>
        <p className="lead">For question-bank managers only. Enter your admin email and we will send a secure sign-in link.</p>

        {searchParams.sent ? (
          <div className="notice ok">Link sent. Open the email in this browser and click the button in it.</div>
        ) : (
          <form action={sendAdminLink}>
            <label className="field">
              Admin email
              <input type="email" name="email" required autoComplete="email" placeholder="admin@example.com" />
            </label>
            <SubmitButton className="btn block" pendingText="Sending…">Send admin sign-in link</SubmitButton>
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
