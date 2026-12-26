import Link from 'next/link';
import SubmitButton from '@/components/SubmitButton';
import { forgotPassword } from '../actions';
import BrandMark from '@/components/BrandMark';

export default async function ForgotPasswordPage(props: { searchParams: Promise<{ error?: string; ok?: string }> }) {
  const searchParams = await props.searchParams;
  return (
    <div className="auth-wrap" style={{ marginTop: -28 }}>
      <div className="auth-card">
        <BrandMark />
        <h1>Reset your password</h1>
        <p className="lead">Enter your email and we will send you a link to choose a new password.</p>
        {searchParams.ok ? (
          <div className="notice ok">{searchParams.ok}</div>
        ) : (
          <form action={forgotPassword}>
            <label className="field">
              Email address
              <input type="email" name="email" required autoComplete="username" placeholder="you@example.com" />
            </label>
            <div style={{ marginTop: 14 }}>
              <SubmitButton className="btn block" pendingText="Sending…">Send reset link</SubmitButton>
            </div>
          </form>
        )}
        {searchParams.error && <div className="notice error" style={{ marginTop: 14, marginBottom: 0 }}>{searchParams.error}</div>}
        <p className="muted" style={{ textAlign: 'center', margin: '14px 0 0' }}><Link href="/login">Back to sign in</Link></p>
      </div>
    </div>
  );
}
