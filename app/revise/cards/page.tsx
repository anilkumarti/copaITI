import Link from 'next/link';
import { startReview } from '@/app/actions';
import CardSession from '@/components/CardSession';
import SubmitButton from '@/components/SubmitButton';
import { dueCards } from '@/lib/cards';
import { asLang } from '@/lib/lang';
import { getProfile, requireUser } from '@/lib/session';

export const metadata = { title: 'Revision cards' };

export default async function ReviseCardsPage() {
  await requireUser();
  const [cards, profile] = await Promise.all([dueCards(), getProfile()]);
  const next = (
    <div className="rev-actions">
      <form action={startReview}><SubmitButton className="btn" pendingText="Starting…">Now 10 questions</SubmitButton></form>
      <Link href="/revise" className="btn secondary">Stop here</Link>
    </div>
  );
  return (
    <>
      <div className="page-head">
        <div>
          <div className="crumbs"><Link href="/revise">Revise</Link> › Cards</div>
          <h1>Today&apos;s cards</h1>
        </div>
      </div>
      {cards.length > 0
        ? <CardSession cards={cards} language={asLang(profile?.language)} showTopic done={next} />
        : <div className="card"><h2 style={{ marginTop: 0 }}>No cards due</h2><p className="muted">You are up to date with cards. Go on to the questions.</p>{next}</div>}
    </>
  );
}
