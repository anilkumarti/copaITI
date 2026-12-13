import PasswordInput from '@/components/PasswordInput';
import SubmitButton from '@/components/SubmitButton';
import { formatDateTime } from '@/lib/format';
import { createClient } from '@/lib/supabase/server';
import { setUserPassword } from '../../actions';

export default async function UsersPage({ searchParams }: { searchParams: { error?: string; ok?: string } }) {
  const { data } = await createClient().from('admin_password_changes').select('id, target_email, changed_at').order('changed_at', { ascending: false }).limit(15);
  const log = data ?? [];
  return (
    <>
      <div className="page-head">
        <div>
          <h1>Reset a user&apos;s password</h1>
          <div className="sub">Use this when a student cannot recover their account by email. They are signed out everywhere and can sign in with the new password.</div>
        </div>
      </div>
      {searchParams.error && <div className="notice error">{searchParams.error}</div>}
      {searchParams.ok && <div className="notice ok">{searchParams.ok}</div>}
      <div className="card">
        <form action={setUserPassword} autoComplete="off" style={{ display: 'grid', gap: 12, maxWidth: 420 }}>
          <label className="field">
            User&apos;s email
            <input type="email" name="email" required autoComplete="off" placeholder="student@example.com" />
          </label>
          <label className="field">
            New password
            <PasswordInput name="password" required minLength={8} autoComplete="new-password" />
          </label>
          <label className="field">
            Confirm new password
            <PasswordInput name="confirm" required minLength={8} autoComplete="new-password" />
          </label>
          <div className="muted" style={{ fontSize: '0.82rem' }}>At least 8 characters, with a letter and a number. Tell the student the password in person or by phone, and ask them to change it from Profile.</div>
          <div><SubmitButton pendingText="Changing…">Change password</SubmitButton></div>
        </form>
      </div>
      <div className="card">
        <div className="card-head"><h2>Recent changes</h2></div>
        {log.length === 0 ? (
          <div className="empty">No passwords changed yet.</div>
        ) : (
          <table>
            <thead><tr><th>Account</th><th>When</th></tr></thead>
            <tbody>
              {log.map((l) => (
                <tr key={l.id}>
                  <td data-label="Account">{l.target_email}</td>
                  <td data-label="When">{formatDateTime(l.changed_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
