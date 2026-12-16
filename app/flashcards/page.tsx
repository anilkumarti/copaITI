import Link from 'next/link';
import { asLang, biText } from '@/lib/lang';
import { bySubject, getTopics } from '@/lib/overview';
import { getProfile, requireUser } from '@/lib/session';

export const metadata = { title: 'Flashcards' };

export default async function FlashcardsIndex() {
  await requireUser();
  const [topics, profile] = await Promise.all([getTopics(), getProfile()]);
  const focus = profile?.focus_subjects ?? [];
  const language = asLang(profile?.language);
  const groups = bySubject(topics.filter((t) => t.cards > 0)).sort((a, b) => Number(focus.includes(b.id)) - Number(focus.includes(a.id)));
  return (
    <>
      <div className="page-head">
        <div>
          <div className="crumbs"><Link href="/revise">Revise</Link> › Flashcards</div>
          <h1>Flashcards</h1>
          <div className="sub">Short cards taken from the official notes, the same for everyone.</div>
        </div>
      </div>
      {groups.length === 0 && <div className="card empty">No cards have been published yet.</div>}
      {groups.map((g) => (
        <div className="card" key={g.id}>
          <div className="card-head"><h2>{biText(g.name_en, g.name_hi, language)}</h2>{focus.includes(g.id) && <span className="hint">Studying now</span>}</div>
          <div className="fc-topics">
            {g.topics.map((t) => (
              <Link key={t.topic_id} href={`/flashcards/${t.topic_id}`} className="fc-topic">{biText(t.name_en, t.name_hi, language)}<span className="badge neutral">{t.cards}</span></Link>
            ))}
          </div>
        </div>
      ))}
    </>
  );
}
