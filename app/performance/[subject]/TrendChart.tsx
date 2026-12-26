'use client';

import { useEffect, useRef, useState } from 'react';
import { SHORT_SET, type TrendInsights, type TrendPoint } from '@/lib/performance';

const ACC = 'var(--brand-600)';
const SCORE = '#c2410c';
const day = (at: string) => new Date(at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', timeZone: 'Asia/Kolkata' });

/** Accuracy per test (dots), its 5-test trend (line) and the student's average (dashed), oldest to newest. */
export default function TrendChart({ points, titles, ins }: { points: TrendPoint[]; titles: string[]; ins: TrendInsights }) {
  const [hot, setHot] = useState<number | null>(null);
  // Drawn at the box's real width, so labels stay readable on a phone instead of shrinking with the picture.
  const box = useRef<HTMLDivElement>(null);
  const [W, setW] = useState(640);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.max(280, Math.round(e.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const narrow = W < 480;
  const H = narrow ? 210 : 230, left = 40, right = narrow ? 58 : 70, top = 18, bottom = 30;
  const y = (v: number) => top + ((100 - v) / 100) * (H - top - bottom);
  const x = (i: number) => (points.length === 1 ? (left + W - right) / 2 : left + 8 + (i * (W - left - right - 16)) / (points.length - 1));
  const path = (vals: (number | null)[]) => vals.map((v, i) => (v === null ? null : `${x(i)},${y(Math.max(0, v))}`)).filter(Boolean).join(' ');
  const last = [...ins.rolling].reverse().find((v) => v !== null) ?? null;
  const lastI = ins.rolling.lastIndexOf(last);

  // Date ticks: the first test of each day, thinned to about 6 that do not collide.
  const ticks: number[] = [];
  points.forEach((p, i) => { if (i === 0 || day(p.at) !== day(points[i - 1].at)) ticks.push(i); });
  const shownTicks = ticks.filter((t, k) => k === 0 || x(t) - x(ticks[k - 1]) > 0).reduce<number[]>((out, t) => (out.length && x(t) - x(out[out.length - 1]) < (narrow ? 62 : 70) ? out : [...out, t]), []);

  const p = hot === null ? null : points[hot];
  const tipLeft = hot === null ? 0 : Math.min(Math.max((x(hot) / W) * 100, 14), 86);
  const delta = ins.recent?.delta ?? null;

  return (
    <div className="pf-trend">
      <p className="pf-trend-head">{ins.headline}</p>
      <div className="pf-trend-stats">
        <div><span>Your average</span><b>{ins.average === null ? '–' : `${ins.average}%`}</b><small>all answers in these tests</small></div>
        <div>
          <span>{ins.recent ? `Last ${ins.recent.size} tests` : 'Recent'}</span>
          <b>{ins.recent ? `${ins.recent.now}%` : '–'}</b>
          <small className={delta === null ? '' : delta >= 5 ? 'up' : delta <= -5 ? 'down' : ''}>
            {delta === null ? 'needs more tests' : `${delta > 0 ? '▲ +' : delta < 0 ? '▼ ' : ''}${delta} vs the ${ins.recent?.size} before`}
          </small>
        </div>
        <div><span>Best test</span><b>{ins.best ? `${ins.best.accuracy}%` : '–'}</b><small>{ins.best ? day(points[ins.best.i].at) : ''}{ins.worst && ins.best && ins.worst.i !== ins.best.i ? ` · lowest ${ins.worst.accuracy}%` : ''}</small></div>
        <div><span>Consistency</span><b>{ins.steady === 'steady' ? 'Steady' : ins.steady === 'mixed' ? 'Some ups and downs' : ins.steady === 'swings' ? 'Big swings' : '–'}</b><small>{ins.steady === 'swings' ? 'revise weak topics before tests' : ins.steady ? 'of your 5-test trend' : 'needs 5 tests'}</small></div>
      </div>

      <div className="pf-legend">
        <span><i className="dot" /> Each test</span>
        <span><i style={{ background: ACC, height: 3 }} /> Trend (last 5 tests)</span>
        {ins.average !== null && <span><i className="dash" /> Your average</span>}
        {ins.scoreDiffers && <span><i style={{ background: SCORE }} /> Score after negative marking</span>}
      </div>

      <div className="pf-trend-plot" ref={box} onMouseLeave={() => setHot(null)}>
        <svg className="pf-chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Accuracy in each of your last ${points.length} tests. ${ins.headline}`}>
          {[0, 25, 50, 75, 100].map((g) => (
            <g key={g}>
              <line x1={left} x2={W - right} y1={y(g)} y2={y(g)} stroke="var(--border)" strokeWidth="1" />
              <text x={left - 8} y={y(g) + 4} fontSize="11" fill="var(--muted)" textAnchor="end">{g}%</text>
            </g>
          ))}
          {ins.average !== null && (
            <g>
              <line x1={left} x2={W - right} y1={y(ins.average)} y2={y(ins.average)} stroke="var(--muted)" strokeWidth="1.5" strokeDasharray="5 4" />
              <text x={W - right + 6} y={y(ins.average) + 4} fontSize="11" fill="var(--muted)">avg {ins.average}%</text>
            </g>
          )}
          {hot !== null && <line x1={x(hot)} x2={x(hot)} y1={top} y2={H - bottom} stroke="var(--border-strong, #cbd5e1)" strokeWidth="1" />}
          {ins.scoreDiffers && points.length > 1 && <polyline points={path(points.map((q) => (q.accuracy === null ? null : q.scorePct)))} fill="none" stroke={SCORE} strokeWidth="1.5" strokeDasharray="2 3" />}
          {points.map((q, i) => q.accuracy !== null && (
            <circle key={q.id} cx={x(i)} cy={y(q.accuracy)} r={hot === i ? 6 : q.n < SHORT_SET ? 3.5 : 4.5}
              fill={q.n < SHORT_SET ? 'var(--card, #fff)' : ACC} fillOpacity={q.n < SHORT_SET ? 1 : 0.35}
              stroke={ACC} strokeOpacity={0.7} strokeWidth="1.5" />
          ))}
          {points.length > 1 && <polyline className="pf-line-draw" pathLength={1} points={path(ins.rolling)} fill="none" stroke={ACC} strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />}
          {last !== null && (
            <g>
              <circle cx={x(lastI)} cy={y(last)} r="5" fill={ACC} stroke="#fff" strokeWidth="2" />
              <text x={W - right + 6} y={y(last) + (ins.average !== null && Math.abs(last - ins.average) < 6 ? (last >= ins.average ? -8 : 14) : 4)} fontSize="12" fontWeight="700" fill="var(--text)">now {last}%</text>
            </g>
          )}
          {shownTicks.map((i) => (
            <text key={i} x={x(i)} y={H - 8} fontSize="11" fill="var(--muted)" textAnchor={i === 0 ? 'start' : 'middle'}>{day(points[i].at)}</text>
          ))}
          {points.map((q, i) => (
            <a key={`hit-${q.id}`} href={`/result/${q.id}`} aria-label={`${titles[i]}, ${day(q.at)}: ${q.accuracy ?? 'no'}% accuracy, ${q.correct} of ${q.answered} right. Open the test`}
              onMouseEnter={() => setHot(i)} onFocus={() => setHot(i)} onBlur={() => setHot(null)}>
              <rect x={x(i) - Math.max(6, (W - left - right) / points.length / 2)} y={top} width={Math.max(12, (W - left - right) / points.length)} height={H - top - bottom} fill="transparent" />
            </a>
          ))}
        </svg>
        {p && (
          <div className="pf-tip" style={{ left: `${tipLeft}%` }} role="status">
            <b>{titles[hot as number]}</b>
            <span>{day(p.at)} · {p.n} {p.n === 1 ? 'question' : 'questions'}</span>
            <span><b>{p.accuracy ?? '–'}%</b> right · {p.correct} of {p.answered} answered</span>
            {ins.scoreDiffers && p.negative && <span>Score {p.scorePct}% after negative marking</span>}
            {ins.rolling[hot as number] !== null && <span>Trend here: {ins.rolling[hot as number]}%</span>}
            {p.n < SHORT_SET && <span className="muted">Short set: one question moves it a lot</span>}
            <span className="muted">Click to open this test</span>
          </div>
        )}
      </div>
      {ins.short > 0 && <p className="pf-trend-note muted">Hollow dots are short sets of under {SHORT_SET} questions. They swing a lot, so the trend line weighs every test by how many questions you answered.</p>}
    </div>
  );
}
