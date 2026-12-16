'use client';

import Link from 'next/link';
import { useState, useTransition } from 'react';
import { askNote, type AskResult } from './askActions';

export default function AskNote({ noteId, guest }: { noteId: string; guest: boolean }) {
  const [q, setQ] = useState('');
  const [res, setRes] = useState<AskResult | null>(null);
  const [pending, start] = useTransition();
  return (
    <div className="card ask-note">
      <div className="card-head"><h2>Ask this note</h2></div>
      {guest ? <p className="muted" style={{ margin: 0 }}><Link href="/signup">Create a free account</Link> to ask a question about this note.</p> : (
        <>
          <p className="muted" style={{ marginTop: 0 }}>Answers come only from the note above and show the line they used.</p>
          <form onSubmit={(e) => { e.preventDefault(); start(async () => setRes(await askNote(noteId, q).catch(() => ({ ok: false as const, error: 'Could not send your question. Check your connection.' })))); }}>
            <input value={q} onChange={(e) => setQ(e.target.value)} maxLength={200} placeholder="For example: what does a gateway do?" aria-label="Your question" />
            <button className="btn" disabled={pending || q.trim().length < 5}>{pending ? 'Looking…' : 'Ask'}</button>
          </form>
          <div aria-live="polite">
            {res && !res.ok && <p className="error">{res.error}</p>}
            {res?.ok && <p style={{ marginBottom: res.line ? 4 : 0 }}>{res.answer}</p>}
            {res?.ok && res.line && <blockquote>From the note: {res.line}</blockquote>}
          </div>
        </>
      )}
    </div>
  );
}
