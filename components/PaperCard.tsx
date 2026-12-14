import Link from 'next/link';
import { formatDate } from '@/lib/format';
import { STATUS_LABEL, type PaperOverview } from '@/lib/papers';

// One question paper in the list: counts per difficulty batch, status, dates and best score.
export default function PaperCard({ paper }: { paper: PaperOverview }) {
  const st = STATUS_LABEL[paper.status];
  const levels = paper.batches.filter((b) => b.level !== 0);
  const isNew = paper.status === 'none' && Date.now() - new Date(paper.addedAt).getTime() < 14 * 864e5;
  const pctDone = paper.totalBatches ? Math.round((100 * paper.doneBatches) / paper.totalBatches) : 0;
  return (
    <Link href={`/practice/paper/${paper.id}`} className={`paper-card${paper.status === 'attempted' ? ' done' : paper.status === 'in_progress' ? ' going' : ''}`}>
      <div className="paper-top">
        <span className="paper-title">{isNew && <span className="badge ok new-badge">New</span>}{paper.title}</span>
        <span className={`badge ${st.cls}`}>{st.label}</span>
      </div>

      {paper.status === 'attempted' && (
        <div className="paper-done-strip">✓ Completed{paper.bestPct !== null ? ` · best ${paper.bestPct}%` : ''}{paper.lastAt ? ` · ${formatDate(paper.lastAt)}` : ''}</div>
      )}
      <div className="paper-count">{paper.total} {paper.total === 1 ? 'question' : 'questions'}</div>
      <div className="lv-row">
        {levels.map((b) => (
          <span key={b.level} className={`lv lv-${b.level}`}>{b.name} · {b.count}</span>
        ))}
        <span className="lv lv-0">Mixed · {paper.total}</span>
      </div>

      <div className="paper-progress" aria-label={`${paper.doneBatches} of ${paper.totalBatches} batches attempted`}>
        <span style={{ width: `${pctDone}%` }} />
      </div>

      <div className="paper-foot">
        <span>{paper.doneBatches} of {paper.totalBatches} {paper.totalBatches === 1 ? 'batch' : 'batches'} done{paper.bestPct !== null ? ` · best ${paper.bestPct}%` : ''}</span>
        <span>Added {formatDate(paper.addedAt)}</span>
        <span>{paper.lastAt ? `Last attempted ${formatDate(paper.lastAt)}` : 'Not attempted yet'}</span>
      </div>
    </Link>
  );
}
