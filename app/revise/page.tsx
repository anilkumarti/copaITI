import Link from 'next/link';
import { startMistakesAttempt, startReview } from '@/app/actions';
import Icon from '@/components/Icon';
import SubmitButton from '@/components/SubmitButton';
import { dueCards } from '@/lib/cards';
import { formatDate } from '@/lib/format';
import { getReviewStatus } from '@/lib/overview';
import { requireUser } from '@/lib/session';

export const metadata = { title: 'Revise' };

const TOOLS = [
  { href: '/revise/visulator', icon: 'eye', title: 'Visulator', sub: 'Real photos of ports, cables and devices' },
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
  const [s, cards] = await Promise.all([getReviewStatus(), dueCards()]);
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
        <div className="card row-card">
          <div><h2>{s.mistakes} {s.mistakes === 1 ? 'mistake' : 'mistakes'} to fix</h2><p className="muted">A question leaves this list after you get it right on two different days.</p></div>
          <form action={startMistakesAttempt}><SubmitButton className="btn secondary" pendingText="Starting…">Retry {Math.min(20, s.mistakes)}</SubmitButton></form>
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
