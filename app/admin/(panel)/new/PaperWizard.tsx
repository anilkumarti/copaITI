'use client';

import { useMemo, useState, useTransition } from 'react';
import { PAPER_FORMAT, SAMPLE_PAPER, parsePaper } from '@/lib/questionPaper';
import { importPaper } from '../../actions';

type Subject = { id: string; track: string; name_en: string };
type Topic = { id: string; subject_id: string; name_en: string };

export default function PaperWizard({ subjects, topics }: { subjects: Subject[]; topics: Topic[] }) {
  const [track, setTrack] = useState<'trade' | 'non_trade' | ''>('');
  const [subjectId, setSubjectId] = useState('');
  const [topicId, setTopicId] = useState('');
  const [json, setJson] = useState('');
  const [previewedJson, setPreviewedJson] = useState<string | null>(null);
  const [showFormat, setShowFormat] = useState(false);
  const [error, setError] = useState('');
  const [pending, start] = useTransition();

  const result = useMemo(() => (json.trim() ? parsePaper(json) : null), [json]);
  const valid = result?.ok === true;
  const previewing = valid && previewedJson === json;
  const subjectOptions = subjects.filter((s) => s.track === track);
  const topicOptions = topics.filter((t) => t.subject_id === subjectId);
  const ready = valid && !!track && !!subjectId && !!topicId;

  const subjectName = subjects.find((s) => s.id === subjectId)?.name_en;
  const topicName = topics.find((t) => t.id === topicId)?.name_en;

  function pretty() {
    try {
      setJson(JSON.stringify(JSON.parse(json), null, 2));
    } catch {
      /* the error list already explains what is wrong */
    }
  }

  function save(publish: boolean) {
    setError('');
    start(async () => {
      const res = await importPaper({ track, subjectId, topicId, json, publish });
      if (res?.error) setError(res.error);
    });
  }

  return (
    <div className="wizard">
      {/* 1. Category */}
      <section className="card step">
        <h2><span className="step-n">1</span> Category</h2>
        <div className="choice-row">
          {([['trade', 'Trade (COPA)'], ['non_trade', 'Non-trade']] as const).map(([v, label]) => (
            <label key={v} className={`choice${track === v ? ' on' : ''}`}>
              <input
                type="radio"
                name="track"
                checked={track === v}
                onChange={() => { setTrack(v); setSubjectId(''); setTopicId(''); }}
              />
              {label}
            </label>
          ))}
        </div>
      </section>

      {/* 2. Subject and topic */}
      <section className={`card step${track ? '' : ' locked'}`}>
        <h2><span className="step-n">2</span> Subject and topic</h2>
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
      </section>

      {/* 3. JSON */}
      <section className="card step">
        <h2><span className="step-n">3</span> Question paper JSON</h2>
        <div className="json-tools">
          <button type="button" className="btn secondary" onClick={() => setJson(SAMPLE_PAPER)}>Insert sample</button>
          <button type="button" className="btn secondary" onClick={pretty} disabled={!json.trim()}>Format JSON</button>
          <button type="button" className="btn ghost" onClick={() => setShowFormat((v) => !v)}>
            {showFormat ? 'Hide' : 'Show'} format guide
          </button>
        </div>

        {showFormat && (
          <div className="format-guide">
            <p>Every paper uses format <code>{PAPER_FORMAT}</code>. Fields marked * are required.</p>
            <ul>
              <li><code>format</code>*, <code>title</code>*, <code>questions</code>* (1 to 200)</li>
              <li>Each question: <code>stem_en</code>*, <code>options</code>* (2 to 6, keys A, B, C... in order, each with <code>en</code>*), <code>correct</code>* (an option key)</li>
              <li>Optional: <code>explanation_en</code> (recommended), <code>marks</code> (default 1), <code>negative_marks</code> (default 0.25), <code>difficulty</code> 1 to 3, <code>source_year</code>, and Hindi text in <code>stem_hi</code>, <code>explanation_hi</code>, option <code>hi</code></li>
              <li>Any other field is rejected, so typos such as <code>answer</code> are caught.</li>
            </ul>
            <pre>{SAMPLE_PAPER}</pre>
          </div>
        )}

        <textarea
          className="json-box"
          spellCheck={false}
          value={json}
          onChange={(e) => setJson(e.target.value)}
          placeholder={`Paste the question paper JSON here, or press "Insert sample".`}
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
      </section>

      {/* 4. Preview */}
      <section className={`card step${valid ? '' : ' locked'}`}>
        <h2><span className="step-n">4</span> Preview</h2>
        {!valid ? (
          <p className="muted">Fix the JSON above to unlock the preview.</p>
        ) : !previewing ? (
          <>
            <p className="muted">Check every question, option, correct answer and explanation before publishing.</p>
            <button type="button" className="btn" onClick={() => setPreviewedJson(json)}>Preview paper</button>
          </>
        ) : (
          <>
            <div className="preview-head">
              <b>{result.paper.title}</b>
              <span className="muted">{track === 'trade' ? 'Trade' : 'Non-trade'} · {subjectName ?? 'no subject yet'} · {topicName ?? 'no topic yet'}</span>
            </div>
            {result.paper.questions.map((q, i) => (
              <div className="review none" key={i}>
                <div className="meta">
                  <span>Question {i + 1} · +{q.marks ?? 1} / −{q.negative_marks ?? 0.25}{q.difficulty ? ` · level ${q.difficulty}` : ''}</span>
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
            ))}
          </>
        )}
      </section>

      {/* 5. Save */}
      <section className="card step">
        <h2><span className="step-n">5</span> Save</h2>
        {!ready && (
          <p className="muted">
            {!track || !subjectId || !topicId ? 'Choose a category, subject and topic. ' : ''}
            {!valid ? 'The JSON must be valid. ' : ''}
          </p>
        )}
        {ready && !previewing && <p className="muted">Open the preview to enable publishing. You can save a draft without it.</p>}
        {error && <div className="notice error" role="alert">{error}</div>}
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
