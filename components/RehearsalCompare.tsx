import type { Comparison } from '@/lib/rehearsal';
import './rehearsal.css';

const sign = (n: number) => `${n > 0 ? '+' : n < 0 ? '−' : ''}${Math.abs(n)}`;

// This week's rehearsal against last week's: marks, blanks and time per question by section, and subjects that moved.
export default function RehearsalCompare({ c, title = 'Compared with last week’s rehearsal' }: { c: Comparison; title?: string }) {
  if (!c.before) {
    return (
      <div className="card">
        <div className="card-head"><h2>{title}</h2></div>
        <p className="muted" style={{ margin: 0 }}>This is your first rehearsal. Next Sunday’s will be compared with this one, line by line.</p>
      </div>
    );
  }
  return (
    <div className="card">
      <div className="card-head"><h2>{title}</h2><span className="hint">Same time, same rules, one week apart</span></div>
      <table className="rh-compare">
        <thead><tr><th /><th className="n">This week</th><th className="n">Last week</th><th className="n">Change</th></tr></thead>
        <tbody>
          {c.rows.map((r) => {
            const good = r.delta !== null && r.delta !== 0 && (r.better === 'up' ? r.delta > 0 : r.delta < 0);
            return (
              <tr key={r.label}>
                <td data-label="">{r.label}</td>
                <td data-label="This week" className="n"><b>{r.now}</b></td>
                <td data-label="Last week" className="n">{r.before}</td>
                <td data-label="Change" className={`n ${r.delta ? (good ? 'rh-up' : 'rh-down') : ''}`}>{r.delta === null ? '–' : r.delta === 0 ? 'same' : sign(r.delta)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {c.moved.length > 0 && (
        <>
          <p className="muted" style={{ margin: '12px 0 0' }}>Subjects that moved most (share right, in points):</p>
          <ul className="rh-moved">{c.moved.map((m) => <li key={m.name} className={m.delta > 0 ? 'rh-up' : 'rh-down'}>{m.name} {sign(m.delta)} <span className="muted">({m.now}/{m.total})</span></li>)}</ul>
        </>
      )}
      <p className="muted rh-small" style={{ marginBottom: 0 }}>Each rehearsal has different questions, so small changes can be luck. Look for changes that repeat over several weeks.</p>
    </div>
  );
}
