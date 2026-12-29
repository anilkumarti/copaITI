import Link from 'next/link';
import { startMistakesAttempt, startReview } from '@/app/actions';
import Icon from '@/components/Icon';
import SubmitButton from '@/components/SubmitButton';
import VisualLink from '@/components/VisualLink';
import { dueCards } from '@/lib/cards';
import { formatDate } from '@/lib/format';
import { getReviewStatus } from '@/lib/overview';
import { requireUser } from '@/lib/session';
import { createClient } from '@/lib/supabase/server';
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
const TOOLS: { title: string; tools: Tool[] }[] = [
  { title: 'Look and listen', tools: [
    { href: '/revise/visulator', icon: 'eye', hue: 200, title: 'Visulator', sub: 'Photos and diagrams' },
    { href: '/podcasts', icon: 'headphones', hue: 280, title: 'Podcasts', sub: 'Audio of the notes' },
    { href: '/revise/listen', icon: 'speaker', hue: 330, title: 'Listen and revise', sub: 'Hands-free questions' },
  ] },
  { title: 'Quick drills', tools: [
    { href: '/flashcards', icon: 'repeat', hue: 220, title: 'Flashcards', sub: 'Any topic' },
    { href: '/drills?kind=pairs', icon: 'puzzle', hue: 25, title: 'Confused pairs', sub: 'Hub or switch?' },
    { href: '/drills?kind=menus', icon: 'monitor', hue: 160, title: 'Menus and shortcuts', sub: 'Word, Excel, PowerPoint' },
    { href: '/drills?kind=fullforms', icon: 'bolt', hue: 45, title: 'Full-form sprint', sub: '60 seconds' },
    { href: '/drills', icon: 'pencil', hue: 250, title: 'All trainers', sub: 'Typing, formulas, DOS' },
  ] },
  { title: 'Keep handy', tools: [
    { href: '/cheatsheet', icon: 'code', hue: 190, title: 'Cheat sheet', sub: 'Commands and formulas' },
    { href: '/saved', icon: 'star', hue: 40, title: 'Saved questions', sub: 'From your results' },
  ] },
];

// The schedule's steps (review_gap in the database): where a question waits after each right answer.
const STEPS = [
  { label: 'Next day', sub: 'new or missed' },
  { label: '3 days', sub: 'right once' },
  { label: '7 days', sub: 'right twice' },
  { label: '16 days', sub: 'three times' },
  { label: '35 days', sub: 'four times' },
];
const DAYS = 7;

const istDate = (offset: number) => {
  const d = new Date(Date.now() + 5.5 * 3600e3 + offset * 86400e3);
  return d.toISOString().slice(0, 10);
};
const dayName = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-IN', { weekday: 'short', timeZone: 'UTC' });

export default async function RevisePage(props: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await props.searchParams;
  await requireUser();
  const sb = createClient();
  const count = async (q: PromiseLike<{ count: number | null }>) => (await q).count ?? 0;
  const items = () => sb.from('review_items').select('item_id', { count: 'exact', head: true }); // row rules keep it to the student's own
  const [s, cards, { data: m }, ahead, steps] = await Promise.all([
    getReviewStatus(),
    dueCards(),
    sb.rpc('mistake_summary'),
    Promise.all(Array.from({ length: DAYS - 1 }, (_, i) => count(items().eq('due_on', istDate(i + 1))))),
    Promise.all(STEPS.map((_, i) => count(items().eq('step', i).not('due_on', 'is', null)))),
  ]);
  const ms = m as MistakeSummary | null;

  const dueQ = s?.due_questions ?? 0;
  const round = Math.min(dueQ, 10);
  const due = cards.length + round;
  const done = s?.done_today ?? 0;
  const minutes = Math.max(2, Math.round(cards.length * 0.2 + round * 0.7));
  const finished = due === 0 && done > 0;
  const pct = finished ? 100 : due + done > 0 ? Math.round((100 * done) / (due + done)) : 0;
  const C = 2 * Math.PI * 44;
  const learned = s?.learned ?? 0;
  const ladder = [...steps, learned];
  const ladderMax = Math.max(1, ...ladder);
  const total = ladder.reduce((a, b) => a + b, 0);
  const backlog = dueQ > 10;
  const rounds = Math.ceil(dueQ / 10);

  // Today counts everything already due (and today's cards), the days after only what falls on them.
  const week = [{ iso: istDate(0), n: dueQ + cards.length }, ...ahead.map((n, i) => ({ iso: istDate(i + 1), n }))];
  const weekMax = Math.max(1, ...week.map((d) => d.n));
  const weekSum = week.slice(1).reduce((a, d) => a + d.n, 0);

  const title = due > 0 ? backlog ? `${dueQ + cards.length} due today` : `${due} to revise, about ${minutes} min` : finished ? 'Done for today' : 'Nothing is due today';
  const body = due > 0
    ? backlog ? `Go ten at a time. Start with ${cards.length ? `${cards.length} ${cards.length === 1 ? 'card' : 'cards'} and ` : ''}10 questions, about ${minutes} min, then take another round if you have time.`
      : 'Cards first, then questions. Each one comes back just before you would forget it.'
    : s?.next_due ? `The next ones are due on ${formatDate(s.next_due)}${s.tomorrow > 0 ? `: ${s.tomorrow} tomorrow` : ''}.`
    : 'Take a quiz or a test. Anything you get wrong, or guess, will come back here.';
  const fw = ms ? ms.fixed_week - ms.wrong_week : 0;

  return (
    <div className="rv">
      <div className="rv-head">
        <h1>Revise</h1>
        <p>What you missed comes back just before you would forget it.</p>
      </div>
      {error && <div className="notice error" role="alert">{error}</div>}

      <section className="rv-hero" aria-labelledby="rv-today">
        <div className="rv-today">
          <div className={`rv-ring${finished ? ' done' : ''}`} aria-hidden="true">
            <svg viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="44" className="rv-ring-track" />
              <circle cx="50" cy="50" r="44" className="rv-ring-fill" strokeDasharray={`${(pct / 100) * C} ${C}`} opacity={pct > 0 ? 1 : 0} transform="rotate(-90 50 50)" />
            </svg>
            <span className="rv-ring-text">{finished ? <Icon name="check" size={30} /> : <><b>{done}</b><small>done today</small></>}</span>
          </div>
          <div className="rv-today-main">
            <span className="rv-eyebrow">Today&apos;s revision</span>
            <h2 id="rv-today">{title}</h2>
            <p>{body}</p>
            <div className="rv-chips">
              {cards.length > 0 && <span><Icon name="repeat" size={14} /> {cards.length} {cards.length === 1 ? 'card' : 'cards'}</span>}
              {round > 0 && <span><Icon name="pencil" size={14} /> {round} {round === 1 ? 'question' : 'questions'}</span>}
              {backlog && <span className="warn"><Icon name="calendar" size={14} /> {rounds} rounds of 10 in all</span>}
            </div>
            <div className="rv-actions">
              {cards.length > 0 ? <Link href="/revise/cards" className="btn rv-go">Start with {cards.length} cards <span aria-hidden="true">→</span></Link>
                : round > 0 ? <form action={startReview}><SubmitButton className="btn rv-go" pendingText="Starting…">Start revision →</SubmitButton></form>
                : <Link href="/learn" className="btn rv-go">Choose a topic <span aria-hidden="true">→</span></Link>}
              {round > 0 && (cards.length > 0 || backlog) && (
                <div className="rv-counts" role="group" aria-label="Questions only">
                  <span>Questions only:</span>
                  {[10, 20, 30].filter((n) => n === 10 || dueQ >= n - 5).map((n) => (
                    <form key={n} action={startReview}><input type="hidden" name="count" value={n} /><SubmitButton className="btn small rv-count" pendingText="…">{n}</SubmitButton></form>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="rv-week7" aria-labelledby="rv-w7">
          <div className="rv-w7-head"><h3 id="rv-w7">Coming up</h3><span>{weekSum} more in the next 6 days</span></div>
          <ol className="rv-w7-bars">
            {week.map((d, i) => (
              <li key={d.iso} className={i === 0 ? 'now' : ''} title={`${d.n} due`}>
                <span className="rv-w7-n">{d.n}</span>
                <span className="rv-w7-bar"><i style={{ height: `${d.n ? Math.max(6, Math.round((100 * d.n) / weekMax)) : 0}%` }} /></span>
                <span className="rv-w7-d">{i === 0 ? 'Today' : i === 1 ? 'Tmrw' : dayName(d.iso)}</span>
              </li>
            ))}
          </ol>
          <p className="rv-w7-note">{week[0].n > weekMax / 2 && backlog ? 'Most of it is already due. Clearing today’s pile keeps the next days light.' : 'Revise a little each day and none of these pile up.'}</p>
        </div>
      </section>

      {total > 0 && (
        <div className="rv-two">
          <section className="card rv-ladder" aria-labelledby="rv-ladder">
            <div className="rv-sec-head"><h2 id="rv-ladder">Memory ladder</h2><span>{total} items · {learned} learned for good</span></div>
            <ol className="rv-steps">
              {ladder.map((n, i) => (
                <li key={i} className={i === STEPS.length ? 'top' : ''} style={{ ['--i' as string]: i }}>
                  <span className="rv-step-n">{n}</span>
                  <span className="rv-step-bar" aria-hidden="true"><i style={{ height: `${n ? Math.max(8, Math.round((100 * n) / ladderMax)) : 0}%` }} /></span>
                  <b>{i === STEPS.length ? 'Learned' : STEPS[i].label}</b>
                  <small>{i === STEPS.length ? 'off the list' : STEPS[i].sub}</small>
                </li>
              ))}
            </ol>
            <p className="rv-note">A right answer on the day it is due moves a question one step right. A wrong answer or a guess sends it back to the start. Five steps and it is learned.</p>
          </section>

          <section className="card rv-pulse" aria-labelledby="rv-pulse">
            <div className="rv-sec-head"><h2 id="rv-pulse">This week</h2></div>
            {ms && (ms.fixed_week > 0 || ms.wrong_week > 0) ? (
              <>
                <div className="rv-vs">
                  <div className="fixed"><b>{ms.fixed_week}</b><span>mistakes fixed</span></div>
                  <div className="wrong"><b>{ms.wrong_week}</b><span>new mistakes</span></div>
                </div>
                <span className="rv-vs-bar" aria-hidden="true"><i style={{ width: `${Math.round((100 * ms.fixed_week) / (ms.fixed_week + ms.wrong_week))}%` }} /></span>
                <p className={`rv-verdict ${fw > 0 ? 'up' : fw === 0 ? 'flat' : 'down'}`}>
                  {fw > 0 ? 'The list is shrinking. Keep going.'
                    : fw === 0 ? 'Holding steady.'
                    : `New mistakes are coming in ${ms.fixed_week ? `${Math.round(ms.wrong_week / ms.fixed_week)} times` : 'much'} faster than they are fixed. Fix one topic below before you take on new ones.`}
                </p>
              </>
            ) : <p className="muted">Nothing fixed or missed yet this week.</p>}
            <div className="rv-facts">
              <div><b>{s?.mistakes ?? 0}</b><span>mistakes to fix</span></div>
              <div><b>{s?.guesses ?? 0}</b><span>guesses to confirm</span></div>
              <div><b>{s?.tomorrow ?? 0}</b><span>due tomorrow</span></div>
            </div>
          </section>
        </div>
      )}

      {s && s.mistakes > 0 && (
        <section className="card rv-mk" aria-labelledby="rv-mk">
          <div className="rv-sec-head">
            <h2 id="rv-mk">Mistakes by topic</h2>
            <span>Leaves the list after two right answers on different days</span>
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
            {ms && ms.topic_count > ms.topics.length && <span className="muted">{s.mistakes} mistakes in {ms.topic_count} topics; all of them are on the sheet</span>}
          </div>
        </section>
      )}

      <section className="rv-more" aria-labelledby="rv-more">
        <div className="rv-sec-head"><h2 id="rv-more">Other ways to revise</h2><span>For tired eyes, the bus, or five spare minutes</span></div>
        <div className="rv-groups">
          {TOOLS.map((g) => (
            <div key={g.title} className="card rv-group">
              <h3>{g.title}</h3>
              <ul>
                {g.tools.map((t) => (
                  <li key={t.title}>
                    <Link href={t.href} className="rv-tool">
                      <span className="tile-icon" style={{ ['--h' as string]: t.hue }} aria-hidden="true"><Icon name={t.icon} size={18} /></span>
                      <span className="rv-tool-text"><b>{t.title}</b><span>{t.sub}</span></span>
                      <span className="rv-tool-go" aria-hidden="true">→</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
