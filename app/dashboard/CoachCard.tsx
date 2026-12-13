'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, useTransition } from 'react';
import type { CoachAction, CoachOutput } from '@/lib/coach';
import { startMistakesAttempt } from '../actions';
import { generateCoach } from './coachActions';

const TONE: Record<string, string> = { risk: 'bad', watch: 'open', good: 'ok' };
const TONE_LABEL: Record<string, string> = { risk: 'Fix', watch: 'Watch', good: 'Strong' };

export default function CoachCard({
  report,
  source,
  updatedLabel,
  shouldRefresh,
  guest,
  paperByTopic,
  topicName,
}: {
  report: CoachOutput;
  source: 'ai' | 'rules';
  updatedLabel: string | null;
  shouldRefresh: boolean;
  guest: boolean;
  paperByTopic: Record<string, string>;
  topicName: Record<string, string>;
}) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [updating, setUpdating] = useState(false);
  const tried = useRef(false);

  // Refresh the report in the background once per browser session, then reload the page data.
  useEffect(() => {
    if (!shouldRefresh || tried.current) return;
    tried.current = true;
    const key = 'copa:coach:tried';
    if (window.sessionStorage.getItem(key) === new Date().toISOString().slice(0, 13)) return;
    window.sessionStorage.setItem(key, new Date().toISOString().slice(0, 13));
    setUpdating(true);
    start(async () => {
      const res = await generateCoach();
      setUpdating(false);
      if (res.status === 'updated') router.refresh();
    });
  }, [shouldRefresh, router]);

  const button = (a: CoachAction, i: number) => {
    const name = a.topic_id ? topicName[a.topic_id] : null;
    if (a.action === 'retry_mistakes') {
      return (
        <form key={i} action={startMistakesAttempt} className="coach-action">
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
        <Link href={href} className="btn secondary">{label}</Link>
        <span className="muted">{a.reason}</span>
      </div>
    );
  };

  return (
    <div className="card coach">
      <div className="card-head">
        <h2>{source === 'ai' ? '✨ AI coach' : 'Coach'}</h2>
        <span className="hint">
          {updating || pending ? 'Updating your report…' : updatedLabel ? `Updated ${updatedLabel}` : source === 'rules' ? 'Based on your practice so far' : ''}
        </span>
      </div>
      <p className="coach-headline">{report.headline}</p>

      <div className="coach-findings">
        {report.findings.map((f, i) => (
          <div key={i} className="coach-finding">
            <span className={`badge ${TONE[f.tone]}`}>{TONE_LABEL[f.tone]}</span>
            <div><b>{f.title}</b><div className="muted">{f.detail}</div></div>
          </div>
        ))}
      </div>

      <h3 className="coach-sub">Focus today</h3>
      <div className="coach-actions">{report.focus_today.map(button)}</div>

      {report.tip && <div className="coach-tip">💡 {report.tip}</div>}
      {guest && (
        <p className="muted" style={{ margin: '12px 0 0', fontSize: '0.85rem' }}>
          <Link href="/signup">Sign up</Link> to get a personal AI coach report that updates as you practise.
        </p>
      )}
    </div>
  );
}
