import Link from 'next/link';
import PasswordInput from '@/components/PasswordInput';
import SubmitButton from '@/components/SubmitButton';
import { createClient } from '@/lib/supabase/server';
import { signUp } from '../actions';
import BrandMark from '@/components/BrandMark';

export default async function SignupPage(props: { searchParams: Promise<{ error?: string; ok?: string }> }) {
  const searchParams = await props.searchParams;
  const {
    data: { user },
  } = await createClient().auth.getUser();
  const isGuest = !!user?.is_anonymous;

  return (
    <div className="auth-wrap" style={{ marginTop: -28 }}>
      <div className="auth-card">
        <BrandMark />
        <h1>Create your account</h1>
        <p className="lead">Save your results, streak and progress under your email.</p>

        {isGuest && <div className="notice info">Your guest results so far will be kept in the new account.</div>}

        {searchParams.ok ? (
          <div className="notice ok">{searchParams.ok}</div>
        ) : (
          <form action={signUp}>
            <label className="field">
              Your name
              <input name="name" required maxLength={60} autoComplete="name" />
            </label>
            <label className="field" style={{ marginTop: 12 }}>
              Email address
              <input type="email" name="email" required autoComplete="username" placeholder="you@example.com" />
            </label>
            <label className="field" style={{ marginTop: 12 }}>
              Password
              <PasswordInput name="password" required minLength={8} autoComplete="new-password" />
            </label>
            <div className="muted" style={{ fontSize: '0.82rem', marginTop: 4 }}>At least 8 characters, with a letter and a number.</div>
            <label className="field" style={{ marginTop: 12 }}>
              Confirm password
              <PasswordInput name="confirm" required minLength={8} autoComplete="new-password" />
            </label>
            <div style={{ marginTop: 14 }}>
              <SubmitButton className="btn block" pendingText="Creating…">Sign up</SubmitButton>
            </div>
          </form>
        )}

        {searchParams.error && <div className="notice error" style={{ marginTop: 14, marginBottom: 0 }}>{searchParams.error}</div>}

        <p className="muted" style={{ textAlign: 'center', margin: '14px 0 0' }}>
          Already have an account? <Link href="/login">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
