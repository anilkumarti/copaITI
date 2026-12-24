import Link from 'next/link';
import { startRehearsal } from '@/app/actions';
import SubmitButton from '@/components/SubmitButton';
import { rehearsalState, untilText, type Rehearsal } from '@/lib/rehearsal';
import './rehearsal.css';

const when = (ms: number) => new Date(ms).toLocaleString('en-IN', { weekday: 'long', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kolkata' });

// The weekly rehearsal in one line and one button. compact: for Home, Practice and Progress.
export default function RehearsalCard({ list, now, compact = false }: { list: Rehearsal[]; now: number; compact?: boolean }) {
  const s = rehearsalState(list, now);
  let title: string, body: string, action: React.ReactNode = null, tone = '';
  if (s.kind === 'continue') {
    title = 'Your rehearsal is running';
    body = 'The timer keeps going, as in the real exam. Go back and finish it.';
    action = <Link href={`/test/${s.id}`} className="btn">Continue the rehearsal</Link>;
    tone = 'live';
  } else if (s.kind === 'open') {
    title = 'The weekly rehearsal is open now';
    body = `100 questions, 2 hours, no pausing. Start before 10:30 AM (${untilText(s.closesAt - now)} left to start).`;
    action = <form action={startRehearsal}><SubmitButton className="btn" pendingText="Opening…">Start the rehearsal</SubmitButton></form>;
    tone = 'live';
  } else if (s.kind === 'done') {
    title = 'This week’s rehearsal is done';
    body = `Next one: ${when(s.opensAt)} (in ${untilText(s.opensAt - now)}).`;
    action = <Link href={`/result/${s.id}`} className="btn secondary">See this week’s result</Link>;
  } else {
    title = 'Weekly exam-day rehearsal';
    body = `Next one: ${when(s.opensAt)} (in ${untilText(s.opensAt - now)}). A full mock at a fixed time, like the real exam day.`;
    action = compact ? <Link href="/rehearsal" className="btn secondary">How it works</Link> : null;
  }
  return (
    <section className={`card rh-card ${tone}`} aria-label="Weekly rehearsal">
      <div className="rh-main">
        <span className="rh-icon" aria-hidden="true">⏱</span>
        <div>
          <b className="rh-title">{title}</b>
          <p className="rh-body">{body}</p>
          {compact && <Link href="/rehearsal" className="rh-more">Rehearsal results and rules →</Link>}
        </div>
      </div>
      {action && <div className="rh-action">{action}</div>}
    </section>
  );
}

/** Show the compact card on Home only when it matters: open, running, or opening within a day. */
export function rehearsalSoon(list: Rehearsal[], now: number): boolean {
  const s = rehearsalState(list, now);
  return s.kind === 'open' || s.kind === 'continue' || (s.kind === 'wait' && s.opensAt - now < 24 * 3_600_000);
}
