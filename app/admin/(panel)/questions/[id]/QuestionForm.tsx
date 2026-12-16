'use client';

import { useState, useTransition } from 'react';
import { saveQuestion } from '../../../actions';

type Form = { stem: string; options: { key: string; en: string }[]; correct: string; explanation: string; topic: string; difficulty: number; year: string };

export default function QuestionForm({ id, version, openReports, initial, groups }: {
  id: string; version: string; openReports: number; initial: Form; groups: { name: string; topics: { id: string; name: string }[] }[];
}) {
  const [f, setF] = useState(initial);
  const [resolve, setResolve] = useState(openReports > 0);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const set = (patch: Partial<Form>) => setF((cur) => ({ ...cur, ...patch }));
  const changed = JSON.stringify(f) !== JSON.stringify(initial);

  return (
    <form
      className="card q-edit"
      onSubmit={(e) => {
        e.preventDefault();
        setError(null);
        start(async () => {
          const res = await saveQuestion({
            id, version, resolve: resolve && openReports > 0,
            item: { stem_en: f.stem, options: f.options, correct: f.correct, explanation_en: f.explanation, topic_id: f.topic, difficulty: f.difficulty, source_year: f.year },
          });
          if (res?.error) setError(res.error);
        });
      }}
    >
      <label className="field">Question<textarea rows={4} required maxLength={2000} value={f.stem} onChange={(e) => set({ stem: e.target.value })} /></label>
      <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
        <legend className="muted" style={{ marginBottom: 8, fontWeight: 600, fontSize: '0.82rem' }}>Options. Select the correct one.</legend>
        {f.options.map((o, i) => (
          <div className="q-opt" key={o.key}>
            <input type="radio" name="correct" aria-label={`Option ${o.key} is correct`} checked={f.correct === o.key} onChange={() => set({ correct: o.key })} />
            <b>{o.key}</b>
            <input aria-label={`Option ${o.key}`} required value={o.en} onChange={(e) => set({ options: f.options.map((x, j) => (j === i ? { ...x, en: e.target.value } : x)) })} />
          </div>
        ))}
      </fieldset>
      <label className="field">Explanation<textarea rows={3} value={f.explanation} onChange={(e) => set({ explanation: e.target.value })} /></label>
      <div className="grid">
        <label className="field">
          Topic
          <select value={f.topic} onChange={(e) => set({ topic: e.target.value })}>
            {groups.map((g) => <optgroup key={g.name} label={g.name}>{g.topics.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</optgroup>)}
          </select>
        </label>
        <label className="field">Difficulty (1 easy to 4 hard)<input type="number" min={1} max={4} required value={f.difficulty} onChange={(e) => set({ difficulty: Number(e.target.value) })} /></label>
        <label className="field">Exam year (if from a past paper)<input type="number" min={1990} max={2100} value={f.year} onChange={(e) => set({ year: e.target.value })} /></label>
      </div>
      {openReports > 0 && <label className="check"><input type="checkbox" checked={resolve} onChange={(e) => setResolve(e.target.checked)} /> This fixes the {openReports === 1 ? 'open report' : `${openReports} open reports`}</label>}
      {error && <div className="notice error" role="alert">{error}</div>}
      <div className="form-row"><button className="btn" disabled={pending || !changed}>{pending ? 'Saving…' : 'Save question'}</button></div>
    </form>
  );
}
