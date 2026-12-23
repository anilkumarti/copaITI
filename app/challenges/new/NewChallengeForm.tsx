'use client';

import { useMemo, useState } from 'react';
import SubmitButton from '@/components/SubmitButton';
import { createChallenge } from '../actions';

type Paper = { id: string; title: string; question_count: number };
type Official = { exam_ref: string; title: string; question_count: number };
type Subject = { id: string; name_en: string };
export type Student = { id: string; name: string; username: string | null; active: string | null };
const LEVELS = ['Mixed (whole paper)', 'More easy', 'Easy', 'Tough', 'More tough'];

export default function NewChallengeForm({ kind: k0, test: t0, opponent: o0, students, papers, officials, subjects }: {
  kind: 'full_mock' | 'paper' | 'official' | 'subject'; test: string; opponent: string; students: Student[]; papers: Paper[]; officials: Official[]; subjects: Subject[];
}) {
  const [kind, setKind] = useState(k0);
  const [how, setHow] = useState<'list' | 'link'>(students.length ? 'list' : 'link');
  const [opponent, setOpponent] = useState(students.some((x) => x.id === o0) ? o0 : '');
  const [filter, setFilter] = useState('');
  const [paper, setPaper] = useState(k0 === 'paper' ? t0.split(':')[0] : papers[0]?.id ?? '');
  const [level, setLevel] = useState(k0 === 'paper' ? Number(t0.split(':')[1]) || 0 : 0);
  const [ref, setRef] = useState(k0 === 'official' ? t0 : officials[0]?.exam_ref ?? '');
  const [subject, setSubject] = useState(k0 === 'subject' && subjects.some((s) => s.id === t0.split(':')[0]) ? t0.split(':')[0] : subjects[0]?.id ?? '');
  const [size, setSize] = useState(k0 === 'subject' && [10, 25, 50].includes(Number(t0.split(':')[1])) ? Number(t0.split(':')[1]) : 25);

  // Everyone is listed; the box only narrows the list by name or username.
  const shown = useMemo(() => {
    const f = filter.trim().toLowerCase().replace(/^@/, '');
    return f ? students.filter((x) => x.name.toLowerCase().includes(f) || (x.username ?? '').includes(f)) : students;
  }, [filter, students]);
  const chosen = students.find((x) => x.id === opponent);

  const test = kind === 'paper' ? `${paper}:${level}` : kind === 'official' ? ref : kind === 'subject' ? `${subject}:${size}` : '';
  const ready = (how === 'link' || !!chosen) && (kind === 'full_mock' || test.split(':')[0] !== '');

  return (
    <form action={createChallenge} className="card ch-form">
      <fieldset>
        <legend>1. Choose the test</legend>
        <div className="ch-options">
          <label className={`ch-opt${kind === 'full_mock' ? ' on' : ''}`}>
            <input type="radio" name="kind" value="full_mock" checked={kind === 'full_mock'} onChange={() => setKind('full_mock')} />
            <b>Full mock</b><small>100 questions, 2 hours, the exam's subject split. New questions for both of you.</small>
          </label>
          <label className={`ch-opt${kind === 'subject' ? ' on' : ''}`}>
            <input type="radio" name="kind" value="subject" checked={kind === 'subject'} onChange={() => setKind('subject')} disabled={!subjects.length} />
            <b>One subject</b><small>10, 25 or 50 new questions from one subject, 72 seconds each. Questions neither of you has seen come first.</small>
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
        {kind === 'subject' && (
          <div className="ch-row">
            <label className="field">Subject
              <select value={subject} onChange={(e) => setSubject(e.target.value)}>
                {subjects.map((s) => <option key={s.id} value={s.id}>{s.name_en}</option>)}
              </select>
            </label>
            <label className="field">Questions
              <select value={size} onChange={(e) => setSize(Number(e.target.value))}>
                {[10, 25, 50].map((n) => <option key={n} value={n}>{n} questions · {Math.round((n * 72) / 60)} min</option>)}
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
          <input type="checkbox" name="negative" /><span>Take off ¼ mark for each wrong answer <span className="muted">(the real exam has no negative marking)</span></span>
        </label>
      </fieldset>

      <fieldset>
        <legend>2. Choose your opponent</legend>
        <div className="chips" role="radiogroup" aria-label="How to invite" style={{ marginBottom: 10 }}>
          <button type="button" role="radio" aria-checked={how === 'list'} className={`chip${how === 'list' ? ' on' : ''}`} onClick={() => setHow('list')} disabled={!students.length}>Choose a student</button>
          <button type="button" role="radio" aria-checked={how === 'link'} className={`chip${how === 'link' ? ' on' : ''}`} onClick={() => setHow('link')}>Invite link</button>
        </div>
        {how === 'list' ? (
          <>
            <input type="hidden" name="how" value="list" />
            <input type="hidden" name="opponent" value={opponent} />
            {students.length > 8 && (
              <input className="ch-filter" type="search" value={filter} onChange={(e) => setFilter(e.target.value)} placeholder={`Filter ${students.length} students by name`} aria-label="Filter students by name" autoComplete="off" />
            )}
            <ul className="ch-students" role="radiogroup" aria-label="Students">
              {shown.map((x) => (
                <li key={x.id}>
                  <label className={opponent === x.id ? 'on' : ''}>
                    <input type="radio" name="pick" checked={opponent === x.id} onChange={() => setOpponent(x.id)} />
                    <span className="ch-avatar" aria-hidden="true">{x.name.trim().charAt(0).toUpperCase()}</span>
                    <span className="ch-sname"><b>{x.name}</b>{x.username && <small className="muted"> @{x.username}</small>}</span>
                    <small className="muted">{lastSeen(x.active)}</small>
                  </label>
                </li>
              ))}
              {!shown.length && <li className="muted" style={{ padding: 10 }}>No student matches “{filter}”.</li>}
            </ul>
            <div className="ch-found" aria-live="polite">{chosen ? <>You will challenge <b>{chosen.name}</b>.</> : <span className="muted">Pick a student from the list.</span>}</div>
          </>
        ) : (
          <p className="muted" style={{ margin: 0 }}>After you create it you get a link to send on WhatsApp or anywhere. The first student who opens it and accepts becomes your opponent.</p>
        )}
      </fieldset>

      <p className="muted small">They have 48 hours to accept, and you both have 7 days to finish. If only one of you finishes, that student wins.</p>
      <SubmitButton className="btn" pendingText="Preparing the questions…">{how === 'link' ? 'Create invite link' : 'Send challenge'}</SubmitButton>
      {!ready && <span className="muted small" style={{ marginLeft: 10 }}>{how === 'list' ? 'Choose a student first.' : ''}</span>}
    </form>
  );
}

// When the student last started a test, in words.
function lastSeen(at: string | null) {
  if (!at) return 'New';
  const days = Math.floor((Date.now() - Date.parse(at)) / 86400000);
  return days <= 0 ? 'Active today' : days === 1 ? 'Active yesterday' : days < 30 ? `Active ${days} days ago` : 'Active over a month ago';
}
