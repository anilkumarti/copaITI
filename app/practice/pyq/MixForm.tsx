'use client';

import { useState } from 'react';
import { startOfficialMix } from '@/app/actions';
import SubmitButton from '@/components/SubmitButton';

export type MixCount = { ref: string; year: number; subject: string; topic: string; n: number };
type Named = { id: string; name: string };

// Untimed practice from the original questions: any years, one paper or all, one subject or topic.
export default function MixForm({ counts, papers, subjects }: { counts: MixCount[]; papers: { ref: string; year: number; label: string }[]; subjects: (Named & { topics: Named[] })[] }) {
  const all = [...new Set(papers.map((p) => p.year))];
  const [years, setYears] = useState<number[]>([]);
  const [ref, setRef] = useState('');
  const [subject, setSubject] = useState('');
  const [topic, setTopic] = useState('');
  const inYears = (y: number) => years.length === 0 || years.includes(y);
  const match = (c: MixCount) => inYears(c.year) && (!ref || c.ref === ref) && (!subject || c.subject === subject) && (!topic || c.topic === topic);
  const n = counts.filter(match).reduce((a, c) => a + c.n, 0);
  const topics = subjects.find((s) => s.id === subject)?.topics ?? [];

  return (
    <form action={startOfficialMix} className="card pyq-filter">
      <fieldset className="pyq-years">
        <legend>Years</legend>
        {all.map((y) => (
          <label key={y} className="check">
            <input type="checkbox" name="year" value={y} checked={years.includes(y)} onChange={(e) => { setRef(''); setYears(e.target.checked ? [...years, y] : years.filter((x) => x !== y)); }} /> {y}
          </label>
        ))}
      </fieldset>
      <div className="pyq-fields">
        <label className="field">Paper
          <select name="ref" value={ref} onChange={(e) => setRef(e.target.value)}>
            <option value="">All papers</option>
            {papers.filter((p) => inYears(p.year)).map((p) => <option key={p.ref} value={p.ref}>{p.label}</option>)}
          </select>
        </label>
        <label className="field">Subject
          <select name="subject" value={subject} onChange={(e) => { setSubject(e.target.value); setTopic(''); }}>
            <option value="">All subjects</option>
            {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </label>
        <label className="field">Topic
          <select name="topic" value={topic} onChange={(e) => setTopic(e.target.value)} disabled={!subject}>
            <option value="">{subject ? 'All topics' : 'Choose a subject first'}</option>
            {topics.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
        </label>
        <label className="field">Questions
          <select name="count" defaultValue="20">{[10, 20, 50, 100].map((c) => <option key={c} value={c}>Up to {c}</option>)}</select>
        </label>
      </div>
      <div className="pyq-go">
        {n > 0 ? <SubmitButton className="btn" pendingText="Starting…">Start practice</SubmitButton> : <button type="button" className="btn" disabled>Start practice</button>}
        <span className="muted" role="status">{n} {n === 1 ? 'question matches' : 'questions match'}. No time limit, and you can check each answer as you go.</span>
      </div>
    </form>
  );
}
