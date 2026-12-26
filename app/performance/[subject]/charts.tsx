import type { Bucket } from '@/lib/performance';

// Small SVG charts for the subject performance page. Every mark has a <title> for hover, and the same numbers are in the tables.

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
  // Periods before the first answer are left out: an empty column there says nothing.
  const first = buckets.findIndex((b) => b.answered > 0);
  const shown = first < 0 ? buckets.slice(-1) : buckets.slice(first);
  return (
    <div className="pf-cols" role="img" aria-label={label}>
      {shown.map((b) => (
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
