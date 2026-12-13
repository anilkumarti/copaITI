'use client';

import Link from 'next/link';
import { useEffect } from 'react';

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <div className="state-page">
      <div className="state-icon" aria-hidden="true">!</div>
      <h1>Something went wrong</h1>
      <p className="muted">This page could not load. Your answers and progress are safe. Please try again.</p>
      <div className="state-actions">
        <button type="button" className="btn" onClick={reset}>Try again</button>
        <Link href="/dashboard" className="btn secondary">Go to dashboard</Link>
      </div>
      {error.digest && <p className="muted" style={{ fontSize: '0.78rem' }}>Reference: {error.digest}</p>}
    </div>
  );
}
