import Link from 'next/link';
import RehearsalCard from '@/components/RehearsalCard';
import RehearsalCompare from '@/components/RehearsalCompare';
import { compare } from '@/lib/rehearsal';
import { getRehearsals } from '@/lib/rehearsalData';
import { requireUser } from '@/lib/session';
import '@/components/rehearsal.css';

export const metadata = { title: 'Weekly rehearsal' };
export const dynamic = 'force-dynamic';

export default async function RehearsalPage(props: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await props.searchParams;
  await requireUser();
  const list = await getRehearsals(12);
  const now = Date.now();
  const c = compare(list);
  const done = list.filter((r) => r.status === 'submitted' && r.max).reverse(); // oldest first

  return (
    <>
      <div className="page-head">
        <div>
          <div className="crumbs"><Link href="/progress">Progress</Link> › Weekly rehearsal</div>
          <h1>Weekly exam-day rehearsal</h1>
          <div className="sub">Every Sunday at 10:00 AM: one full mock at a fixed time, so the real exam day feels familiar.</div>
        </div>
      </div>
      {error && <div className="notice error" role="alert">{error}</div>}

      <RehearsalCard list={list} now={now} />

      {c && <RehearsalCompare c={c} title={c.before ? 'This week against last week' : 'Your latest rehearsal'} />}

      {done.length > 1 && (
        <div className="card">
          <div className="card-head"><h2>Your rehearsals</h2><span className="hint">Score out of 100, one bar a week</span></div>
          <div className="rh-history" role="img" aria-label={`Scores: ${done.map((r) => Math.round((100 * Math.max(0, r.score ?? 0)) / (r.max || 100))).join(', ')}`}>
            {done.map((r) => {
              const pct = Math.round((100 * Math.max(0, r.score ?? 0)) / (r.max || 100));
              return (
                <Link key={r.id} href={`/result/${r.id}`} title={`Week of ${r.week}: ${pct}`}>
                  <b>{pct}</b><i style={{ height: `${Math.max(2, pct)}px` }} /><span>{new Date(r.week).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</span>
                </Link>
              );
            })}
          </div>
        </div>
      )}

      <div className="card">
        <div className="card-head"><h2>The rules</h2></div>
        <ul className="rh-rules">
          <li>Every Sunday. Start between <b>10:00 and 10:30 AM</b> India time.</li>
          <li>Like the real paper: <b>100 questions</b> (75 trade, 25 general) in <b>2 hours</b>, no negative marking.</li>
          <li>The timer runs on the server and <b>cannot be paused</b>. Closing the page does not stop it.</li>
          <li>One rehearsal a week. It also counts as a full mock in your Progress and Score forecast.</li>
          <li>Before you start: water, a quiet place, phone on silent, charger ready.</li>
        </ul>
        <p style={{ marginBottom: 0 }}><a href="/rehearsal/calendar.ics" className="btn secondary" style={{ width: 'auto', display: 'inline-flex' }}>Add a Sunday reminder to my calendar</a></p>
        <p className="muted rh-small" style={{ marginBottom: 0 }}>Missed it? You can take an ordinary <Link href="/practice">full mock</Link> any time. It just is not part of the weekly comparison.</p>
      </div>
    </>
  );
}
