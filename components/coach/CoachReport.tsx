'use client';

import Link from 'next/link';
import type { CoachAction, CoachOutput } from '@/lib/coach';
import { startMistakesAttempt } from '@/app/actions';

const TONE: Record<string, string> = { risk: 'bad', watch: 'open', good: 'ok' };
const TONE_LABEL: Record<string, string> = { risk: 'Fix', watch: 'Watch', good: 'Strong' };

// The coach report itself: summary, findings and today's actions. Presentational, so it can be shown anywhere.
export default function CoachReport({
  report,
  guest,
  paperByTopic,
  topicName,
  onNavigate,
}: {
  report: CoachOutput;
  guest: boolean;
  paperByTopic: Record<string, string>;
  topicName: Record<string, string>;
  onNavigate?: () => void;
}) {
  const action = (a: CoachAction, i: number) => {
    const name = a.topic_id ? topicName[a.topic_id] : null;
    if (a.action === 'retry_mistakes') {
      return (
        <form key={i} action={startMistakesAttempt} className="coach-action" onSubmit={onNavigate}>
          {a.topic_id && <input type="hidden" name="topic" value={a.topic_id} />}
          <button className="btn" type="submit">Retry mistakes{name ? `: ${name}` : ''}</button>
          <span className="muted">{a.reason}</span>
        </form>
      );
    }
    const href =
      a.action === 'read_notes' && a.topic_id ? `/notes/topic/${a.topic_id}`
      : a.action === 'practise_topic' && a.topic_id && paperByTopic[a.topic_id] ? `/practice/paper/${paperByTopic[a.topic_id]}`
      : '/practice';
    const label = a.action === 'read_notes' ? `Read notes${name ? `: ${name}` : ''}` : a.action === 'practise_topic' ? `Practise${name ? `: ${name}` : ''}` : 'Take a mixed paper';
    return (
      <div key={i} className="coach-action">
        <Link href={href} className="btn secondary" onClick={onNavigate}>{label}</Link>
        <span className="muted">{a.reason}</span>
      </div>
    );
  };

  return (
    <div>
      <p className="coach-headline" style={{ marginTop: 0 }}>{report.headline}</p>
      <div className="coach-findings">
        {report.findings.map((f, i) => (
          <div key={i} className="coach-finding">
            <span className={`badge ${TONE[f.tone]}`}>{TONE_LABEL[f.tone]}</span>
            <div><b>{f.title}</b><div className="muted">{f.detail}</div></div>
          </div>
        ))}
      </div>
      <h3 className="coach-sub">Focus today</h3>
      <div className="coach-actions">{report.focus_today.map(action)}</div>
      {report.tip && <div className="coach-tip">💡 {report.tip}</div>}
      {guest && (
        <p className="muted" style={{ margin: '12px 0 0', fontSize: '0.85rem' }}>
          <Link href="/signup" onClick={onNavigate}>Sign up</Link> to get a personal AI coach report that updates as you practise.
        </p>
      )}
    </div>
  );
}
