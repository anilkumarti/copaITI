'use client';

import { useEffect, useState } from 'react';

// The invite link, with Copy and (on phones) Share.
export default function CopyLink({ path }: { path: string }) {
  const [url, setUrl] = useState(path);
  const [done, setDone] = useState(false);
  const [canShare, setCanShare] = useState(false);
  useEffect(() => {
    setUrl(window.location.origin + path);
    setCanShare(typeof navigator.share === 'function');
  }, [path]);
  const copy = async () => {
    try { await navigator.clipboard.writeText(url); setDone(true); setTimeout(() => setDone(false), 2000); } catch { /* the text stays selectable */ }
  };
  return (
    <div className="ch-copy">
      <input readOnly value={url} onFocus={(e) => e.currentTarget.select()} aria-label="Invite link" />
      <button type="button" className="btn secondary" onClick={() => void copy()}>{done ? 'Copied' : 'Copy'}</button>
      {canShare && <button type="button" className="btn light" onClick={() => void navigator.share({ title: 'COPA challenge', text: 'I challenge you to a COPA test. Same questions, same time limit.', url }).catch(() => null)}>Share</button>}
    </div>
  );
}
