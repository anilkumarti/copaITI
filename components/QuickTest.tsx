'use client';

import Link from 'next/link';
import { useState } from 'react';
import { startAttempt } from '@/app/actions';
import Icon from '@/components/Icon';
import SubmitButton from '@/components/SubmitButton';

// seen: questions in the topic the student has answered at least once.
export type QuickTestTopic = { id: string; name: string; available: number; seen: number; weak: boolean };
export type QuickTestSubject = { id: string; slug: string; name: string; track: string; current: boolean; topics: QuickTestTopic[] };

const COUNTS = [5, 10, 25, 50, 100];
const SECONDS_EACH = 72; // exam mode: the real paper's 2 hours for 100 questions
const FIRST = 9;         // topics shown before "Show all"; picked ones always show

const done = (t: QuickTestTopic) => Math.min(t.seen, t.available);
const fresh = (t: QuickTestTopic) => t.available - done(t);
const sum = (ts: QuickTestTopic[], f: (t: QuickTestTopic) => number) => ts.reduce((n, t) => n + f(t), 0);
const pct = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 0);

// Coverage of the subject as a ring: the share of its questions answered at least once.
function Ring({ value }: { value: number }) {
  const r = 26, c = 2 * Math.PI * r;
  return (
    <svg className="qt-ring" viewBox="0 0 64 64" aria-hidden="true">
      <circle cx="32" cy="32" r={r} className="qt-ring-track" />
      <circle cx="32" cy="32" r={r} className="qt-ring-fill" strokeDasharray={`${(value / 100) * c} ${c}`} transform="rotate(-90 32 32)" />
      <text x="32" y="36.5" textAnchor="middle">{value}%</text>
    </svg>
  );
}

// "Your test": a custom test in a few taps, set up for what the student is studying now.
// Several topics can be ticked; none ticked means the whole subject. Starts the same test as a subject page (startAttempt).
export default function QuickTest({ subjects, start }: { subjects: QuickTestSubject[]; start: { subject: string; topic: string } }) {
  const [subjectId, setSubjectId] = useState(start.subject);
  const [picked, setPicked] = useState<string[]>(start.topic ? [start.topic] : []);
  const [count, setCount] = useState(25);
  const [mode, setMode] = useState<'practice' | 'exam'>('practice');
  const [newOnly, setNewOnly] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const subject = subjects.find((s) => s.id === subjectId) ?? subjects[0];
  if (!subject) return null;

  const chosen = subject.topics.filter((t) => picked.includes(t.id));
  const scope = chosen.length ? chosen : subject.topics;
  const total = sum(scope, (t) => t.available);
  const tried = sum(scope, done);
  const pool = newOnly ? total - tried : total;
  const n = Math.min(count, pool);
  const minutes = Math.max(1, Math.round((n * SECONDS_EACH) / 60));
  const subjectTotal = sum(subject.topics, (t) => t.available);
  const subjectTried = sum(subject.topics, done);
  const weakIds = subject.topics.filter((t) => t.weak).map((t) => t.id);
  const untouched = subject.topics.filter((t) => done(t) === 0).map((t) => t.id);
  const hidden = subject.topics.length - FIRST;
  const shown = showAll || hidden <= 1 ? subject.topics : subject.topics.filter((t, i) => i < FIRST || picked.includes(t.id));

  const toggle = (id: string) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  const same = (ids: string[]) => ids.length === chosen.length && ids.every((id) => picked.includes(id));
  const label = chosen.length === 0 ? `All ${subject.name}` : chosen.length <= 2 ? chosen.map((t) => t.name).join(' + ') : `${chosen.length} topics`;

  return (
    <div className="qt-wrap">
      <span className="qt-blob a" aria-hidden="true" /><span className="qt-blob b" aria-hidden="true" /><span className="qt-blob c" aria-hidden="true" />
      <form action={startAttempt} className="qt" aria-labelledby="qt-title">
        <input type="hidden" name="track" value={subject.track} />
        <input type="hidden" name="subject_id" value={subject.id} />
        {chosen.map((t) => <input key={t.id} type="hidden" name="topic_ids" value={t.id} />)}
        <input type="hidden" name="count" value={n} />
        <input type="hidden" name="mode" value={mode} />
        {newOnly && <input type="hidden" name="unattempted" value="on" />}

        <div className="qt-top">
          <div className="qt-title">
            <span className="qt-icon" aria-hidden="true"><Icon name="bolt" size={20} /></span>
            <div>
              <h2 id="qt-title">Your test</h2>
              <p>Pick topics, set the size, start.</p>
            </div>
          </div>
          <label className="qt-subject">
            <span className="qt-caption">Subject{subject.current && <span className="qt-now">studying now</span>}</span>
            <span className="qt-select">
              <select value={subject.id} onChange={(e) => { setSubjectId(e.target.value); setPicked([]); setShowAll(false); }}>
                {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}{s.current ? ' · studying now' : ''}</option>)}
              </select>
            </span>
          </label>
        </div>

        <div className="qt-progress">
          <Ring value={pct(subjectTried, subjectTotal)} />
          <div className="qt-progress-text">
            <b>{subject.name}</b>
            <span>{pct(subjectTried, subjectTotal)}% of {subjectTotal} questions attempted</span>
            <Link href={`/performance/${subject.slug}`} className="qt-perf">View performance <span aria-hidden="true">→</span></Link>
          </div>
          <div className="qt-stats">
            <div className="qt-stat"><b>{subjectTried}</b><span>attempted</span></div>
            <div className="qt-stat new"><b>{subjectTotal - subjectTried}</b><span>never attempted</span></div>
          </div>
        </div>

        <section className="qt-section" aria-labelledby="qt-topics">
          <div className="qt-section-head">
            <h3 id="qt-topics"><span className="qt-step">1</span> Topics <em>{chosen.length ? `${chosen.length} of ${subject.topics.length} picked` : 'none picked = whole subject'}</em></h3>
            <div className="qt-quick" role="group" aria-label="Quick picks">
              <button type="button" className={chosen.length === 0 ? 'on' : ''} aria-pressed={chosen.length === 0} onClick={() => setPicked([])}>Whole subject</button>
              {weakIds.length > 0 && <button type="button" className={same(weakIds) ? 'on' : ''} aria-pressed={same(weakIds)} onClick={() => setPicked(weakIds)}>Weak · {weakIds.length}</button>}
              {untouched.length > 0 && untouched.length < subject.topics.length && (
                <button type="button" className={same(untouched) ? 'on' : ''} aria-pressed={same(untouched)} onClick={() => setPicked(untouched)}>Not started · {untouched.length}</button>
              )}
            </div>
          </div>
          <div className="qt-chips">
            {shown.map((t) => {
              const on = picked.includes(t.id);
              const all = fresh(t) === 0;
              return (
                <button key={t.id} type="button" className={`qt-chip${on ? ' on' : ''}${all ? ' full' : ''}`} aria-pressed={on} onClick={() => toggle(t.id)}>
                  <span className="qt-tick" aria-hidden="true"><Icon name="check" size={12} /></span>
                  <span className="qt-chip-text">
                    <span className="qt-chip-name">{t.name}{t.weak && <span className="qt-weak">weak</span>}</span>
                    <span className="qt-chip-meta">
                      {done(t) === 0 ? <><b>{t.available} new</b> · not started</> : all ? <>All {t.available} attempted</> : <>{done(t)}/{t.available} attempted · <b>{fresh(t)} new</b></>}
                    </span>
                    <span className="qt-chip-bar" aria-hidden="true"><i style={{ width: `${pct(done(t), t.available)}%` }} /></span>
                  </span>
                </button>
              );
            })}
          </div>
          {hidden > 1 && (
            <button type="button" className="qt-showall" aria-expanded={showAll} onClick={() => setShowAll((v) => !v)}>
              {showAll ? 'Show fewer topics' : `Show all ${subject.topics.length} topics`}
            </button>
          )}
        </section>

        <section className="qt-section" aria-labelledby="qt-setup">
          <div className="qt-section-head"><h3 id="qt-setup"><span className="qt-step">2</span> Set up</h3></div>
          <div className="qt-row">
            <div className="qt-group" role="group" aria-label="Number of questions">
              <span className="qt-label">Questions</span>
              <div className="qt-seg">
                {COUNTS.map((c) => (
                  <button key={c} type="button" className={count === c ? 'on' : ''} aria-pressed={count === c} disabled={c > pool && c !== COUNTS[0]} onClick={() => setCount(c)}>{c}</button>
                ))}
              </div>
            </div>
            <div className="qt-group" role="group" aria-label="Mode">
              <span className="qt-label">Mode</span>
              <div className="qt-seg">
                <button type="button" className={mode === 'practice' ? 'on' : ''} aria-pressed={mode === 'practice'} onClick={() => setMode('practice')}>Practice</button>
                <button type="button" className={mode === 'exam' ? 'on' : ''} aria-pressed={mode === 'exam'} onClick={() => setMode('exam')}>Exam (timed)</button>
              </div>
            </div>
            <div className="qt-group">
              <span className="qt-label">Questions to use</span>
              <label className="qt-switch">
                <input type="checkbox" role="switch" checked={newOnly} onChange={(e) => setNewOnly(e.target.checked)} disabled={total === tried && !newOnly} />
                <span className="qt-knob" aria-hidden="true" />
                <span>Never attempted only</span>
              </label>
            </div>
          </div>
          <p className="qt-hint">{mode === 'practice' ? 'Practice: no timer; see the answer and why after each question.' : `Exam: about ${minutes} min, the real paper's pace of 72 seconds a question.`}</p>
          <details className="qt-more">
            <summary>More options</summary>
            <label className="check"><input type="checkbox" name="negative" /> Negative marking (the real exam has none)</label>
          </details>
        </section>

        <div className="qt-cta">
          <div className="qt-recap" aria-live="polite">
            <div className="qt-tokens">
              {chosen.length === 0
                ? <span className="qt-token all">All {subject.name}</span>
                : chosen.map((t) => (
                  <span key={t.id} className="qt-token">{t.name}
                    <button type="button" aria-label={`Remove ${t.name}`} onClick={() => toggle(t.id)}>×</button>
                  </span>
                ))}
            </div>
            <p>
              {pool === 0
                ? 'Every question here is attempted. Turn off "Never attempted only" to practise them again.'
                : <><b>{total}</b> questions · <b>{tried}</b> attempted · <b className="g">{total - tried}</b> new{newOnly ? ' · using new only' : ''}</>}
            </p>
          </div>
          {pool === 0
            ? <button type="button" className="btn qt-start" disabled>No questions to start</button>
            : <SubmitButton className="btn qt-start" pendingText="Starting…">
                <span className="qt-start-main">Start {n} question{n === 1 ? '' : 's'} <span aria-hidden="true">→</span></span>
                <span className="qt-start-sub">{mode === 'exam' ? `Timed · ${minutes} min` : 'Practice · no timer'}</span>
              </SubmitButton>}
        </div>
      </form>
    </div>
  );
}
