'use client';

import { useEffect, useMemo, useState, useTransition } from 'react';
import {
  MAX_IMPORT, MAX_QUESTIONS, PAPER_FORMAT, SAMPLE_PAPER, autoSelect, buildPrompt, parsePaper, repairJson, resolvePaper,
  type Catalog, type PromptInput,
} from '@/lib/questionPaper';
import { SHEET_TEMPLATE, sheetToPaperJson } from '@/lib/sheetImport';
import { checkDuplicates, importPaper } from '../../actions';

type Subject = Catalog['subjects'][number];
type Topic = Catalog['topics'][number];

const TRACK_LABEL: Record<string, string> = { trade: 'Trade (COPA)', non_trade: 'Non-trade' };

// Shown inside the empty textarea so the format is always in front of the admin.
const PLACEHOLDER = `Paste the question paper JSON here, in this format:

{
  "format": "${PAPER_FORMAT}",
  "title": "Paper title",
  "questions": [
    {
      "subject": "python",       (optional: name of the subject)
      "topic": "control-flow",   (optional: name of the topic)
      "stem_en": "Question text",
      "options": [
        { "key": "A", "en": "Option A" },
        { "key": "B", "en": "Option B" },
        { "key": "C", "en": "Option C" },
        { "key": "D", "en": "Option D" }
      ],
      "correct": "B",
      "explanation_en": "Why B is correct",
      "marks": 1,
      "difficulty": 1
    }
  ]
}`;

export default function PaperWizard({ subjects, topics }: { subjects: Subject[]; topics: Topic[] }) {
  const catalog = useMemo<Catalog>(() => ({ subjects, topics }), [subjects, topics]);
  const [track, setTrack] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [topicId, setTopicId] = useState('');
  const [autoNote, setAutoNote] = useState('');
  const [count, setCount] = useState(20);
  const [level, setLevel] = useState<PromptInput['level']>('mixed');
  const [showPrompt, setShowPrompt] = useState(false);
  const [copied, setCopied] = useState(false);
  const [json, setJson] = useState('');
  const [previewedJson, setPreviewedJson] = useState<string | null>(null);
  const [showFormat, setShowFormat] = useState(false);
  const [error, setError] = useState('');
  const [pending, start] = useTransition();

  const result = useMemo(() => (json.trim() ? parsePaper(json) : null), [json]);
  const valid = result?.ok === true;

  // Fill the dropdowns from whatever category, subject and topic the JSON states.
  useEffect(() => {
    if (!result?.ok) { setAutoNote(''); return; }
    const picked = autoSelect(result.paper, catalog);
    if (picked.track) setTrack(picked.track);
    if (picked.subjectId) setSubjectId(picked.subjectId);
    else if (picked.track) setSubjectId((cur) => (subjects.find((s) => s.id === cur)?.track === picked.track ? cur : ''));
    if (picked.topicId) setTopicId(picked.topicId);
    const parts = [
      picked.track && TRACK_LABEL[picked.track],
      subjects.find((s) => s.id === picked.subjectId)?.name_en,
      topics.find((t) => t.id === picked.topicId)?.name_en,
    ].filter(Boolean);
    setAutoNote(parts.length ? `Selected from the JSON: ${parts.join(' · ')}` : '');
  }, [result, catalog, subjects, topics]);

  const placed = useMemo(
    () => (result?.ok ? resolvePaper(result.paper, { track, subjectId, topicId }, catalog) : null),
    [result, track, subjectId, topicId, catalog],
  );
  const placementOk = placed?.ok === true;
  const ready = valid && placementOk;
  const previewing = ready && previewedJson === json;

  const subjectOptions = subjects.filter((s) => s.track === track);
  const topicOptions = topics.filter((t) => t.subject_id === subjectId);

  // Count of questions per subject and topic, for the preview summary.
  const groups = useMemo(() => {
    if (!placed?.ok) return [];
    const m = new Map<string, { label: string; n: number }>();
    for (const p of placed.placements) {
      const k = `${p.subjectName} / ${p.topicName}`;
      m.set(k, { label: k, n: (m.get(k)?.n ?? 0) + 1 });
    }
    return [...m.values()];
  }, [placed]);

  const subjectRow = subjects.find((s) => s.id === subjectId);
  const topicRow = topics.find((t) => t.id === topicId);
  const promptText = useMemo(
    () => subjectRow && topicRow
      ? buildPrompt({ count, level, track: subjectRow.track, subjectSlug: subjectRow.slug, subjectName: subjectRow.name_en, topicSlug: topicRow.slug, topicName: topicRow.name_en })
      : '',
    [count, level, subjectRow, topicRow],
  );

  async function copyPrompt() {
    try {
      await navigator.clipboard.writeText(promptText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setShowPrompt(true); // clipboard blocked: show the text so it can be copied by hand
    }
  }

  function pretty() {
    try {
      setJson(JSON.stringify(JSON.parse(repairJson(json)?.text ?? json), null, 2));
    } catch {
      /* the error list already explains what is wrong */
    }
  }

  const [dupes, setDupes] = useState(false);

  // Spreadsheet import: paste cells from Excel or Google Sheets, or upload a CSV; it becomes the JSON below.
  const [sheetOpen, setSheetOpen] = useState(false);
  const [sheetText, setSheetText] = useState('');
  const [sheetTitle, setSheetTitle] = useState('');
  const [sheetErr, setSheetErr] = useState<string[]>([]);
  const [sheetOk, setSheetOk] = useState('');
  function convertSheet(text = sheetText) {
    const r = sheetToPaperJson(text, sheetTitle);
    if (!r.ok) { setSheetErr(r.errors); setSheetOk(''); return; }
    setSheetErr([]);
    setSheetOk(`${r.count} questions converted. Check the preview below.`);
    setJson(r.json);
    setPreviewedJson(null);
  }
  async function loadFile(f: File | undefined) {
    if (!f) return;
    if (/\.xlsx?$/i.test(f.name)) { setSheetErr(['Excel files cannot be read directly. In Excel use File > Save As > CSV, or select the cells and paste them here.']); return; }
    const text = await f.text();
    setSheetText(text);
    if (!sheetTitle) setSheetTitle(f.name.replace(/\.[^.]+$/, ''));
    convertSheet(text);
  }
  function downloadTemplate() {
    const url = URL.createObjectURL(new Blob([SHEET_TEMPLATE.replace(/\t/g, ',')], { type: 'text/csv' }));
    const a = document.createElement('a');
    a.href = url; a.download = 'questions-template.csv'; a.click();
    URL.revokeObjectURL(url);
  }

  // Duplicate check against the whole question bank, run when the preview opens.
  const [dupInfo, setDupInfo] = useState<{ key: string; list: { no: number; where: string }[]; error?: string } | null>(null);
  useEffect(() => {
    if (!previewing) return;
    let live = true;
    void checkDuplicates({ json, track, subjectId, topicId }).then((r) => { if (live) setDupInfo({ key: json, list: r.dupes, error: r.error }); });
    return () => { live = false; };
  }, [previewing, json, track, subjectId, topicId]);
  const dupMap = useMemo(() => new Map((dupInfo?.key === json ? dupInfo.list : []).map((d) => [d.no, d.where])), [dupInfo, json]);

  function save(publish: boolean, allowDuplicates = false) {
    setError('');
    setDupes(false);
    start(async () => {
      const res = await importPaper({ track, subjectId, topicId, json, publish, allowDuplicates });
      if (res?.error) {
        setError(res.error);
        setDupes(!!res.duplicates);
      }
    });
  }

  return (
    <div className="wizard">
      {/* 2. Category, subject, topic */}
      <section className="card step">
        <h2><span className="step-n">1</span> Topic and AI prompt</h2>
        {autoNote && <div className="notice info" style={{ marginBottom: 12 }}>{autoNote}</div>}
        {!autoNote && groups.length > 1 && (
          <div className="notice info" style={{ marginBottom: 12 }}>
            Each question is placed using the subject and topic written in the JSON: {groups.length} subject and topic groups.
          </div>
        )}
        <p className="muted" style={{ marginTop: 0 }}>
          Pick where the questions go. Questions that name their own subject and topic in the JSON use those instead.
        </p>
        <div className="choice-row" style={{ marginBottom: 14 }}>
          {(['trade', 'non_trade'] as const).map((v) => (
            <label key={v} className={`choice${track === v ? ' on' : ''}`}>
              <input
                type="radio"
                name="track"
                checked={track === v}
                onChange={() => { setTrack(v); setSubjectId(''); setTopicId(''); }}
              />
              {TRACK_LABEL[v]}
            </label>
          ))}
        </div>
        <div className="subject-form">
          <label className="field">
            Subject
            <select value={subjectId} disabled={!track} onChange={(e) => { setSubjectId(e.target.value); setTopicId(''); }}>
              <option value="">{track ? 'Choose a subject' : 'Choose a category first'}</option>
              {subjectOptions.map((s) => <option key={s.id} value={s.id}>{s.name_en}</option>)}
            </select>
          </label>
          <label className="field">
            Topic
            <select value={topicId} disabled={!subjectId} onChange={(e) => setTopicId(e.target.value)}>
              <option value="">{subjectId ? 'Choose a topic' : 'Choose a subject first'}</option>
              {topicOptions.map((t) => <option key={t.id} value={t.id}>{t.name_en}</option>)}
            </select>
          </label>
        </div>

        <div className="prompt-box">
          <h3>AI prompt</h3>
          <p className="muted" style={{ margin: '0 0 10px' }}>
            Ask ChatGPT, Claude or Gemini for the questions with this prompt. It already contains the exact format, your subject and topic names and the question count.
          </p>
          <div className="subject-form">
            <label className="field">
              Number of questions
              <input type="number" min={1} max={MAX_QUESTIONS} value={count} onChange={(e) => setCount(Number(e.target.value))} />
            </label>
            <label className="field">
              Level
              <select value={level} onChange={(e) => setLevel(e.target.value as PromptInput['level'])}>
                <option value="mixed">Mixed (all four levels)</option>
                <option value="easy">Easy</option>
                <option value="medium">Tough</option>
                <option value="hard">More tough</option>
              </select>
            </label>
          </div>
          <div className="save-row" style={{ marginTop: 12 }}>
            <button type="button" className="btn" disabled={!promptText} onClick={copyPrompt}>
              {copied ? 'Copied ✓' : 'Copy prompt'}
            </button>
            <button type="button" className="btn ghost" disabled={!promptText} onClick={() => setShowPrompt((v) => !v)}>
              {showPrompt ? 'Hide' : 'Show'} prompt
            </button>
          </div>
          {!promptText && <p className="muted" style={{ margin: '10px 0 0', fontSize: '0.88rem' }}>Choose a category, subject and topic to build the prompt.</p>}
          {promptText && showPrompt && <textarea className="json-box" style={{ minHeight: 200, marginTop: 12 }} readOnly value={promptText} aria-label="AI prompt" />}
          <p className="muted" style={{ margin: '10px 0 0', fontSize: '0.85rem' }}>
            AI can get answers wrong. Always read the preview and check every correct answer before publishing.
          </p>
        </div>
      </section>

      {/* 1. JSON */}
      <section className="card step">
        <h2><span className="step-n">2</span> Question paper JSON</h2>
        <div className="json-tools">
          <button type="button" className="btn secondary" onClick={() => setSheetOpen((v) => !v)}>{sheetOpen ? 'Hide' : 'Import from'} spreadsheet</button>
          <button type="button" className="btn secondary" onClick={() => setJson(SAMPLE_PAPER)}>Insert sample</button>
          <button type="button" className="btn secondary" onClick={pretty} disabled={!json.trim()}>Format JSON</button>
          <button type="button" className="btn ghost" onClick={() => setShowFormat((v) => !v)}>
            {showFormat ? 'Hide' : 'Show'} format guide
          </button>
        </div>

        {sheetOpen && (
          <div className="format-guide" style={{ marginTop: 12 }}>
            <p style={{ marginTop: 0 }}>
              One question per row. Columns: <code>subject</code>, <code>topic</code>, <code>question</code>, <code>A</code>, <code>B</code>, <code>C</code>, <code>D</code> (optional <code>E</code>, <code>F</code>), <code>correct</code> (a letter), <code>explanation</code>,
              <code>difficulty</code> (1 to 4), <code>marks</code>, <code>negative_marks</code>. Subject and topic use the names from the format guide. Up to {MAX_IMPORT} rows at a time.
            </p>
            <div className="json-tools">
              <label className="btn secondary" style={{ cursor: 'pointer' }}>
                Upload CSV
                <input type="file" accept=".csv,.tsv,.txt,text/csv" hidden onChange={(e) => { void loadFile(e.target.files?.[0]); e.target.value = ''; }} />
              </label>
              <button type="button" className="btn ghost" onClick={downloadTemplate}>Download template</button>
            </div>
            <label className="field" style={{ marginTop: 10 }}>
              Paper title
              <input value={sheetTitle} onChange={(e) => setSheetTitle(e.target.value)} placeholder="e.g. Computer hardware - set 2" maxLength={160} />
            </label>
            <textarea className="json-box" style={{ minHeight: 140, marginTop: 10 }} spellCheck={false} value={sheetText} onChange={(e) => setSheetText(e.target.value)}
              placeholder={'Or paste the cells here, including the header row (copy from Excel or Google Sheets).'} aria-label="Spreadsheet cells" />
            <div className="save-row" style={{ marginTop: 10 }}>
              <button type="button" className="btn" disabled={!sheetText.trim()} onClick={() => convertSheet()}>Convert to preview</button>
            </div>
            {sheetErr.length > 0 && (
              <div className="notice error" role="alert" style={{ marginTop: 10 }}>
                <ul className="issues">{sheetErr.slice(0, 12).map((e, i) => <li key={i}>{e}</li>)}{sheetErr.length > 12 && <li>…and {sheetErr.length - 12} more.</li>}</ul>
              </div>
            )}
            {sheetOk && <div className="notice ok" style={{ marginTop: 10 }}>{sheetOk}</div>}
          </div>
        )}

        {showFormat && (
          <div className="format-guide">
            <p>Every paper uses format <code>{PAPER_FORMAT}</code>. Fields marked * are required.</p>
            <ul>
              <li><code>format</code>*, <code>title</code>*, <code>questions</code>* (1 to 200)</li>
              <li>Each question: <code>stem_en</code>*, <code>options</code>* (2 to 6, keys A, B, C... in order, each with <code>en</code>*), <code>correct</code>* (an option key)</li>
              <li>
                <b>Where it goes</b> (all optional): <code>track</code> (<code>trade</code> or <code>non_trade</code>), <code>subject</code> and <code>topic</code> names from the list below.
                Put them on the paper to apply to every question, or on a question to override. Anything missing uses the dropdowns in step 2.
              </li>
              <li>Optional: <code>explanation_en</code> (recommended), <code>marks</code> (default 1), <code>negative_marks</code> (used only when a student turns on negative marking for practice; the real exam has none), <code>difficulty</code> 1 to 4 (1 more easy, 2 easy, 3 tough, 4 more tough; students get one batch per level), <code>source_year</code>, and Hindi text in <code>stem_hi</code>, <code>explanation_hi</code>, option <code>hi</code></li>
              <li>Any other field is rejected, so typos such as <code>answer</code> are caught.</li>
            </ul>
            <pre>{SAMPLE_PAPER}</pre>
            <p><b>Subject and topic names</b></p>
            <div className="name-list">
              {(['trade', 'non_trade'] as const).map((t) => (
                <div key={t}>
                  <div className="muted" style={{ fontWeight: 600, margin: '6px 0 2px' }}>{TRACK_LABEL[t]}</div>
                  {subjects.filter((s) => s.track === t).map((s) => (
                    <div key={s.id} className="name-row">
                      <code>{s.slug}</code>
                      <span className="muted">{topics.filter((x) => x.subject_id === s.id).map((x) => x.slug).join(', ')}</span>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        )}

        <textarea
          className="json-box"
          style={json ? undefined : { minHeight: 460 }}
          spellCheck={false}
          value={json}
          onChange={(e) => setJson(e.target.value)}
          placeholder={PLACEHOLDER}
          aria-label="Question paper JSON"
        />

        {result === null && <div className="notice info">Paste your JSON to check it.</div>}
        {result?.ok === false && (
          <div className="notice error" role="alert">
            <b>{result.errors.length} problem{result.errors.length === 1 ? '' : 's'} to fix:</b>
            <ul className="issues">
              {result.errors.slice(0, 15).map((e, i) => <li key={i}>{e.message}</li>)}
              {result.errors.length > 15 && <li>…and {result.errors.length - 15} more.</li>}
            </ul>
          </div>
        )}
        {result?.ok === true && (
          <div className="notice ok">
            <b>Valid.</b> {result.paper.questions.length} question{result.paper.questions.length === 1 ? '' : 's'} in “{result.paper.title}”.
            {result.warnings.length > 0 && (
              <ul className="issues">
                {result.warnings.slice(0, 5).map((w, i) => <li key={i}>Warning: {w.message}</li>)}
                {result.warnings.length > 5 && <li>…and {result.warnings.length - 5} more warnings.</li>}
              </ul>
            )}
          </div>
        )}

        {placed?.ok === false && (
          <div className="notice error" role="alert" style={{ marginTop: 12, marginBottom: 0 }}>
            <b>{placed.errors.length} question{placed.errors.length === 1 ? '' : 's'} cannot be placed:</b>
            <ul className="issues">
              {placed.errors.slice(0, 10).map((e, i) => <li key={i}>{e.message}</li>)}
              {placed.errors.length > 10 && <li>…and {placed.errors.length - 10} more.</li>}
            </ul>
          </div>
        )}
      </section>

      {/* 3. Preview */}
      <section className={`card step${ready ? '' : ' locked'}`}>
        <h2><span className="step-n">3</span> Preview</h2>
        {!ready ? (
          <p className="muted">Fix the JSON and the placement above to unlock the preview.</p>
        ) : !previewing ? (
          <>
            <p className="muted">Check every question, its subject, options, correct answer and explanation before publishing.</p>
            <button type="button" className="btn" onClick={() => setPreviewedJson(json)}>Preview paper</button>
          </>
        ) : (
          <>
            <div className="preview-head">
              <b>{result.paper.title}</b>
              <span className="muted">{result.paper.questions.length} questions</span>
              {dupInfo?.key === json && (dupInfo.error
                ? <div className="notice error" style={{ marginTop: 8 }}>Duplicate check failed: {dupInfo.error}</div>
                : dupMap.size > 0
                  ? <div className="notice error" style={{ marginTop: 8 }}><b>{dupMap.size} of these questions already exist</b> in the question bank (marked below). Remove them, or import anyway.</div>
                  : <div className="notice ok" style={{ marginTop: 8 }}>No duplicates found in the existing question bank.</div>)}
              {dupInfo?.key !== json && <div className="muted" style={{ marginTop: 8 }}>Checking for duplicates…</div>}
              <div className="chips" style={{ marginTop: 8 }}>
                {groups.map((g) => <span key={g.label} className="chip">{g.label} · {g.n}</span>)}
              </div>
            </div>
            {result.paper.questions.map((q, i) => {
              const where = placed?.ok ? placed.placements[i] : null;
              return (
                <div className="review none" key={i}>
                  <div className="meta">
                    <span>{dupMap.has(i + 1) && <span className="badge" style={{ background: '#fee2e2', color: '#991b1b', marginRight: 6 }}>Already exists: {dupMap.get(i + 1)}</span>}Question {i + 1} · +{q.marks ?? 1}{q.difficulty ? ` · level ${q.difficulty}` : ''}</span>
                    {where && (
                      <span className={`badge ${where.track === 'trade' ? 'trade' : 'nontrade'}`}>
                        {where.subjectName} / {where.topicName}
                      </span>
                    )}
                  </div>
                  <p style={{ fontSize: '1rem', color: 'var(--text)', whiteSpace: 'pre-wrap' }}>{q.stem_en}</p>
                  {q.stem_hi && <p className="muted" style={{ whiteSpace: 'pre-wrap' }}>{q.stem_hi}</p>}
                  <ul>
                    {q.options.map((o) => (
                      <li key={o.key} className={o.key === q.correct ? 'correct' : ''}>
                        <b>{o.key}.</b> {o.en}{o.hi ? <span className="muted"> · {o.hi}</span> : null}
                        {o.key === q.correct && <span style={{ float: 'right' }}>✓ Correct answer</span>}
                      </li>
                    ))}
                  </ul>
                  {q.explanation_en
                    ? <div className="explain">{q.explanation_en}</div>
                    : <div className="explain muted">No explanation provided.</div>}
                </div>
              );
            })}
          </>
        )}
      </section>

      {/* 4. Save */}
      <section className="card step">
        <h2><span className="step-n">4</span> Save</h2>
        {!ready && <p className="muted">The JSON must be valid and every question needs a subject and topic.</p>}
        {ready && !previewing && <p className="muted">Open the preview to enable publishing. You can save a draft without it.</p>}
        {error && <div className="notice error" role="alert">{error}</div>}
        {dupes && (
          <div className="save-row" style={{ marginBottom: 10 }}>
            <button type="button" className="btn secondary" disabled={pending} onClick={() => save(false, true)}>Import anyway as draft</button>
            <button type="button" className="btn secondary" disabled={pending || !previewing} onClick={() => save(true, true)}>Import anyway and publish</button>
          </div>
        )}
        <div className="save-row">
          <button type="button" className="btn secondary" disabled={!ready || pending} onClick={() => save(false)}>
            {pending ? 'Saving…' : 'Save as draft'}
          </button>
          <button type="button" className="btn" disabled={!ready || !previewing || pending} onClick={() => save(true)}>
            {pending ? 'Saving…' : 'Save & publish'}
          </button>
        </div>
        <p className="muted" style={{ fontSize: '0.85rem', margin: '10px 0 0' }}>
          Published questions are available to students straight away. You can unpublish a paper from the papers list.
        </p>
      </section>
    </div>
  );
}
