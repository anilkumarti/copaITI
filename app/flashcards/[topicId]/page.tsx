import Link from 'next/link';
import { notFound } from 'next/navigation';
import { startTopicQuiz } from '@/app/actions';
import CardListen from '@/components/CardListen';
import CardSession from '@/components/CardSession';
import SubmitButton from '@/components/SubmitButton';
import { topicCards } from '@/lib/cards';
import { asLang, biText } from '@/lib/lang';
import { getTopics } from '@/lib/overview';
import { getProfile, requireUser } from '@/lib/session';

export const metadata = { title: 'Flashcards' };

export default async function FlashcardsPage(props: { params: Promise<{ topicId: string }> }) {
  const { topicId } = await props.params;
  await requireUser();
  const [topics, profile] = await Promise.all([getTopics(), getProfile()]);
  const topic = topics.find((t) => t.topic_id === topicId);
  if (!topic) notFound();
  const language = asLang(profile?.language);
  const cards = await topicCards(topicId, topic.name_en);
  return (
    <>
      <div className="page-head">
        <div>
          <div className="crumbs"><Link href="/flashcards">Flashcards</Link> › {topic.subject_en}</div>
          <h1>{biText(topic.name_en, topic.name_hi, language)}</h1>
        </div>
        <Link href={`/learn/${topicId}`} className="btn secondary">Open topic</Link>
      </div>
      {cards.length === 0 ? (
        <div className="card empty">There are no cards for this topic yet. <Link href={`/learn/${topicId}`}>Read its notes</Link>.</div>
      ) : (
        <>
          <CardSession cards={cards} language={language} done={(
            <div className="rev-actions">
              <form action={startTopicQuiz}><input type="hidden" name="topic" value={topicId} /><SubmitButton className="btn" pendingText="Starting…">Quiz on this topic</SubmitButton></form>
              <Link href="/flashcards" className="btn secondary">Other topics</Link>
            </div>
          )} />
          <details className="plain-fold"><summary>Listen to these cards</summary><CardListen cards={cards} language={language} resumeKey={topicId} /></details>
        </>
      )}
    </>
  );
}
