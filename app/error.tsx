'use client';

import Link from 'next/link';
import { useEffect } from 'react';
import { isStaleDeployError, mayReload, RELOAD_KEY } from '@/lib/staleDeploy';

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  // A page opened before the latest update cannot run its buttons: reload it once to get the new version.
  const stale = isStaleDeployError(error);
  useEffect(() => {
    console.error(error);
    if (!stale) return;
    try {
      if (!mayReload(sessionStorage.getItem(RELOAD_KEY), Date.now())) return;
      sessionStorage.setItem(RELOAD_KEY, String(Date.now()));
    } catch { /* storage may be blocked: reload anyway */ }
    window.location.reload();
  }, [error, stale]);

  if (stale) {
    return (
      <div className="state-page">
        <div className="state-icon" aria-hidden="true">↻</div>
        <h1>The app was just updated</h1>
        <p className="muted">Loading the new version. Then press the button again.</p>
        <div className="state-actions">
          <button type="button" className="btn" onClick={() => window.location.reload()}>Reload now</button>
        </div>
      </div>
    );
  }
  return (
    <div className="state-page">
      <div className="state-icon" aria-hidden="true">!</div>
      <h1>Something went wrong</h1>
      <p className="muted">This page could not load. Your answers and progress are safe. Please try again.</p>
      <div className="state-actions">
        <button type="button" className="btn" onClick={reset}>Try again</button>
        <Link href="/dashboard" className="btn secondary">Go to Home</Link>
      </div>
      {error.digest && <p className="muted" style={{ fontSize: '0.78rem' }}>Reference: {error.digest}</p>}
    </div>
  );
}
