import { redirect } from 'next/navigation';
import PasswordInput from '@/components/PasswordInput';
import SubmitButton from '@/components/SubmitButton';
import { createClient } from '@/lib/supabase/server';
import { resetPassword } from '../actions';
import BrandMark from '@/components/BrandMark';

// Reached from the emailed link, which opens a short recovery session first.
export default async function ResetPasswordPage(props: { searchParams: Promise<{ error?: string }> }) {
  const searchParams = await props.searchParams;
  // Only someone who followed a reset link (a real, non-guest session) may set a new password here.
  const {
    data: { user },
  } = await createClient().auth.getUser();
  if (!user || user.is_anonymous) redirect('/forgot-password');
  return (
    <div className="auth-wrap" style={{ marginTop: -28 }}>
      <div className="auth-card">
        <BrandMark />
        <h1>Choose a new password</h1>
        <form action={resetPassword}>
          <label className="field">
            New password
            <PasswordInput name="password" required minLength={8} autoComplete="new-password" />
          </label>
          <div className="muted" style={{ fontSize: '0.82rem', marginTop: 4 }}>At least 8 characters, with a letter and a number.</div>
          <label className="field" style={{ marginTop: 12 }}>
            Confirm new password
            <PasswordInput name="confirm" required minLength={8} autoComplete="new-password" />
          </label>
          <div style={{ marginTop: 14 }}>
            <SubmitButton className="btn block" pendingText="Saving…">Save password</SubmitButton>
          </div>
        </form>
        {searchParams.error && <div className="notice error" style={{ marginTop: 14, marginBottom: 0 }}>{searchParams.error}</div>}
      </div>
    </div>
  );
}
