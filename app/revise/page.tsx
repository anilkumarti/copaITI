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

type MistakeSummary = {
  total: number;
  fixed_week: number;
  wrong_week: number;
  topic_count: number;
  topics: { id: string; name: string; name_hi: string | null; subject: string; n: number }[];
};

export const metadata = { title: 'Revise' };

const TOOLS = [
  { href: '/revise/visulator', icon: 'eye', title: 'Visulator', sub: 'Photos and diagrams: hardware and networking' },
  { href: '/podcasts', icon: 'headphones', title: 'Podcasts', sub: 'Audio of the notes, for the bus or a rest' },
  { href: '/revise/listen', icon: 'speaker', title: 'Listen and revise', sub: 'Hands-free, with time to think' },
  { href: '/flashcards', icon: 'repeat', title: 'Flashcards', sub: 'Any topic, whenever you like' },
  { href: '/drills?kind=pairs', icon: 'puzzle', title: 'Confused pairs', sub: 'Hub or switch? RG-58 or RG-59?' },
  { href: '/drills?kind=menus', icon: 'monitor', title: 'Menus and shortcuts', sub: 'Word, Excel and PowerPoint' },
  { href: '/drills?kind=fullforms', icon: 'bolt', title: 'Full-form sprint', sub: '60 seconds, as many as you can' },
  { href: '/cheatsheet', icon: 'code', title: 'Cheat sheet', sub: 'Commands, shortcuts and formulas' },
  { href: '/saved', icon: 'star', title: 'Saved questions', sub: 'Questions you saved from results' },
  { href: '/drills', icon: 'pencil', title: 'All trainers', sub: 'Typing, Excel formulas, DOS' },
];

export default async function RevisePage(props: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await props.searchParams;
  await requireUser();
  const [s, cards, { data: m }] = await Promise.all([getReviewStatus(), dueCards(), createClient().rpc('mistake_summary')]);
  const ms = m as MistakeSummary | null;
  const questions = Math.min(s?.due_questions ?? 0, 10);
  const minutes = Math.max(2, Math.round(cards.length * 0.2 + questions * 0.7));
  const parts = [cards.length > 0 && `${cards.length} ${cards.length === 1 ? 'card' : 'cards'}`, questions > 0 && `${questions} ${questions === 1 ? 'question' : 'questions'}`].filter(Boolean).join(' and ');

  return (
    <>
      <div className="page-head"><div><h1>Revise</h1><div className="sub">What you missed comes back just before you would forget it.</div></div></div>
      {error && <div className="notice error" role="alert">{error}</div>}

      <div className="next-step">
        <div>
          <div className="next-eyebrow">Today&apos;s revision</div>
          <div className="next-title">{parts ? `${parts}, about ${minutes} minutes` : s && s.done_today > 0 ? 'Done for today' : 'Nothing is due today'}</div>
          <div className="next-body">
            {parts ? (questions > 0 && (s?.due_questions ?? 0) > 10 ? `${s!.due_questions} questions are waiting. Ten at a time is enough.` : 'Cards first, then questions.')
              : s?.next_due ? `The next ones are due on ${formatDate(s.next_due)}${s.tomorrow > 0 ? ` (${s.tomorrow})` : ''}.`
              : 'Take a quiz or a test. Anything you get wrong, or guess, will appear here.'}
          </div>
        </div>
        <div className="next-actions">
          {cards.length > 0 ? <Link href="/revise/cards" className="btn light">Start</Link>
            : questions > 0 ? <form action={startReview}><SubmitButton className="btn light" pendingText="Starting…">Start</SubmitButton></form>
            : <Link href="/learn" className="btn light">Choose a topic</Link>}
          {cards.length > 0 && questions > 0 && <form action={startReview}><SubmitButton className="btn outline-light" pendingText="Starting…">Questions only</SubmitButton></form>}
        </div>
      </div>

      {s && s.mistakes > 0 && (
        <div className="card mistakes-card">
          <div className="mk-head">
            <div>
              <h2>{s.mistakes} {s.mistakes === 1 ? 'mistake' : 'mistakes'} to fix</h2>
              <p className="muted">A question leaves this list after you get it right on two different days. Fix one topic at a time.</p>
            </div>
            {ms && (ms.fixed_week > 0 || ms.wrong_week > 0) && (
              <div className="mk-week" aria-label="This week">
                <span className="mk-eyebrow">This week</span>
                <span className="mk-fixed"><b>{ms.fixed_week}</b> fixed</span>
                <span className="mk-new"><b>{ms.wrong_week}</b> got wrong</span>
                <span className="mk-verdict">{ms.fixed_week > ms.wrong_week ? 'The list is shrinking.' : ms.fixed_week === ms.wrong_week ? 'Holding steady.' : 'Fix a topic below to turn this round.'}</span>
              </div>
            )}
          </div>
          {ms && ms.topics.length > 0 && (
            <ul className="mk-topics">
              {ms.topics.map((t) => (
                <li key={t.id}>
                  <div className="mk-name">
                    <Link href={`/learn/${t.id}`}>{t.name}</Link>
                    <span className="muted">{t.subject} <VisualLink topic={t.name} /></span>
                  </div>
                  <span className="mk-n" aria-label={`${t.n} mistakes`}>{t.n}</span>
                  <span className="mk-bar" aria-hidden="true"><span style={{ width: `${Math.max(6, Math.round((100 * t.n) / ms.topics[0].n))}%` }} /></span>
                  <form action={startMistakesAttempt}>
                    <input type="hidden" name="topic" value={t.id} />
                    <SubmitButton className="btn secondary small" pendingText="Starting…">Fix {Math.min(20, t.n)}</SubmitButton>
                  </form>
                </li>
              ))}
            </ul>
          )}
          <div className="mk-foot">
            <form action={startMistakesAttempt}><SubmitButton className="btn secondary" pendingText="Starting…">Mixed: retry {Math.min(20, s.mistakes)}</SubmitButton></form>
            <Link href="/revise/weak-points" className="btn">My weak-points sheet</Link>
            {ms && ms.topic_count > ms.topics.length && <span className="muted">and {ms.topic_count - ms.topics.length} more {ms.topic_count - ms.topics.length === 1 ? 'topic' : 'topics'} on the sheet</span>}
          </div>
        </div>
      )}

      <div className="tool-grid">
        {TOOLS.map((t) => (
          <Link key={t.title} href={t.href} className="card tool-card"><Icon name={t.icon} size={22} /><b>{t.title}</b><span className="muted">{t.sub}</span></Link>
        ))}
      </div>

      {s && s.scheduled + s.learned > 0 && (
        <details className="plain-fold">
          <summary>How the schedule works</summary>
          <p>A wrong answer or a guess comes back the next day. Each time you get it right it waits longer: 3, 7, 16, then 35 days. After that it counts as learned. A wrong answer starts again from the next day.</p>
          <p>You have {s.scheduled} {s.scheduled === 1 ? 'item' : 'items'} on the schedule and {s.learned} learned.</p>
        </details>
      )}
    </>
  );
}
