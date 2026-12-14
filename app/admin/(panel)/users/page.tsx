import PasswordInput from '@/components/PasswordInput';
import SubmitButton from '@/components/SubmitButton';
import { formatDateTime } from '@/lib/format';
import { createClient } from '@/lib/supabase/server';
import { setUserPassword, setUserRole } from '../../actions';

export default async function UsersPage(props: { searchParams: Promise<{ error?: string; ok?: string }> }) {
  const searchParams = await props.searchParams;
  const { data } = await createClient().from('admin_password_changes').select('id, target_email, changed_at').order('changed_at', { ascending: false }).limit(15);
  const log = data ?? [];
  const { data: adminData } = await createClient().rpc('admin_list_admins');
  const admins = (adminData ?? []) as { id: string; email: string; name: string | null }[];
  return (
    <>
      <div className="page-head">
        <div>
          <h1>Users</h1>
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
        <div className="card-head"><h2>Admins</h2></div>
        <form action={setUserRole} style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'flex-end', maxWidth: 640, marginBottom: 16 }}>
          <label className="field" style={{ flex: '1 1 240px' }}>
            Email of an existing account
            <input type="email" name="email" required autoComplete="off" placeholder="person@example.com" />
          </label>
          <input type="hidden" name="role" value="admin" />
          <SubmitButton pendingText="Saving…">Make admin</SubmitButton>
        </form>
        <table>
          <thead><tr><th>Admin</th><th /></tr></thead>
          <tbody>
            {admins.map((a) => (
              <tr key={a.id}>
                <td data-label="Admin">{a.email}{a.name ? ` · ${a.name}` : ''}</td>
                <td style={{ textAlign: 'right' }}>
                  <form action={setUserRole}>
                    <input type="hidden" name="email" value={a.email} />
                    <input type="hidden" name="role" value="user" />
                    <SubmitButton className="btn secondary" pendingText="…">Remove admin</SubmitButton>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="muted" style={{ fontSize: '0.82rem', marginTop: 10 }}>The person must already have signed up. Admins use the same email and password they use as a student. You cannot remove your own admin access.</div>
      </div>
      <div className="card">
        <div className="card-head"><h2>Recent password changes</h2></div>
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
