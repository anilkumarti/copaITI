'use client';

import { useEffect, useState } from 'react';
import SubmitButton from '@/components/SubmitButton';
import { createChallenge, findStudent } from '../actions';

type Paper = { id: string; title: string; question_count: number };
type Official = { exam_ref: string; title: string; question_count: number };
const LEVELS = ['Mixed (whole paper)', 'More easy', 'Easy', 'Tough', 'More tough'];

export default function NewChallengeForm({ kind: k0, test: t0, username: u0, papers, officials }: {
  kind: 'full_mock' | 'paper' | 'official'; test: string; username: string; papers: Paper[]; officials: Official[];
}) {
  const [kind, setKind] = useState(k0);
  const [how, setHow] = useState<'username' | 'link'>('username');
  const [username, setUsername] = useState(u0);
  const [found, setFound] = useState<{ name: string; username: string } | null | 'checking'>(null);
  const [paper, setPaper] = useState(k0 === 'paper' ? t0.split(':')[0] : papers[0]?.id ?? '');
  const [level, setLevel] = useState(k0 === 'paper' ? Number(t0.split(':')[1]) || 0 : 0);
  const [ref, setRef] = useState(k0 === 'official' ? t0 : officials[0]?.exam_ref ?? '');

  // Looks the username up as it is typed, so the student sees who they are about to challenge.
  useEffect(() => {
    const u = username.trim().replace(/^@/, '');
    if (how !== 'username' || !/^[A-Za-z0-9_]{3,20}$/.test(u)) { setFound(null); return; }
    setFound('checking');
    const id = setTimeout(() => { findStudent(u).then(setFound, () => setFound(null)); }, 350);
    return () => clearTimeout(id);
  }, [username, how]);

  const test = kind === 'paper' ? `${paper}:${level}` : kind === 'official' ? ref : '';
  const ready = (how === 'link' || (found !== null && found !== 'checking')) && (kind === 'full_mock' || test.split(':')[0] !== '');

  return (
    <form action={createChallenge} className="card ch-form">
      <fieldset>
        <legend>1. Choose the test</legend>
        <div className="ch-options">
          <label className={`ch-opt${kind === 'full_mock' ? ' on' : ''}`}>
            <input type="radio" name="kind" value="full_mock" checked={kind === 'full_mock'} onChange={() => setKind('full_mock')} />
            <b>Full mock</b><small>100 questions, 2 hours, the exam's subject split. New questions for both of you.</small>
          </label>
          <label className={`ch-opt${kind === 'paper' ? ' on' : ''}`}>
            <input type="radio" name="kind" value="paper" checked={kind === 'paper'} onChange={() => setKind('paper')} disabled={!papers.length} />
            <b>Practice paper</b><small>A paper from the Practice section, timed at 72 seconds a question.</small>
          </label>
          <label className={`ch-opt${kind === 'official' ? ' on' : ''}`}>
            <input type="radio" name="kind" value="official" checked={kind === 'official'} onChange={() => setKind('official')} disabled={!officials.length} />
            <b>Previous year paper</b><small>A real MPESB paper with its own time limit.</small>
          </label>
        </div>
        {kind === 'paper' && (
          <div className="ch-row">
            <label className="field">Paper
              <select value={paper} onChange={(e) => setPaper(e.target.value)}>
                {papers.map((p) => <option key={p.id} value={p.id}>{p.title} ({p.question_count})</option>)}
              </select>
            </label>
            <label className="field">Questions
              <select value={level} onChange={(e) => setLevel(Number(e.target.value))}>
                {LEVELS.map((l, i) => <option key={l} value={i}>{l}</option>)}
              </select>
            </label>
          </div>
        )}
        {kind === 'official' && (
          <label className="field">Paper
            <select value={ref} onChange={(e) => setRef(e.target.value)}>
              {officials.map((p) => <option key={p.exam_ref} value={p.exam_ref}>{p.title} ({p.question_count})</option>)}
            </select>
          </label>
        )}
        <input type="hidden" name="test" value={test} />
        <label className="ch-check">
          <input type="checkbox" name="negative" /> Take off ¼ mark for each wrong answer <span className="muted">(the real exam has no negative marking)</span>
        </label>
      </fieldset>

      <fieldset>
        <legend>2. Choose your opponent</legend>
        <div className="chips" role="radiogroup" aria-label="How to invite" style={{ marginBottom: 10 }}>
          <button type="button" role="radio" aria-checked={how === 'username'} className={`chip${how === 'username' ? ' on' : ''}`} onClick={() => setHow('username')}>By username</button>
          <button type="button" role="radio" aria-checked={how === 'link'} className={`chip${how === 'link' ? ' on' : ''}`} onClick={() => setHow('link')}>Invite link</button>
        </div>
        {how === 'username' ? (
          <>
            <label className="field">Their username
              <input name="username" value={username} onChange={(e) => setUsername(e.target.value)} placeholder="e.g. ravi_copa" maxLength={21} autoComplete="off" autoCapitalize="none" />
            </label>
            <div className="ch-found" aria-live="polite">
              {found === 'checking' ? <span className="muted">Looking…</span>
                : found ? <>You will challenge <b>{found.name}</b> (@{found.username}).</>
                  : username.trim().length >= 3 ? <span className="muted">No student has that username. Check the spelling, or use an invite link.</span> : null}
            </div>
          </>
        ) : (
          <p className="muted" style={{ margin: 0 }}>After you create it you get a link to send on WhatsApp or anywhere. The first student who opens it and accepts becomes your opponent.</p>
        )}
      </fieldset>

      <p className="muted small">They have 48 hours to accept, and you both have 7 days to finish. If only one of you finishes, that student wins.</p>
      <SubmitButton className="btn" pendingText="Preparing the questions…">{how === 'link' ? 'Create invite link' : 'Send challenge'}</SubmitButton>
      {!ready && <span className="muted small" style={{ marginLeft: 10 }}>{how === 'username' ? 'Enter a username that exists.' : ''}</span>}
    </form>
  );
}
