'use client';

import { useState, useTransition } from 'react';
import { draftHindi, saveHindi, saveNoteHindi } from '../../contentActions';

export type HindiRow = {
  id: string; version_id: string; stem_en: string; stem_hi: string | null; options: { key: string; en: string; hi?: string }[]; hi_status: string;
  correct_key: string; explanation_en: string | null; explanation_hi: string | null; subject: string; topic: string;
};
type Result = { ok: true; message: string } | { ok: false; error: string };

function useSave() {
  const [pending, start] = useTransition();
  const [res, setRes] = useState<Result | null>(null);
  const run = (f: () => Promise<Result>) => start(async () => { setRes(null); setRes(await f().catch(() => ({ ok: false as const, error: 'Could not save. Check your connection.' }))); });
  const note = res && <p role="status" className={res.ok ? 'muted' : 'error'} style={{ margin: 0 }}>{res.ok ? res.message : res.error}</p>;
  return { pending, run, note };
}

export function DraftAll({ ids }: { ids: string[] }) {
  const { pending, run, note } = useSave();
  return (
    <div className="card">
      <div className="form-row" style={{ alignItems: 'center' }}>
        <button type="button" className="btn" disabled={pending} onClick={() => run(() => draftHindi(ids))}>{pending ? 'Writing drafts…' : `Draft the first ${ids.length} with AI`}</button>
        {note ?? <span className="muted">Drafts are not shown to students.</span>}
      </div>
    </div>
  );
}

export function QuestionHindiCard({ row }: { row: HindiRow }) {
  const [stem, setStem] = useState(row.stem_hi ?? '');
  const [options, setOptions] = useState<Record<string, string>>(Object.fromEntries(row.options.map((o) => [o.key, o.hi ?? ''])));
  const [expl, setExpl] = useState(row.explanation_hi ?? '');
  const { pending, run, note } = useSave();
  const save = (approve: boolean) => run(() => saveHindi(row.version_id, { stem_hi: stem, options, explanation_hi: expl }, approve));
  return (
    <div className="card hi-edit">
      <div className="muted" style={{ fontSize: '0.85rem' }}>{row.subject} / {row.topic}</div>
      <p><b>{row.stem_en}</b></p>
      <textarea lang="hi" rows={2} value={stem} onChange={(e) => setStem(e.target.value)} aria-label="Question in Hindi" placeholder="Question in Hindi" />
      {row.options.map((o) => (
        <div key={o.key} className="hi-opt">
          <span>{o.key}. {o.en}{o.key === row.correct_key && <b> ✓</b>}</span>
          <input lang="hi" value={options[o.key]} onChange={(e) => setOptions((c) => ({ ...c, [o.key]: e.target.value }))} aria-label={`Option ${o.key} in Hindi`} />
        </div>
      ))}
      {row.explanation_en && <p className="muted" style={{ margin: 0 }}>{row.explanation_en}</p>}
      <textarea lang="hi" rows={2} value={expl} onChange={(e) => setExpl(e.target.value)} aria-label="Explanation in Hindi" placeholder="Explanation in Hindi" />
      <Buttons pending={pending} onSave={save} note={note} />
    </div>
  );
}

export function NoteHindiCard({ note: n }: { note: { id: string; title: string; body: string; title_hi: string | null; body_hi: string | null } }) {
  const [title, setTitle] = useState(n.title_hi ?? '');
  const [body, setBody] = useState(n.body_hi ?? '');
  const { pending, run, note } = useSave();
  return (
    <details className="card hi-edit">
      <summary><b>{n.title}</b></summary>
      <div className="hi-edit" style={{ marginTop: 12 }}>
        <details><summary>English text</summary><pre className="prompt-pre">{n.body}</pre></details>
        <input lang="hi" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Title in Hindi" aria-label="Title in Hindi" />
        <textarea lang="hi" rows={14} value={body} onChange={(e) => setBody(e.target.value)} placeholder="Note in Hindi, with the same headings, tables and lists" aria-label="Note in Hindi" />
        <Buttons pending={pending} note={note} onSave={(approve) => run(() => saveNoteHindi(n.id, title, body, approve))} />
      </div>
    </details>
  );
}

function Buttons({ pending, onSave, note }: { pending: boolean; onSave: (approve: boolean) => void; note: React.ReactNode }) {
  return (
    <div className="form-row" style={{ alignItems: 'center' }}>
      <button type="button" className="btn" disabled={pending} onClick={() => onSave(true)}>Approve</button>
      <button type="button" className="btn secondary" disabled={pending} onClick={() => onSave(false)}>Save draft</button>
      {note}
    </div>
  );
}
