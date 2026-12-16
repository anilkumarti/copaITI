import Link from 'next/link';
import CardListen from '@/components/CardListen';
import { dueCards } from '@/lib/cards';
import { asLang } from '@/lib/lang';
import { getProfile, requireUser } from '@/lib/session';

export const metadata = { title: 'Listen and revise' };

export default async function ListenPage() {
  await requireUser();
  const [cards, profile] = await Promise.all([dueCards(40, 20), getProfile()]);
  return (
    <>
      <div className="page-head">
        <div>
          <div className="crumbs"><Link href="/revise">Revise</Link> › Listen</div>
          <h1>Listen and revise</h1>
          <div className="sub">You hear the question, get four seconds to think, then hear the answer. If you stop, it carries on from there next time.</div>
        </div>
      </div>
      {cards.length > 0
        ? <><CardListen cards={cards} language={asLang(profile?.language)} resumeKey="due" /><p className="muted">Listening does not mark cards as done. Rate them in <Link href="/revise/cards">today&apos;s cards</Link>.</p></>
        : <div className="card"><p style={{ marginTop: 0 }}><b>Nothing is due today.</b></p><p className="muted">You can still listen to any topic.</p><Link href="/flashcards" className="btn">Choose a topic</Link></div>}
    </>
  );
}
