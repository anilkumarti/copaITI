import { sendMagicLink } from '../actions';

export default function LoginPage({ searchParams }: { searchParams: { error?: string; sent?: string } }) {
  return (
    <div className="card" style={{ maxWidth: 420, margin: '40px auto' }}>
      <h2>Sign in</h2>
      <p className="muted">We will email you a sign-in link. No password needed.</p>
      {searchParams.sent ? (
        <p>Check your inbox for the link.</p>
      ) : (
        <form action={sendMagicLink} className="form-row">
          <label className="field" style={{ flex: 1 }}>
            Email
            <input type="email" name="email" required style={{ width: '100%' }} />
          </label>
          <button className="btn" type="submit">Send link</button>
        </form>
      )}
      {searchParams.error && <p className="error">{searchParams.error}</p>}
    </div>
  );
}
