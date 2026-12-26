import Link from 'next/link';
import PasswordInput from '@/components/PasswordInput';
import SubmitButton from '@/components/SubmitButton';
import { signInAdminWithPassword } from '../actions';
import BrandMark from '@/components/BrandMark';

export default async function AdminLoginPage(props: { searchParams: Promise<{ error?: string }> }) {
  const searchParams = await props.searchParams;
  return (
    <div className="auth-wrap" style={{ marginTop: -28 }}>
      <div className="auth-card">
        <BrandMark />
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
            <PasswordInput name="password" required autoComplete="current-password" />
          </label>
          <div style={{ marginTop: 14 }}>
            <SubmitButton className="btn block" pendingText="Signing in…">Sign in</SubmitButton>
          </div>
        </form>

        <p className="muted" style={{ textAlign: 'center', margin: '14px 0 0', fontSize: '0.9rem' }}><Link href="/forgot-password">Forgot password?</Link></p>
        {searchParams.error && <div className="notice error" style={{ marginTop: 14, marginBottom: 0 }}>{searchParams.error}</div>}
        <p className="muted" style={{ fontSize: '0.82rem', margin: '14px 0 0', textAlign: 'center' }}>
          Student? <a href="/login">Go to the student sign in</a>
        </p>
      </div>
    </div>
  );
}
