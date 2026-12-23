import { formatDate } from '@/lib/format';
import type { Bucket, Report } from '@/lib/performance';

// Small SVG charts for the subject performance page. Every mark has a <title> for hover, and the same numbers are in the tables.

const ACC = 'var(--brand-600)';
const SCORE = '#c2410c';

/** Accuracy and score per test, oldest to newest. Both are percentages, so they share one 0–100 axis. */
export function TrendChart({ points }: { points: Report['trend'] }) {
  const W = 640, H = 200, left = 34, right = 16, top = 16, bottom = 26;
  const y = (v: number) => top + ((100 - v) / 100) * (H - top - bottom);
  const x = (i: number) => (points.length === 1 ? (left + W - right) / 2 : left + 10 + (i * (W - left - right - 20)) / (points.length - 1));
  const line = (key: 'accuracy' | 'scorePct') => points.map((p, i) => (p[key] === null ? null : `${x(i)},${y(Math.max(0, p[key] as number))}`)).filter(Boolean).join(' ');
  return (
    <>
      <div className="pf-legend">
        <span><i style={{ background: ACC }} /> Accuracy</span>
        <span><i style={{ background: SCORE }} /> Score (with negative marking where the test had it)</span>
      </div>
      <svg className="pf-chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Accuracy and score in each test, oldest to newest">
        {[0, 25, 50, 75, 100].map((g) => (
          <g key={g}>
            <line x1={left} x2={W - right} y1={y(g)} y2={y(g)} stroke="var(--border)" strokeWidth="1" />
            <text x={left - 8} y={y(g) + 4} fontSize="11" fill="var(--muted)" textAnchor="end">{g}</text>
          </g>
        ))}
        {points.length > 1 && <polyline points={line('scorePct')} fill="none" stroke={SCORE} strokeWidth="2" strokeLinejoin="round" />}
        {points.length > 1 && <polyline points={line('accuracy')} fill="none" stroke={ACC} strokeWidth="2" strokeLinejoin="round" />}
        {points.map((p, i) => (
          <a key={p.id} href={`/result/${p.id}`}>
            <title>{`${formatDate(p.at)} · ${p.n} questions · accuracy ${p.accuracy ?? '–'}% · score ${p.scorePct}%`}</title>
            <rect x={x(i) - 8} y={top} width="16" height={H - top - bottom} fill="transparent" />
            <circle cx={x(i)} cy={y(Math.max(0, p.scorePct))} r="3.5" fill={SCORE} stroke="#fff" strokeWidth="1.5" />
            {p.accuracy !== null && <circle cx={x(i)} cy={y(p.accuracy)} r="4" fill={ACC} stroke="#fff" strokeWidth="1.5" />}
          </a>
        ))}
        {points.length > 0 && [0, points.length - 1].filter((v, i, a) => a.indexOf(v) === i).map((i) => (
          <text key={i} x={x(i)} y={H - 6} fontSize="11" fill="var(--muted)" textAnchor={points.length === 1 ? 'middle' : i === 0 ? 'start' : 'end'}>{formatDate(points[i].at).replace(/ \d{4}$/, '')}</text>
        ))}
      </svg>
    </>
  );
}

/** Right, wrong and skipped as one bar. */
export function SplitBar({ correct, wrong, skipped }: { correct: number; wrong: number; skipped: number }) {
  const total = correct + wrong + skipped;
  if (!total) return null;
  const part = (n: number) => `${(100 * n) / total}%`;
  return (
    <div className="pf-split" role="img" aria-label={`${correct} right, ${wrong} wrong, ${skipped} skipped`}>
      {correct > 0 && <i className="ok" style={{ width: part(correct) }} title={`${correct} right`} />}
      {wrong > 0 && <i className="bad" style={{ width: part(wrong) }} title={`${wrong} wrong`} />}
      {skipped > 0 && <i className="skip" style={{ width: part(skipped) }} title={`${skipped} skipped`} />}
    </div>
  );
}

/** Accuracy per week or month. Bar height is accuracy; the number under it is how many questions were answered. */
export function Columns({ buckets, label }: { buckets: Bucket[]; label: string }) {
  return (
    <div className="pf-cols" role="img" aria-label={label}>
      {buckets.map((b) => (
        <div key={b.label} className="pf-col" title={b.accuracy === null ? `${b.label}: no answers` : `${b.label}: ${b.accuracy}% accuracy, ${b.answered} answered`}>
          <span className="pf-col-val">{b.accuracy === null ? '–' : `${b.accuracy}%`}</span>
          <span className="pf-col-bar"><i style={{ height: `${b.accuracy ?? 0}%` }} /></span>
          <span className="pf-col-lbl">{b.label}</span>
          <span className="pf-col-n">{b.answered || ''}</span>
        </div>
      ))}
    </div>
  );
}

export function Meter({ value, tone }: { value: number | null; tone?: string }) {
  return <span className={`pf-meter${tone ? ` ${tone}` : ''}`} aria-hidden="true"><i style={{ width: `${Math.max(0, Math.min(100, value ?? 0))}%` }} /></span>;
}
