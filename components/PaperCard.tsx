import Link from 'next/link';
import { STATUS_LABEL, paperTags, type PaperOverview } from '@/lib/papers';

// One question paper in a list: short title, tags for size, time and level, and how far the student is.
export default function PaperCard({ paper }: { paper: PaperOverview }) {
  const st = STATUS_LABEL[paper.status];
  return (
    <Link href={`/practice/paper/${paper.id}`} className={`paper-card${paper.status === 'attempted' ? ' done' : paper.status === 'in_progress' ? ' going' : ''}`}>
      <div className="paper-top">
        <span className="paper-title">{paper.title}</span>
        {paper.status !== 'none' && <span className={`badge ${st.cls}`}>{paper.bestPct !== null ? `Best ${paper.bestPct}%` : st.label}</span>}
      </div>
      {paper.past && !paper.title.startsWith('Based on') && <div className="muted" style={{ fontSize: '0.86rem' }}>{paper.past}</div>}
      <div className="lv-row">{paperTags(paper).map((t) => <span key={t} className="badge neutral">{t}</span>)}</div>
      {paper.status !== 'none' && (
        <div className="paper-progress" role="img" aria-label={`${paper.doneBatches} of ${paper.totalBatches} levels done`}>
          <span style={{ width: `${paper.totalBatches ? Math.round((100 * paper.doneBatches) / paper.totalBatches) : 0}%` }} />
        </div>
      )}
    </Link>
  );
}
