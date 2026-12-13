'use client';

import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { generateChallenge } from '@/app/challenge/actions';
import { LoaderBlock } from '@/components/Loader';

export default function ChallengeTest({ subjectId, topics, signedIn }: { subjectId: string; topics: { id: string; name: string }[]; signedIn: boolean }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [topicId, setTopicId] = useState('');
  const [count, setCount] = useState(10);
  const [level, setLevel] = useState<3 | 4>(3);
  const [mode, setMode] = useState<'practice' | 'exam'>('practice');

  if (!signedIn) {
    return (
      <div className="card custom-test" style={{ marginTop: 16 }}>
        <b>Challenge test</b> <span className="muted">· AI-written, tougher questions. </span>
        <a href="/signup">Sign up free</a> to use it.
      </div>
    );
  }
  return (
    <details className="card custom-test" style={{ marginTop: 16 }}>
      <summary><b>Random test</b> <span className="badge neutral">AI</span> <span className="muted">· fresh, tougher exam-style questions</span></summary>
      {pending ? (
        <LoaderBlock text="Writing and checking your questions… about 20 seconds" minHeight={180} />
      ) : (
        <div className="subject-form" style={{ marginTop: 14 }}>
          <label className="field">
            Topic
            <select value={topicId} onChange={(e) => setTopicId(e.target.value)}>
              <option value="">Any topic in this subject</option>
              {topics.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
          </label>
          <label className="field">
            Difficulty
            <select value={level} onChange={(e) => setLevel(Number(e.target.value) === 4 ? 4 : 3)}>
              <option value={3}>Tough</option>
              <option value={4}>More tough</option>
            </select>
          </label>
          <label className="field">
            Questions
            <select value={count} onChange={(e) => setCount(Number(e.target.value))}>
              <option value={5}>5</option><option value={10}>10</option><option value={15}>15</option>
            </select>
          </label>
          <label className="field">
            Mode
            <select value={mode} onChange={(e) => setMode(e.target.value === 'exam' ? 'exam' : 'practice')}>
              <option value="practice">Practice — untimed</option>
              <option value="exam">Exam — timed, 72 seconds each</option>
            </select>
          </label>
          {error && <div className="notice error">{error}</div>}
          <div className="actions">
            <span className="muted" style={{ fontSize: '0.85rem' }}>AI-written practice in the exam style, answer-checked by a second AI. Report any question that looks wrong. Up to 3 a day.</span>
            <button
              type="button"
              className="btn"
              onClick={() =>
                start(async () => {
                  setError(null);
                  const res = await generateChallenge({ subjectId, topicId: topicId || null, count, level, mode });
                  if (res.ok) router.push(`/test/${res.attemptId}`);
                  else setError(res.error);
                })
              }
            >
              Generate and start
            </button>
          </div>
        </div>
      )}
    </details>
  );
}
