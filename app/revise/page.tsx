import Link from 'next/link';
import { startMistakesAttempt, startReview } from '@/app/actions';
import Icon from '@/components/Icon';
import SubmitButton from '@/components/SubmitButton';
import { dueCards } from '@/lib/cards';
import { formatDate } from '@/lib/format';
import { getReviewStatus } from '@/lib/overview';
import { requireUser } from '@/lib/session';
import { createClient } from '@/lib/supabase/server';
import VisualLink from '@/components/VisualLink';
import './revise.css';

type MistakeSummary = {
  total: number;
  fixed_week: number;
  wrong_week: number;
  topic_count: number;
  topics: { id: string; name: string; name_hi: string | null; subject: string; n: number }[];
};

export const metadata = { title: 'Revise' };

type Tool = { href: string; icon: string; hue: number; title: string; sub: string };
const GROUPS: { title: string; sub: string; tools: Tool[] }[] = [
  { title: 'Look and listen', sub: 'For tired eyes or the bus', tools: [
    { href: '/revise/visulator', icon: 'eye', hue: 200, title: 'Visulator', sub: 'Photos and diagrams: hardware and networking' },
    { href: '/podcasts', icon: 'headphones', hue: 280, title: 'Podcasts', sub: 'Audio of the notes, for the bus or a rest' },
    { href: '/revise/listen', icon: 'speaker', hue: 330, title: 'Listen and revise', sub: 'Hands-free, with time to think' },
  ] },
  { title: 'Quick drills', sub: 'Five minutes, sharp recall', tools: [
    { href: '/flashcards', icon: 'repeat', hue: 220, title: 'Flashcards', sub: 'Any topic, whenever you like' },
    { href: '/drills?kind=pairs', icon: 'puzzle', hue: 25, title: 'Confused pairs', sub: 'Hub or switch? RG-58 or RG-59?' },
    { href: '/drills?kind=menus', icon: 'monitor', hue: 160, title: 'Menus and shortcuts', sub: 'Word, Excel and PowerPoint' },
    { href: '/drills?kind=fullforms', icon: 'bolt', hue: 45, title: 'Full-form sprint', sub: '60 seconds, as many as you can' },
    { href: '/drills', icon: 'pencil', hue: 250, title: 'All trainers', sub: 'Typing, Excel formulas, DOS' },
  ] },
  { title: 'Keep handy', sub: 'Look things up fast', tools: [
    { href: '/cheatsheet', icon: 'code', hue: 190, title: 'Cheat sheet', sub: 'Commands, shortcuts and formulas' },
    { href: '/saved', icon: 'star', hue: 40, title: 'Saved questions', sub: 'Questions you saved from results' },
  ] },
];

const STEPS = ['1 day', '3', '7', '16', '35 days', 'Learned'];

export default async function RevisePage(props: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await props.searchParams;
  await requireUser();
  const [s, cards, { data: m }] = await Promise.all([getReviewStatus(), dueCards(), createClient().rpc('mistake_summary')]);
  const ms = m as MistakeSummary | null;
  const questions = Math.min(s?.due_questions ?? 0, 10);
  const minutes = Math.max(2, Math.round(cards.length * 0.2 + questions * 0.7));
  const due = cards.length + questions;
  const done = s?.done_today ?? 0;
  const pct = due + done > 0 ? Math.round((100 * done) / (due + done)) : 0;
  const C = 2 * Math.PI * 44;
  const finished = due === 0 && done > 0;
  const total = (s?.scheduled ?? 0) + (s?.learned ?? 0);

  const title = due > 0 ? `${due} to revise, about ${minutes} min` : finished ? 'Done for today' : 'Nothing is due today';
  const body = due > 0
    ? (s?.due_questions ?? 0) > 10 ? `${s!.due_questions} questions are waiting. Ten at a time is enough. Cards first, then questions.` : 'Cards first, then questions. Each one comes back just before you would forget it.'
    : s?.next_due ? `The next ones are due on ${formatDate(s.next_due)}${s.tomorrow > 0 ? `: ${s.tomorrow} tomorrow` : ''}.`
    : 'Take a quiz or a test. Anything you get wrong, or guess, will come back here.';

  return (
    <div className="rv">
      <div className="rv-head">
        <h1>Revise</h1>
        <p>What you missed comes back just before you would forget it.</p>
      </div>
      {error && <div className="notice error" role="alert">{error}</div>}

      <section className="rv-hero" aria-labelledby="rv-today">
        <span className="rv-blob a" aria-hidden="true" /><span className="rv-blob b" aria-hidden="true" />
        <div className="rv-hero-card">
          <div className={`rv-ring${finished ? ' done' : ''}`} aria-hidden="true">
            <svg viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="44" className="rv-ring-track" />
              <circle cx="50" cy="50" r="44" className="rv-ring-fill" strokeDasharray={`${((finished ? 100 : pct) / 100) * C} ${C}`} transform="rotate(-90 50 50)" />
            </svg>
            <span className="rv-ring-text">{finished ? <Icon name="check" size={30} /> : <><b>{due}</b><small>due</small></>}</span>
          </div>
          <div className="rv-hero-main">
            <span className="rv-eyebrow">Today&apos;s revision{done > 0 && ` · ${done} done`}</span>
            <h2 id="rv-today">{title}</h2>
            <p>{body}</p>
            <div className="rv-chips">
              {cards.length > 0 && <span><Icon name="repeat" size={14} /> {cards.length} {cards.length === 1 ? 'card' : 'cards'}</span>}
              {questions > 0 && <span><Icon name="pencil" size={14} /> {questions} {questions === 1 ? 'question' : 'questions'}</span>}
              {s && s.tomorrow > 0 && <span className="soft"><Icon name="calendar" size={14} /> {s.tomorrow} tomorrow</span>}
            </div>
            <div className="rv-actions">
              {cards.length > 0 ? <Link href="/revise/cards" className="btn rv-go">Start revision <span aria-hidden="true">→</span></Link>
                : questions > 0 ? <form action={startReview}><SubmitButton className="btn rv-go" pendingText="Starting…">Start revision →</SubmitButton></form>
                : <Link href="/learn" className="btn rv-go">Choose a topic <span aria-hidden="true">→</span></Link>}
              {cards.length > 0 && questions > 0 && <form action={startReview}><SubmitButton className="btn secondary" pendingText="Starting…">Questions only</SubmitButton></form>}
            </div>
          </div>
          <div className="rv-facts">
            <div><b>{s?.mistakes ?? 0}</b><span>mistakes to fix</span></div>
            <div><b>{s?.scheduled ?? 0}</b><span>on the schedule</span></div>
            <div><b>{s?.learned ?? 0}</b><span>learned for good</span></div>
          </div>
        </div>
      </section>

      {s && s.mistakes > 0 && (
        <section className="card rv-mk" aria-labelledby="rv-mk">
          <div className="rv-mk-head">
            <div>
              <h2 id="rv-mk">{s.mistakes} {s.mistakes === 1 ? 'mistake' : 'mistakes'} to fix</h2>
              <p>A question leaves this list after you get it right on two different days. Fix one topic at a time.</p>
            </div>
            {ms && (ms.fixed_week > 0 || ms.wrong_week > 0) && (
              <div className={`rv-week ${ms.fixed_week > ms.wrong_week ? 'up' : ms.fixed_week === ms.wrong_week ? 'flat' : 'down'}`} aria-label="This week">
                <span className="rv-week-label">This week</span>
                <span className="rv-week-nums"><b className="fixed">{ms.fixed_week}</b> fixed <b className="wrong">{ms.wrong_week}</b> new wrong</span>
                <span className="rv-week-verdict">{ms.fixed_week > ms.wrong_week ? 'The list is shrinking.' : ms.fixed_week === ms.wrong_week ? 'Holding steady.' : 'Fix a topic below to turn this round.'}</span>
              </div>
            )}
          </div>
          {ms && ms.topics.length > 0 && (
            <ul className="rv-mk-list">
              {ms.topics.map((t, i) => (
                <li key={t.id}>
                  <span className="rv-mk-rank" aria-hidden="true">{i + 1}</span>
                  <div className="rv-mk-name">
                    <Link href={`/learn/${t.id}`}>{t.name}</Link>
                    <span>{t.subject} <VisualLink topic={t.name} /></span>
                  </div>
                  <div className="rv-mk-meter" aria-label={`${t.n} mistakes`}>
                    <b>{t.n}</b>
                    <span className="rv-mk-bar" aria-hidden="true"><i style={{ width: `${Math.max(6, Math.round((100 * t.n) / ms.topics[0].n))}%` }} /></span>
                  </div>
                  <form action={startMistakesAttempt}>
                    <input type="hidden" name="topic" value={t.id} />
                    <SubmitButton className="btn secondary small" pendingText="Starting…">Fix {Math.min(20, t.n)}</SubmitButton>
                  </form>
                </li>
              ))}
            </ul>
          )}
          <div className="rv-mk-foot">
            <form action={startMistakesAttempt}><SubmitButton className="btn" pendingText="Starting…">Mixed: retry {Math.min(20, s.mistakes)}</SubmitButton></form>
            <Link href="/revise/weak-points" className="btn secondary"><Icon name="book" size={16} /> Weak-points sheet</Link>
            {ms && ms.topic_count > ms.topics.length && <span className="muted">and {ms.topic_count - ms.topics.length} more {ms.topic_count - ms.topics.length === 1 ? 'topic' : 'topics'} on the sheet</span>}
          </div>
        </section>
      )}

      {GROUPS.map((g) => (
        <section key={g.title} className="rv-group" aria-label={g.title}>
          <div className="rv-title-row"><h2>{g.title}</h2><span>{g.sub}</span></div>
          <div className="rv-tools">
            {g.tools.map((t) => (
              <Link key={t.title} href={t.href} className="rv-tool">
                <span className="tile-icon" style={{ ['--h' as string]: t.hue }} aria-hidden="true"><Icon name={t.icon} size={20} /></span>
                <span className="rv-tool-text"><b>{t.title}</b><span>{t.sub}</span></span>
                <span className="rv-tool-go" aria-hidden="true">→</span>
              </Link>
            ))}
          </div>
        </section>
      ))}

      {total > 0 && (
        <section className="card rv-how" aria-labelledby="rv-how">
          <h2 id="rv-how">How the schedule works</h2>
          <p>A wrong answer or a guess comes back the next day. Each time you get it right it waits longer, until it counts as learned. A wrong answer starts again from day 1.</p>
          <ol className="rv-steps" aria-label="Gaps between reviews">
            {STEPS.map((st, i) => <li key={st} className={i === STEPS.length - 1 ? 'end' : ''}>{st}</li>)}
          </ol>
          <div className="rv-split" aria-label={`${s!.scheduled} on the schedule, ${s!.learned} learned`}>
            <span className="rv-split-bar" aria-hidden="true"><i style={{ width: `${Math.round((100 * s!.learned) / total)}%` }} /></span>
            <span className="muted"><b>{s!.learned}</b> learned of {total} · {s!.scheduled} still coming back</span>
          </div>
        </section>
      )}
    </div>
  );
}
