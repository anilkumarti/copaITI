import Link from 'next/link';
import { WEIGHT_METHOD, type Weight } from '@/lib/examWeights';

// A small weightage badge. With `info`, a tap opens how the figure was worked out (works on phones, unlike a hover tip).
// Without it (inside links and buttons), the explanation is in the title and in the page's WeightNote.
export default function WeightBadge({ w, info = false }: { w: Weight; info?: boolean }) {
  const badge = (
    <span className={`wt wt-${w.kind}${w.conf ? ` wt-${w.conf}` : ''}`} title={info ? undefined : w.tip}>
      {w.label}
      {w.tag && <span className="wt-tag">{w.tag}</span>}
    </span>
  );
  if (!info) return badge;
  return (
    <details className="wt-info">
      <summary aria-label={`${w.label}. How this was worked out`}>{badge}<span className="wt-i" aria-hidden="true">i</span></summary>
      <p>{w.tip}</p>
    </details>
  );
}

export function WeightNote() {
  return (
    <details className="wt-note">
      <summary>How the % figures are worked out</summary>
      <ul>
        <li>{WEIGHT_METHOD.official}</li>
        <li>{WEIGHT_METHOD.general}</li>
        <li>{WEIGHT_METHOD.trade}</li>
        <li>{WEIGHT_METHOD.none}</li>
      </ul>
      <p className="muted">Each estimate carries a confidence: high, medium or low. The papers themselves are in <Link href="/practice/pyq">Previous Year Questions</Link>.</p>
    </details>
  );
}
