import Link from 'next/link';
import PasswordInput from '@/components/PasswordInput';
import SubmitButton from '@/components/SubmitButton';
import { getSessionUser } from '@/lib/session';
import { signInAsGuest, signInWithPassword } from '../actions';
import BrandMark from '@/components/BrandMark';

export const metadata = { title: 'Sign in' };

export default async function LoginPage(props: { searchParams: Promise<{ error?: string }> }) {
  const searchParams = await props.searchParams;
  const isGuest = !!(await getSessionUser())?.guest;

  return (
    <div className="auth-wrap auth-split-wrap" style={{ marginTop: -28 }}>
      <div className="auth-split">
        <aside className="auth-hero">
          <BrandMark />
          <h2>Prepare for the MP ITI Training Officer (COPA) exam</h2>
          <ul className="auth-points">
            <li><b>Full mocks</b> like the real exam: 100 questions in 2 hours</li>
            <li><b>Notes and flashcards</b> for every topic</li>
            <li><b>Mistake review</b> with a simple explanation of every wrong answer</li>
            <li><b>Free</b> to use, on phone or computer</li>
          </ul>
        </aside>

        <div className="auth-card">
          <h1>Welcome back</h1>
          <p className="lead">Sign in to continue your practice.</p>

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
            <label className="field">
              <span className="field-row">Password <Link href="/forgot-password" className="field-link">Forgot password?</Link></span>
              <PasswordInput name="password" required autoComplete="current-password" />
            </label>
            <SubmitButton className="btn block" pendingText="Signing in…">Sign in</SubmitButton>
          </form>
          {searchParams.error && <div className="notice error" style={{ marginTop: 14, marginBottom: 0 }}>{searchParams.error}</div>}

          <div className="divider"><span>New here?</span></div>
          <Link href="/signup" className="btn secondary block">Create a free account</Link>

          {isGuest ? (
            <p className="muted" style={{ textAlign: 'center', margin: '14px 0 0' }}><Link href="/dashboard">Back to the dashboard</Link></p>
          ) : (
            <form action={signInAsGuest} style={{ marginTop: 10 }}>
              <SubmitButton className="btn ghost block" pendingText="Opening…">Try it as a guest</SubmitButton>
              <p className="muted" style={{ fontSize: '0.82rem', margin: '4px 0 0', textAlign: 'center' }}>
                No email needed. Progress stays on this browser and is lost if you sign out or clear data.
              </p>
            </form>
          )}

          <p className="auth-staff"><Link href="/admin/login">Staff sign in</Link></p>
        </div>
      </div>
    </div>
  );
}
