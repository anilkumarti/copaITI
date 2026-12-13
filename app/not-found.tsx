import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="state-page">
      <div className="state-icon" aria-hidden="true">?</div>
      <h1>We could not find that page</h1>
      <p className="muted">The link may be old or mistyped.</p>
      <div className="state-actions">
        <Link href="/dashboard" className="btn">Go to dashboard</Link>
        <Link href="/practice" className="btn secondary">Browse practice</Link>
      </div>
    </div>
  );
}
