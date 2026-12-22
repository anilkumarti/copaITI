'use client';

import { useActionState, useEffect, useState } from 'react';
import { setUsername } from './actions';

// Friends find each other by username. Shown as a small form until one is set, then as a line with Change.
export default function UsernameForm({ current }: { current: string | null }) {
  const [state, action, pending] = useActionState(setUsername, { ok: false } as { ok: boolean; error?: string; username?: string });
  const [editing, setEditing] = useState(!current);
  const name = state.ok ? state.username : current;
  useEffect(() => { if (state.ok) setEditing(false); }, [state]);

  if (name && !editing) {
    return (
      <div className="ch-username">
        <span className="muted">Your username</span> <b>@{name}</b>
        <button type="button" className="ch-link" onClick={() => setEditing(true)}>Change</button>
        <div className="muted small">Shown next to your name in the list of students.</div>
      </div>
    );
  }
  return (
    <form action={action} className="ch-username-form">
      <label className="field">
        {current ? 'New username' : 'Username (optional)'}
        <input name="username" defaultValue={current ?? ''} placeholder="e.g. ravi_copa" maxLength={21} pattern="@?[A-Za-z0-9_]{3,20}" required autoComplete="off" />
      </label>
      <button className="btn secondary" type="submit" disabled={pending}>{pending ? 'Saving…' : 'Save'}</button>
      {state.error && <div className="notice error" role="alert" style={{ gridColumn: '1 / -1' }}>{state.error}</div>}
      <div className="muted small" style={{ gridColumn: '1 / -1' }}>Friends can already find you by your name in the list. A username just tells two students with the same name apart.</div>
    </form>
  );
}
