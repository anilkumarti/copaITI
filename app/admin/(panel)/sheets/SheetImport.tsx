'use client';

import Link from 'next/link';
import { useState, useTransition } from 'react';
import { SHEET_COLUMNS, SHEET_TEMPLATE } from '@/lib/sheetImport';
import { applySheet, previewSheet, type SheetPreview } from '../../sheetActions';

export default function SheetImport() {
  const [link, setLink] = useState('');
  const [title, setTitle] = useState('');
  const [publish, setPublish] = useState(false);
  const [useChanges, setUseChanges] = useState(true);
  const [p, setP] = useState<SheetPreview | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();
  const [copied, setCopied] = useState(false);
  const lost = { ok: false, text: 'Could not reach the server. Check your connection and preview again.' };

  const preview = () => start(async () => {
    setMsg(null); setP(null);
    try {
      const r = await previewSheet(link);
      if (r.ok) setP(r.preview); else setMsg({ ok: false, text: r.error });
    } catch { setMsg(lost); }
  });
  const save = () => start(async () => {
    if (!p) return;
    try {
      const r = await applySheet({ title, publish, fresh: p.fresh, changed: useChanges ? p.changed : [] });
      setMsg({ ok: r.ok, text: r.message }); setP(null);
    } catch { setMsg(lost); }
  });
  const total = p ? p.fresh.length + (useChanges ? p.changed.length : 0) : 0;

  return (
    <>
      <div className="card">
        <form className="hi-edit" onSubmit={(e) => { e.preventDefault(); preview(); }}>
          <label className="field">Google Sheets link<input type="url" required value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://docs.google.com/spreadsheets/d/…" /></label>
          <p className="muted" style={{ margin: 0 }}>In the sheet choose Share, then “Anyone with the link can view”. Anyone who has that link can also see the answers, so keep it private and stop sharing after the import.</p>
          <div><button className="btn" disabled={pending}>{pending && !p ? 'Reading the sheet…' : 'Preview'}</button></div>
        </form>
        <details className="plain-fold" style={{ margin: '12px 0 0' }}>
          <summary>Columns the sheet needs</summary>
          <p>The first row holds the names: <code>{SHEET_COLUMNS.slice(0, 14).join(', ')}</code>. Subject and topic use the names from the <Link href="/admin/new">New paper</Link> format guide. Leave <code>id</code> blank for new questions. Rows are matched to saved questions by <code>id</code>, or by the same wording.</p>
          <button type="button" className="btn secondary" onClick={() => { navigator.clipboard.writeText(SHEET_TEMPLATE).then(() => setCopied(true), () => {}); }}>{copied ? 'Copied ✓' : 'Copy a starting row'}</button>
        </details>
      </div>
      {msg && <div className={`notice ${msg.ok ? 'ok' : 'error'}`} role="status">{msg.text}</div>}

      {p && (
        <>
          <div className="card">
            <div className="card-head"><h2>Preview</h2><span className="hint">{p.fresh.length} new, {p.changed.length} changed, {p.same} the same, {p.rejected.length} rejected</span></div>
            {total + p.changed.length === 0 ? <p className="muted" style={{ margin: 0 }}>There is nothing to save.</p> : (
              <div className="hi-edit">
                {p.fresh.length > 0 && <label className="field">Name of the new paper<input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={140} placeholder="From Google Sheets" /></label>}
                {p.fresh.length > 0 && <label className="check"><input type="checkbox" checked={publish} onChange={(e) => setPublish(e.target.checked)} /> Publish the new questions now. Otherwise they are saved as a draft paper.</label>}
                {p.changed.length > 0 && <label className="check"><input type="checkbox" checked={useChanges} onChange={(e) => setUseChanges(e.target.checked)} /> Update the {p.changed.length} changed {p.changed.length === 1 ? 'question' : 'questions'}. Students see updates to published questions at once.</label>}
                <div><button type="button" className="btn" disabled={pending || total === 0} onClick={save}>{pending ? 'Saving…' : `Save ${total} ${total === 1 ? 'question' : 'questions'}`}</button></div>
              </div>
            )}
          </div>
          {p.rejected.length > 0 && <Group title={`Rejected (${p.rejected.length})`} open>{p.rejected.map((r) => <li key={r.line}><b>Row {r.line}</b> {r.text}<br /><span className="error">{r.why}</span></li>)}</Group>}
          {p.changed.length > 0 && (
            <Group title={`Changed (${p.changed.length})`} open>
              {p.changed.map((c) => (
                <li key={c.line}><b>Row {c.line}</b> <Link href={`/admin/questions/${c.id}`}>{c.q.stem_en}</Link>
                  {c.changes.map((x) => <div key={x.field} className="muted"><b>{x.field}:</b> <del>{x.from || 'empty'}</del> → <ins>{x.to}</ins></div>)}
                </li>
              ))}
            </Group>
          )}
          {p.fresh.length > 0 && (
            <Group title={`New (${p.fresh.length})`}>
              {p.fresh.map((f) => <li key={f.line}><b>Row {f.line}</b> {f.q.stem_en}<div className="muted">{f.place} · Answer: {f.q.correct}. {f.q.options.find((o) => o.key === f.q.correct)?.en}</div></li>)}
            </Group>
          )}
        </>
      )}
    </>
  );
}

function Group({ title, open = false, children }: { title: string; open?: boolean; children: React.ReactNode }) {
  return <details className="card" open={open}><summary><b>{title}</b></summary><ul className="sheet-rows">{children}</ul></details>;
}
