'use client';

import { useState } from 'react';
import { startAttempt } from '@/app/actions';
import Icon from '@/components/Icon';
import SubmitButton from '@/components/SubmitButton';

export type QuickTestTopic = { id: string; name: string; available: number; weak: boolean };
export type QuickTestSubject = { id: string; name: string; track: string; current: boolean; topics: QuickTestTopic[] };

const COUNTS = [5, 10, 25, 50, 100];
const SECONDS_EACH = 72; // exam mode: the real paper's 2 hours for 100 questions

// "Your test": a custom test in a few taps, set up for what the student is studying now.
// Starts the same test as the custom test on a subject's page (startAttempt).
export default function QuickTest({ subjects, start }: { subjects: QuickTestSubject[]; start: { subject: string; topic: string } }) {
  const [subjectId, setSubjectId] = useState(start.subject);
  const [topicId, setTopicId] = useState(start.topic);
  const [count, setCount] = useState(25);
  const [mode, setMode] = useState<'practice' | 'exam'>('practice');
  const subject = subjects.find((s) => s.id === subjectId) ?? subjects[0];
  if (!subject) return null;
  const topic = subject.topics.find((t) => t.id === topicId);
  const pool = topic ? topic.available : subject.topics.reduce((n, t) => n + t.available, 0);
  const n = Math.min(count, pool);
  const minutes = Math.round((n * SECONDS_EACH) / 60);

  return (
    <div className="qt-wrap">
    <span className="qt-blob a" aria-hidden="true" /><span className="qt-blob b" aria-hidden="true" /><span className="qt-blob c" aria-hidden="true" />
    <form action={startAttempt} className="qt" aria-labelledby="qt-title">
      <input type="hidden" name="track" value={subject.track} />
      <input type="hidden" name="subject_id" value={subject.id} />
      <input type="hidden" name="topic_id" value={topic?.id ?? ''} />
      <input type="hidden" name="count" value={n} />
      <input type="hidden" name="mode" value={mode} />

      <div className="qt-head">
        <h2 id="qt-title"><span className="qt-icon" aria-hidden="true"><Icon name="bolt" size={19} /></span> Your test</h2>
        <label className="qt-subject">
          <span className="sr-only">Subject</span>
          <select value={subject.id} onChange={(e) => { setSubjectId(e.target.value); setTopicId(''); }}>
            {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}{s.current ? ' · studying now' : ''}</option>)}
          </select>
        </label>
      </div>

      <div className="qt-group" role="group" aria-label="Topic">
        <span className="qt-label">Topic</span>
        <div className="qt-pills">
          <button type="button" className={`qt-pill${!topic ? ' on' : ''}`} aria-pressed={!topic} onClick={() => setTopicId('')}>
            All {subject.name}
          </button>
          {subject.topics.map((t) => (
            <button key={t.id} type="button" className={`qt-pill${topic?.id === t.id ? ' on' : ''}`} aria-pressed={topic?.id === t.id} onClick={() => setTopicId(t.id)}>
              {t.name}{t.weak && <span className="qt-weak">weak</span>}
            </button>
          ))}
        </div>
      </div>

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
      </div>
      <p className="qt-hint muted">
        {mode === 'practice' ? 'No timer. See the answer and why after each question.' : `Timed: about ${minutes} min, the real paper's pace (72 seconds a question).`}
      </p>

      <div className="qt-foot">
        <label className="check"><input type="checkbox" name="unattempted" /> New questions only</label>
        <details className="qt-more">
          <summary>More options</summary>
          <label className="check"><input type="checkbox" name="negative" /> Negative marking (the real exam has none)</label>
        </details>
      </div>

      {pool === 0
        ? <button type="button" className="btn qt-start" disabled>No questions here yet</button>
        : <SubmitButton className="btn qt-start" pendingText="Starting…">{`Start ${n} question${n === 1 ? '' : 's'} · ${topic ? topic.name : `All ${subject.name}`}`}</SubmitButton>}
    </form>
    </div>
  );
}
