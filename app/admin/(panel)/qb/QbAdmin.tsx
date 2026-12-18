'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import type { Criteria } from '@/lib/qb';
import { IMPORTANCE_LABEL, QTYPES, QTYPE_LABEL, type Importance, type QbOption } from '@/lib/qbCore';
import { addSource, analyseBatch, bulkStatus, confirmReplace, findRepeatsAll, importSheet, saveCriteria, setVisible, updateItem, type ItemPatch } from './actions';

type Msg = { ok: boolean; text: string } | null;
const Note = ({ m }: { m: Msg }) => (m ? <div className={`notice ${m.ok ? 'ok' : 'error'}`} role="status">{m.text}</div> : null);

export function AddSource() {
  const [link, setLink] = useState('');
  const [m, setM] = useState<Msg>(null);
  const [busy, go] = useTransition();
  const router = useRouter();
  return (
    <div className="card">
      <h2>Add a paper file</h2>
      <ol className="muted qb-steps">
        <li>Run <code>npm run qb:extract -- your-file.pdf</code> on your computer. It writes one <code>qb-….json</code> file per COPA paper.</li>
        <li>Upload the files to your Drive folder and share each as <b>Anyone with the link can view</b>.</li>
        <li>Paste a file&apos;s link here. It is checked, and its questions wait for review.</li>
      </ol>
      <form onSubmit={(e) => { e.preventDefault(); go(async () => { const r = await addSource(link); setM(r.ok ? { ok: true, text: r.message } : { ok: false, text: r.error }); if (r.ok) { setLink(''); router.refresh(); } }); }}>
        <label className="sr-only" htmlFor="qb-link">Drive file link</label>
        <input id="qb-link" className="input" placeholder="https://drive.google.com/file/d/…/view" value={link} onChange={(e) => setLink(e.target.value)} required />
        <button className="btn" disabled={busy || !link.trim()} style={{ marginTop: 8 }}>{busy ? 'Checking…' : 'Add file'}</button>
      </form>
      <Note m={m} />
    </div>
  );
}

export function ReplaceChoice({ sourceId, summary }: { sourceId: string; summary: string }) {
  const [m, setM] = useState<Msg>(null);
  const [busy, go] = useTransition();
  const router = useRouter();
  const act = (accept: boolean) => go(async () => { const r = await confirmReplace(sourceId, accept); setM(r.ok ? { ok: true, text: r.message } : { ok: false, text: r.error }); router.refresh(); });
  return (
    <div className="notice info" style={{ marginTop: 8 }}>
      A newer file is waiting: {summary}
      <div className="qb-actions" style={{ marginTop: 6 }}>
        <button className="btn" disabled={busy} onClick={() => act(true)}>Use the newer file</button>
        <button className="btn ghost" disabled={busy} onClick={() => act(false)}>Keep the current one</button>
      </div>
      <Note m={m} />
    </div>
  );
}

export function VisibleToggle({ sourceId, visible }: { sourceId: string; visible: boolean }) {
  const [busy, go] = useTransition();
  const router = useRouter();
  return (
    <button className={`btn ${visible ? 'ghost' : 'secondary'}`} disabled={busy} onClick={() => go(async () => { await setVisible(sourceId, !visible); router.refresh(); })}>
      {visible ? 'Shown · hide' : 'Hidden · show'}
    </button>
  );
}

/** Runs the AI over a paper in small batches until it is done, waiting when Groq's per-minute limit is reached. */
export function AnalyseButton({ sourceId, left }: { sourceId: string; left: number }) {
  const [state, setState] = useState('');
  const [running, setRunning] = useState(false);
  const router = useRouter();
  const run = async (redo: boolean) => {
    setRunning(true);
    let done = 0;
    let tries = 0;
    for (let i = 0; i < 60; i++) {
      setState(`Analysing… ${done} done`);
      const r = await analyseBatch(sourceId, redo && i === 0);
      if (!r.ok) {
        // Groq's free tier allows only so much per minute: wait and carry on, a few times.
        if (/busy/i.test(r.error) && tries < 4) { tries++; setState(`AI busy, waiting a minute… ${done} done`); await new Promise((ok) => setTimeout(ok, 60000)); continue; }
        setState(r.error); break;
      }
      tries = 0;
      done += Number(r.message.match(/^(\d+)/)?.[1] ?? 0);
      if (!r.left || redo) { setState(`${done} analysed.`); break; }
    }
    setRunning(false);
    router.refresh();
  };
  return (
    <div style={{ marginTop: 4 }}>
      <button className="btn ghost" disabled={running} onClick={() => run(false)}>{left ? `Analyse ${left} left` : 'All analysed'}</button>
      {state && <small className="muted" role="status"> {state}</small>}
    </div>
  );
}

export function RepeatsButton() {
  const [m, setM] = useState<Msg>(null);
  const [busy, go] = useTransition();
  const router = useRouter();
  return (
    <>
      <button className="btn secondary" disabled={busy} onClick={() => go(async () => { const r = await findRepeatsAll(); setM(r.ok ? { ok: true, text: r.message } : { ok: false, text: r.error }); router.refresh(); })}>
        {busy ? 'Comparing…' : 'Find repeats across papers'}
      </button>
      <Note m={m} />
    </>
  );
}

export function ImportSheet() {
  const [text, setText] = useState('');
  const [m, setM] = useState<Msg>(null);
  const [notes, setNotes] = useState<string[]>([]);
  const [busy, go] = useTransition();
  const router = useRouter();
  return (
    <details style={{ marginTop: 12 }}>
      <summary>Import an edited sheet</summary>
      <p className="muted">Choose the CSV file, or paste the rows copied from Excel or Google Sheets, header row included.</p>
      <input type="file" accept=".csv,.tsv,.txt" onChange={(e) => e.target.files?.[0]?.text().then(setText)} />
      <textarea className="input" rows={5} value={text} onChange={(e) => setText(e.target.value)} placeholder="source,paper,q_no,…" style={{ marginTop: 8 }} />
      <button className="btn" disabled={busy || !text.trim()} style={{ marginTop: 8 }} onClick={() => go(async () => {
        const r = await importSheet(text);
        setM(r.ok ? { ok: true, text: r.message } : { ok: false, text: r.error });
        setNotes(r.notes ?? []);
        router.refresh();
      })}>{busy ? 'Importing…' : 'Import'}</button>
      <Note m={m} />
      {notes.length > 0 && <ul className="muted">{notes.map((n) => <li key={n}>{n}</li>)}</ul>}
    </details>
  );
}

export type ReviewRow = {
  key: string; sourceId: string; qno: number; paper: string; stem: string; status: string; importance: string | null; relevance: number | null;
  subject: string | null; topic: string | null; difficulty: number | null; confidence: number | null; flags: string[]; answer: string; repeats: number; dup: boolean;
  changed: boolean;
};
const STATUS_BADGE: Record<string, string> = { approved: 'ok', pending: 'open', needs_correction: 'bad', rejected: 'neutral', duplicate: 'neutral', out_of_syllabus: 'neutral' };
export const statusText = (s: string) => s.replace(/_/g, ' ');

export function ReviewTable({ rows }: { rows: ReviewRow[] }) {
  const [sel, setSel] = useState<Set<string>>(new Set());
  const [m, setM] = useState<Msg>(null);
  const [busy, go] = useTransition();
  const router = useRouter();
  const all = rows.length > 0 && rows.every((r) => sel.has(r.key));
  const bulk = (status: string) => go(async () => {
    const r = await bulkStatus([...sel], status);
    setM(r.ok ? { ok: true, text: r.message } : { ok: false, text: r.error });
    setSel(new Set());
    router.refresh();
  });
  return (
    <>
      <div className="qb-bulk" aria-live="polite">
        <span>{sel.size} selected</span>
        <button className="btn" disabled={busy || !sel.size} onClick={() => bulk('approved')}>Approve</button>
        <button className="btn ghost" disabled={busy || !sel.size} onClick={() => bulk('rejected')}>Reject</button>
        <button className="btn ghost" disabled={busy || !sel.size} onClick={() => bulk('needs_correction')}>Needs correction</button>
        <button className="btn ghost" disabled={busy || !sel.size} onClick={() => bulk('pending')}>Back to pending</button>
      </div>
      <Note m={m} />
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <table className="qb-table">
          <thead>
            <tr>
              <th><input type="checkbox" aria-label="Select all on this page" checked={all} onChange={() => setSel(all ? new Set() : new Set(rows.map((r) => r.key)))} /></th>
              <th>Question</th><th>Status</th><th>Category</th><th>Checks</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.key}>
                <td><input type="checkbox" aria-label={`Select question ${r.qno} of ${r.paper}`} checked={sel.has(r.key)} onChange={() => { const n = new Set(sel); if (n.has(r.key)) n.delete(r.key); else n.add(r.key); setSel(n); }} /></td>
                <td data-label="Question">
                  <Link href={`/admin/qb/item/${r.sourceId}/${r.qno}`}><b>Q{r.qno}</b> {r.stem ? (r.stem.length > 140 ? `${r.stem.slice(0, 140)}…` : r.stem) : <i>(no English text)</i>}</Link>
                  <small>{r.paper} · answer {r.answer || '—'}</small>
                </td>
                <td data-label="Status">
                  <span className={`badge ${STATUS_BADGE[r.status] ?? 'neutral'}`}>{statusText(r.status)}</span>
                  {r.changed && <small>changed since approval</small>}
                </td>
                <td data-label="Category">
                  {r.subject ? <>{r.subject}{r.topic ? ` / ${r.topic}` : ''}</> : <span className="muted">Uncategorised</span>}
                  <small>
                    {r.importance ? IMPORTANCE_LABEL[r.importance as Importance] : 'Not analysed'}{r.relevance !== null ? ` · ${r.relevance}/100` : ''}
                    {r.difficulty ? ` · level ${r.difficulty}` : ''}
                  </small>
                </td>
                <td data-label="Checks">
                  {r.confidence !== null && <small>extraction {Math.round(r.confidence * 100)}%</small>}
                  {r.repeats > 0 && <small>asked in {r.repeats + 1} papers</small>}
                  {r.dup && <small className="qb-warn">exact copy of an earlier question</small>}
                  {r.flags.length > 0 && <small className="muted">{r.flags.slice(0, 3).join(', ')}{r.flags.length > 3 ? '…' : ''}</small>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!rows.length && <div className="empty">No questions match.</div>}
      </div>
    </>
  );
}

export type EditorInit = {
  sourceId: string; qno: number; status: string; subject: string | null; topic: string | null; outcome: string | null; importance: string | null;
  difficulty: number | null; qtype: string | null; answer_status: string; admin_note: string | null;
  text: { stem_en: string; stem_hi: string; options: QbOption[]; correct: string; explanation_en: string; explanation_hi: string };
};

export function ItemEditor({ init, subjects }: { init: EditorInit; subjects: { slug: string; topics: string[] }[] }) {
  const [v, setV] = useState(init);
  const [m, setM] = useState<Msg>(null);
  const [busy, go] = useTransition();
  const router = useRouter();
  const set = <K extends keyof EditorInit>(k: K, val: EditorInit[K]) => setV((x) => ({ ...x, [k]: val }));
  const setT = (k: keyof EditorInit['text'], val: string) => setV((x) => ({ ...x, text: { ...x.text, [k]: val } }));
  const setOpt = (i: number, k: 'en' | 'hi', val: string) => setV((x) => ({ ...x, text: { ...x.text, options: x.text.options.map((o, j) => (j === i ? { ...o, [k]: val } : o)) } }));
  const topics = subjects.find((s) => s.slug === v.subject)?.topics ?? [];
  const textChanged = JSON.stringify(v.text) !== JSON.stringify(init.text);
  const save = (status?: string) => go(async () => {
    const patch: ItemPatch = {
      subject: v.subject, topic: v.topic, outcome: v.outcome, importance: v.importance, difficulty: v.difficulty, qtype: v.qtype,
      answer_status: v.answer_status, admin_note: v.admin_note, ...(textChanged ? { text: v.text } : {}), ...(status ? { status } : {}),
    };
    // Only send the classification fields that the admin actually changed, so the AI can still fill the rest later.
    (['subject', 'topic', 'outcome', 'importance', 'difficulty', 'qtype'] as const).forEach((k) => { if (v[k] === init[k]) delete patch[k]; });
    if (v.answer_status === init.answer_status) delete patch.answer_status;
    const r = await updateItem(v.sourceId, v.qno, patch);
    setM(r.ok ? { ok: true, text: status ? `Saved and marked ${statusText(status)}.` : r.message } : { ok: false, text: r.error });
    router.refresh();
  });
  const sel = (label: string, value: string, opts: [string, string][], on: (x: string) => void) => (
    <label className="qb-field">{label}
      <select className="input" value={value} onChange={(e) => on(e.target.value)}>{opts.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
    </label>
  );

  return (
    <div className="card qb-editor">
      <h2>Review and correct</h2>
      <div className="qb-grid">
        {sel('Subject', v.subject ?? '', [['', 'Uncategorised / needs review'], ...subjects.map((s): [string, string] => [s.slug, s.slug])], (x) => setV((p) => ({ ...p, subject: x || null, topic: null })))}
        {sel('Topic', v.topic ?? '', [['', '(none)'], ...topics.map((t): [string, string] => [t, t])], (x) => set('topic', x || null))}
        {sel('Importance', v.importance ?? '', [['', 'Not set'], ...Object.entries(IMPORTANCE_LABEL)], (x) => set('importance', x || null))}
        {sel('Difficulty', String(v.difficulty ?? ''), [['', 'Not set'], ['1', '1 · More easy'], ['2', '2 · Easy'], ['3', '3 · Tough'], ['4', '4 · More tough']], (x) => set('difficulty', x ? Number(x) : null))}
        {sel('Question type', v.qtype ?? '', [['', 'Not set'], ...QTYPES.map((t): [string, string] => [t, QTYPE_LABEL[t]])], (x) => set('qtype', x || null))}
        {sel('Answer', v.answer_status, [['official', 'Official (board key)'], ['verified', 'Verified by admin'], ['unverified', 'Unverified']], (x) => set('answer_status', x))}
      </div>
      <label className="qb-field">Learning outcome <input className="input" value={v.outcome ?? ''} onChange={(e) => set('outcome', e.target.value || null)} /></label>

      <details open={!init.text.stem_en || init.text.options.some((o) => !o.en)}>
        <summary>Edit the question text{textChanged ? ' (changed)' : ''}</summary>
        <p className="muted">The original from the PDF is kept; your edit is stored as a correction on top of it.</p>
        <label className="qb-field">Question (English)<textarea className="input" rows={3} value={v.text.stem_en} onChange={(e) => setT('stem_en', e.target.value)} /></label>
        <label className="qb-field">Question (Hindi)<textarea className="input" rows={3} value={v.text.stem_hi} onChange={(e) => setT('stem_hi', e.target.value)} lang="hi" /></label>
        {v.text.options.map((o, i) => (
          <div key={o.key} className="qb-opt">
            <b>{o.key}</b>
            <input className="input" aria-label={`Option ${o.key} English`} value={o.en} onChange={(e) => setOpt(i, 'en', e.target.value)} />
            <input className="input" aria-label={`Option ${o.key} Hindi`} lang="hi" value={o.hi ?? ''} onChange={(e) => setOpt(i, 'hi', e.target.value)} />
          </div>
        ))}
        {sel('Correct answer', v.text.correct, [['', '—'], ...v.text.options.map((o): [string, string] => [o.key, o.key])], (x) => setT('correct', x))}
        {v.text.correct !== init.text.correct && <p className="qb-warn">Changing the answer makes it unverified until you mark it verified.</p>}
        <label className="qb-field">Explanation (English)<textarea className="input" rows={3} value={v.text.explanation_en} onChange={(e) => setT('explanation_en', e.target.value)} /></label>
        <label className="qb-field">Explanation (Hindi)<textarea className="input" rows={3} value={v.text.explanation_hi} onChange={(e) => setT('explanation_hi', e.target.value)} lang="hi" /></label>
      </details>
      <label className="qb-field">Admin note <input className="input" value={v.admin_note ?? ''} onChange={(e) => set('admin_note', e.target.value || null)} /></label>

      <div className="qb-actions" style={{ marginTop: 12 }}>
        <button className="btn" disabled={busy} onClick={() => save('approved')}>Save and approve</button>
        <button className="btn secondary" disabled={busy} onClick={() => save()}>Save</button>
        <button className="btn ghost" disabled={busy} onClick={() => save('needs_correction')}>Needs correction</button>
        <button className="btn ghost" disabled={busy} onClick={() => save('duplicate')}>Duplicate</button>
        <button className="btn ghost" disabled={busy} onClick={() => save('out_of_syllabus')}>Out of syllabus</button>
        <button className="btn ghost" disabled={busy} onClick={() => save('rejected')}>Reject</button>
        {init.status !== 'pending' && <button className="btn ghost" disabled={busy} onClick={() => save('pending')}>Restore to pending</button>}
      </div>
      <Note m={m} />
    </div>
  );
}

const CRITERIA_TEXT: Record<keyof Criteria, [string, string]> = {
  syllabus: ['Syllabus', 'Subject, topic and learning outcome, mapped to this app\'s COPA syllabus (DGT CTS based).'],
  exam: ['Exam', 'Exam name, year, date, shift, paper and question id. Read from the file, never guessed.'],
  importance: ['Importance', 'Very high to not relevant, with a 0–100 relevance score and its reasons.'],
  difficulty: ['Difficulty', 'Level 1 more easy, 2 easy, 3 tough, 4 more tough.'],
  qtype: ['Question type', 'Conceptual, factual, practical, numerical, application, command/shortcut, code.'],
  frequency: ['Past-paper frequency', 'Asked once, in several papers, or a repeated concept. Counted across the papers added here.'],
};

export function CriteriaForm({ init }: { init: Criteria }) {
  const [c, setC] = useState(init);
  const [m, setM] = useState<Msg>(null);
  const [busy, go] = useTransition();
  return (
    <form className="card" onSubmit={(e) => { e.preventDefault(); go(async () => { const r = await saveCriteria(c); setM(r.ok ? { ok: true, text: r.message } : { ok: false, text: r.error }); }); }}>
      {(Object.keys(CRITERIA_TEXT) as (keyof Criteria)[]).map((k) => (
        <label key={k} className="qb-check">
          <input type="checkbox" checked={c[k]} onChange={(e) => setC({ ...c, [k]: e.target.checked })} />
          <span><b>{CRITERIA_TEXT[k][0]}</b><small>{CRITERIA_TEXT[k][1]}</small></span>
        </label>
      ))}
      <button className="btn" disabled={busy}>{busy ? 'Saving…' : 'Save settings'}</button>
      <Note m={m} />
    </form>
  );
}
