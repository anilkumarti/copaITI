'use client';

import { useMemo, useState } from 'react';
import { byTopic, cellOf, CELL_TEXT, type Cell, type CQuestion } from '@/lib/challenges';

const ORDER: Cell[] = ['me', 'them', 'neither', 'both', 'skipped'];

// Question by question and topic by topic, for two students who took the same test.
export default function Comparison({ questions, opponent, hasThem }: { questions: CQuestion[]; opponent: string; hasThem: boolean }) {
  const cells = useMemo(() => questions.map((q) => cellOf(q)), [questions]);
  const counts = useMemo(() => Object.fromEntries(ORDER.map((c) => [c, cells.filter((x) => x === c).length])) as Record<Cell, number>, [cells]);
  const [filter, setFilter] = useState<Cell | 'all'>(hasThem && counts.them > 0 ? 'them' : 'all');
  const [open, setOpen] = useState<number | null>(null);
  const topics = useMemo(() => byTopic(questions), [questions]);
  const label = (c: Cell) => CELL_TEXT[c].replace('opponent', opponent.split(' ')[0]);
  const shown = questions.filter((_, i) => filter === 'all' || cells[i] === filter);

  return (
    <>
      <div className="card">
        <div className="card-head"><h2>Question by question</h2><span className="hint">Tap a number to see the question</span></div>
        {hasThem && (
          <div className="chips ch-filters" role="group" aria-label="Show">
            <button type="button" className={`chip${filter === 'all' ? ' on' : ''}`} aria-pressed={filter === 'all'} onClick={() => setFilter('all')}>All {questions.length}</button>
            {ORDER.map((c) => (
              <button key={c} type="button" className={`chip${filter === c ? ' on' : ''}`} aria-pressed={filter === c} onClick={() => setFilter(c)} disabled={!counts[c]}>
                <i className={`ch-dot ${c}`} aria-hidden="true" /> {label(c)} {counts[c]}
              </button>
            ))}
          </div>
        )}
        <div className="ch-grid" role="list">
          {questions.map((q, i) => (
            <button key={q.n} type="button" role="listitem" className={`ch-cell ${cells[i]}${filter !== 'all' && cells[i] !== filter ? ' dim' : ''}${open === q.n ? ' cur' : ''}`}
              title={`Q${q.n}: ${label(cells[i])}`} aria-label={`Question ${q.n}: ${label(cells[i])}`}
              onClick={() => { setOpen(q.n); document.getElementById(`chq-${q.n}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }); if (filter !== 'all' && cells[i] !== filter) setFilter('all'); }}>
              {q.n}
            </button>
          ))}
        </div>
      </div>

      <div className="ch-qs">
        {shown.map((q) => {
          const cell = cells[q.n - 1];
          return (
            <details key={q.n} id={`chq-${q.n}`} className={`card ch-q ${cell}`} open={open === q.n} onToggle={(e) => { if ((e.target as HTMLDetailsElement).open) setOpen(q.n); }}>
              <summary>
                <span className="ch-qn">Q{q.n}</span>
                <span className="ch-qstem">{q.stem_en}</span>
                <span className="ch-qtags">
                  <Tag who="You" k={q.mine} q={q} />
                  {hasThem && <Tag who={opponent.split(' ')[0]} k={q.theirs} q={q} />}
                </span>
              </summary>
              {q.stem_hi && <p className="muted" lang="hi">{q.stem_hi}</p>}
              {q.image && <img src={q.image} alt="" style={{ maxWidth: '100%' }} />}
              <ul className="ch-opts">
                {q.options.map((o) => (
                  <li key={o.key} className={o.key === q.correct ? 'right' : o.key === q.mine || o.key === q.theirs ? 'wrong' : ''}>
                    <b>{o.key}.</b> <span>{o.en}{o.hi ? <span className="muted" lang="hi"> / {o.hi}</span> : null}</span>
                    <span className="ch-who">
                      {o.key === q.correct && <em>Correct</em>}
                      {o.key === q.mine && <em>You</em>}
                      {hasThem && o.key === q.theirs && <em>{opponent.split(' ')[0]}</em>}
                    </span>
                  </li>
                ))}
              </ul>
              {(q.why_en || q.why_hi) && <p className="ch-why">{q.why_en}{q.why_hi && <span className="muted" lang="hi"> {q.why_hi}</span>}</p>}
              <p className="muted small" style={{ marginBottom: 0 }}>{q.subject} › {q.topic}{q.marks === 0 ? ' · not counted in the score' : ''}</p>
            </details>
          );
        })}
      </div>

      {hasThem && (
        <div className="card">
          <div className="card-head"><h2>Topic by topic</h2></div>
          <div className="ch-legend"><span><i className="ch-sw me" /> You</span><span><i className="ch-sw them" /> {opponent}</span></div>
          <div className="ch-topics">
            <table>
              <thead><tr><th scope="col">Topic</th><th scope="col"><span className="ch-long">Questions</span><abbr className="ch-short" title="Questions">Qs</abbr></th><th scope="col">You</th><th scope="col">{opponent.split(' ')[0]}</th><th scope="col" className="ch-barcol"><span className="sr-only">Chart</span></th></tr></thead>
              <tbody>
                {topics.map((t) => (
                  <tr key={t.key} className={t.mine > t.theirs ? 'ahead' : t.mine < t.theirs ? 'behind' : ''}>
                    <th scope="row"><span>{t.topic}</span><small className="muted">{t.subject}</small></th>
                    <td>{t.n}</td>
                    <td><b>{t.mine}</b>{t.myAcc !== null && <small className="muted"> {t.myAcc}%</small>}</td>
                    <td><b>{t.theirs}</b>{t.theirAcc !== null && <small className="muted"> {t.theirAcc}%</small>}</td>
                    <td className="ch-barcol" aria-hidden="true">
                      <div className="ch-bar"><i className="me" style={{ width: `${(100 * t.mine) / t.n}%` }} /></div>
                      <div className="ch-bar"><i className="them" style={{ width: `${(100 * t.theirs) / t.n}%` }} /></div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="muted small">Correct answers out of the questions in each topic; the percentage is accuracy on the questions answered.</p>
        </div>
      )}
    </>
  );
}

function Tag({ who, k, q }: { who: string; k: string | null; q: CQuestion }) {
  const s = !k ? 'skip' : k === q.correct ? 'ok' : 'bad';
  return <span className={`ch-tag ${s}`}>{who}: {!k ? 'skipped' : k === q.correct ? `${k} ✓` : `${k} ✗`}</span>;
}
