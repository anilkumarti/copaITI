'use client';

import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { PYQ_COLUMNS } from '@/lib/pyqImport';
import { previewPyq, savePyq, type PyqInput, type PyqPreview } from '../../pyqActions';

// Import of original questions, from the PYQ tab of a Google Sheet or pasted JSON, CSV or cells. Nothing is saved before the preview.
export default function PyqImport() {
  const router = useRouter();
  const [link, setLink] = useState('');
  const [text, setText] = useState('');
  const [p, setP] = useState<PyqPreview | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();
  const input: PyqInput = link.trim() ? { link: link.trim() } : { text };
  const lost = { ok: false, text: 'Could not reach the server. Check your connection and preview again.' };
  const change = (f: () => void) => { f(); setP(null); };

  const preview = () => start(async () => {
    setMsg(null); setP(null);
    try { const r = await previewPyq(input); if (r.ok) setP(r.preview); else setMsg({ ok: false, text: r.error }); } catch { setMsg(lost); }
  });
  const save = () => start(async () => {
    if (!p) return;
    try { const r = await savePyq({ ...input, hash: p.hash }); setMsg({ ok: r.ok, text: r.message }); setP(null); if (r.ok) router.refresh(); } catch { setMsg(lost); }
  });
  const add = p?.groups.reduce((n, g) => n + g.add, 0) ?? 0;

  return (
    <>
      <div className="card">
        <div className="card-head"><h2>Import questions</h2></div>
        <form className="hi-edit" onSubmit={(e) => { e.preventDefault(); preview(); }}>
          <label className="field">Link to the PYQ tab of your Google Sheet<input type="url" value={link} onChange={(e) => change(() => setLink(e.target.value))} placeholder="https://docs.google.com/spreadsheets/d/…#gid=…" /></label>
          <label className="field">Or paste JSON, CSV or the copied cells<textarea rows={5} value={text} disabled={!!link.trim()} onChange={(e) => change(() => setText(e.target.value))} /></label>
          <div><button className="btn" disabled={pending || (!link.trim() && !text.trim())}>{pending && !p ? 'Checking…' : 'Preview'}</button></div>
        </form>
        <details className="plain-fold" style={{ margin: '12px 0 0' }}>
          <summary>Format</summary>
          <p>Open the PYQ tab before you copy the sheet’s address, so that the link points to that tab. Columns: <code>{PYQ_COLUMNS.join(', ')}</code>.</p>
          <p><code>question_id</code> is the paper’s reference and the question’s place in the paper, such as <code>copa-2024-09-30-s1-q012</code>. The same question in two shifts has two ids, so both are kept.</p>
          <p><code>language</code> is the language of the original: <code>en</code>, <code>hi</code>, <code>both</code>, or <code>en, hi translated</code> when the Hindi is a translation. <code>answer_verified</code> is <code>official</code>, <code>unofficial</code> or <code>unverified</code>. Where the official key is on record, it decides. Optional columns: <code>official_id, cancelled, difficulty, explanation_hi</code> and <code>option_a_hi</code> to <code>option_d_hi</code>.</p>
          <p>JSON uses <code>&quot;format&quot;: &quot;copa-iti-questions/v1&quot;</code> and the same names inside <code>questions</code>. The usual <code>options</code> list and <code>correct</code> work too. Values shared by every question can stand once in <code>&quot;paper&quot;</code>.</p>
        </details>
      </div>
      {msg && <div className={`notice ${msg.ok ? 'ok' : 'error'}`} role="status">{msg.text}</div>}
      {p && (
        <div className="card">
          <div className="card-head"><h2>Preview</h2><span className="hint">{add} new, {p.rejected.length} rejected</span></div>
          {p.groups.map((g) => (
            <div key={g.paper.ref} className="mini-row">
              <div>
                <b>{g.title}</b>{!g.known && <> <span className="badge open">New paper</span></>}
                <div className="muted">
                  {g.add} to add{g.add > 0 && ` (${[g.official && `${g.official} official`, g.unofficial && `${g.unofficial} unofficial`, g.unverified && `${g.unverified} unverified`].filter(Boolean).join(', ')} answers${g.cancelled ? `, ${g.cancelled} cancelled` : ''})`}
                  {g.same > 0 && `, ${g.same} already saved`}. {g.add > 0 && (g.publish ? 'Published at once.' : 'Saved as a draft.')}
                </div>
                {g.different.length > 0 && <div className="error">Already saved with other wording, so left alone: {g.different.join(', ')}. Open the question to correct it.</div>}
              </div>
            </div>
          ))}
          {p.rejected.length > 0 && <ul className="sheet-rows">{p.rejected.slice(0, 100).map((r) => <li key={r.line}><b>Row {r.line}</b> {r.text}<br /><span className="error">{r.why}</span></li>)}</ul>}
          <button type="button" className="btn" disabled={pending || add === 0} onClick={save} style={{ marginTop: 12 }}>{pending ? 'Saving…' : `Save ${add} ${add === 1 ? 'question' : 'questions'}`}</button>
        </div>
      )}
    </>
  );
}
