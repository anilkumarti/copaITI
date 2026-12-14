import Link from 'next/link';
import SubmitButton from '@/components/SubmitButton';
import { startDaily } from '../actions';
import Icon from '@/components/Icon';

export type DailyStatus = {
  day: string; attempt_id: string | null; status: string | null; score: number | null; max: number | null;
  correct: number | null; total: number; streak: number; done_today: number;
} | null;

export default function DailyCard({ d }: { d: DailyStatus }) {
  if (!d) return null;
  const done = d.status === 'submitted';
  const started = d.status === 'in_progress';
  return (
    <div className="card daily-card">
      <div>
        <div className="eyebrow">Daily challenge</div>
        <h2 style={{ margin: '2px 0 4px' }}>{done ? `Done: ${d.correct ?? 0} of ${d.total} correct` : started ? 'Finish today’s 10 questions' : 'Today’s 10 questions'}</h2>
        <div className="muted" style={{ fontSize: '0.9rem' }}>
          {d.streak > 0 ? <><Icon name="flame" size={16} filled /> {d.streak}-day daily streak</> : 'Start a daily streak'}
          {d.done_today > 0 && <> · {d.done_today} {d.done_today === 1 ? 'student has' : 'students have'} finished today</>}
        </div>
      </div>
      <div className="daily-actions">
        <form action={startDaily}>
          <SubmitButton pendingText="Opening…">{done ? 'See result and share' : started ? 'Continue' : 'Start (about 5 min)'}</SubmitButton>
        </form>
        <Link href="/leaderboard" className="btn secondary">Leaderboard</Link>
      </div>
    </div>
  );
}
