'use client';

import Link from 'next/link';
import { useState } from 'react';
import Modal from '@/components/Modal';
import PushSettings from '@/components/PushSettings';
import { sendResultChallenge, studentsToChallenge, type PickStudent } from '@/app/challenges/actions';

const MAX = 10;

function active(at: string | null) {
  if (!at) return 'Not active yet';
  const days = Math.floor((Date.now() - new Date(at).getTime()) / 86_400_000);
  return days <= 0 ? 'Active today' : days === 1 ? 'Active yesterday' : `Active ${days} days ago`;
}

// "Challenge a friend" on a result page: pick students in a pop-up and send them this exact test.
// Your score here is your side; each friend gets the same questions with a banner at the top of their app.
export default function ChallengeFriendButton({ attemptId, score, otherHref }: { attemptId: string; score: string; otherHref: string | null }) {
  const [open, setOpen] = useState(false);
  const [students, setStudents] = useState<PickStudent[] | null>(null);
  const [picked, setPicked] = useState<string[]>([]);
  const [q, setQ] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState<string[] | null>(null);

  async function show() {
    setOpen(true);
    setSent(null);
    setError(null);
    if (!students) {
      try { setStudents(await studentsToChallenge()); } catch { setStudents([]); setError('Could not load students. Try again.'); }
    }
  }

  function toggle(id: string) {
    setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : p.length >= MAX ? p : [...p, id]));
  }

  async function send() {
    if (!picked.length || busy) return;
    setBusy(true);
    setError(null);
    try {
      const r = await sendResultChallenge(attemptId, picked);
      if (!r.ok) { setError(r.error); return; }
      const names = (students ?? []).filter((s) => picked.includes(s.id)).map((s) => s.name);
      setSent(names);
      setPicked([]);
    } catch {
      setError('Something went wrong. Try again.');
    } finally {
      setBusy(false);
    }
  }

  const term = q.trim().toLowerCase();
  const list = (students ?? []).filter((s) => !term || s.name.toLowerCase().includes(term) || (s.username ?? '').includes(term));

  return (
    <>
      <button type="button" className="btn" onClick={() => void show()}>Challenge a friend</button>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={sent ? 'Challenge sent' : 'Challenge a friend'}
        footer={sent ? (
          <>
            <Link href="/challenges" className="btn secondary">See my challenges</Link>
            <button type="button" className="btn" onClick={() => setOpen(false)}>Done</button>
          </>
        ) : (
          <>
            {otherHref && <Link href={otherHref} className="btn ghost" style={{ marginRight: 'auto' }}>Invite link or new questions</Link>}
            <button type="button" className="btn" onClick={() => void send()} disabled={!picked.length || busy} aria-busy={busy}>
              {busy ? 'Sending…' : picked.length > 1 ? `Challenge ${picked.length} students` : 'Send challenge'}
            </button>
          </>
        )}
      >
        {sent ? (
          <div className="cf-done">
            <p style={{ marginTop: 0 }}><b>{sent.join(', ')}</b> {sent.length === 1 ? 'has' : 'have'} been challenged to beat your <b>{score}</b> on exactly these questions.</p>
            <p className="muted">They get a notification if they have turned them on, and see it at the top of their app. You will get the head-to-head when they finish.</p>
            <PushSettings compact />
          </div>
        ) : (
          <>
            <p className="muted" style={{ marginTop: 0 }}>
              Your friends get <b>these same questions</b> in the same order and try to beat your <b>{score}</b>. You don&apos;t take it again.
            </p>
            {error && <p className="notice error" role="alert">{error}</p>}
            {students === null ? <p className="muted">Loading students…</p>
              : students.length === 0 ? <p className="muted">No other students yet. Use an invite link instead.</p>
                : (
                  <>
                    <input type="search" className="cf-search" placeholder="Search by name" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search students" />
                    <ul className="cf-list">
                      {list.map((s) => {
                        const on = picked.includes(s.id);
                        return (
                          <li key={s.id}>
                            <label className={`cf-row${on ? ' on' : ''}`}>
                              <input type="checkbox" checked={on} onChange={() => toggle(s.id)} disabled={!on && picked.length >= MAX} />
                              <span className="ch-avatar" aria-hidden="true">{s.name.trim().charAt(0).toUpperCase()}</span>
                              <span className="cf-name">{s.name}{s.username && <span className="muted"> @{s.username}</span>}</span>
                              <span className="muted small">{active(s.active)}</span>
                            </label>
                          </li>
                        );
                      })}
                      {!list.length && <li className="muted" style={{ padding: 8 }}>No student matches “{q}”.</li>}
                    </ul>
                    <p className="muted small" style={{ marginBottom: 0 }}>Pick up to {MAX}. They have 48 hours to start and 7 days to finish.</p>
                  </>
                )}
          </>
        )}
      </Modal>
    </>
  );
}
