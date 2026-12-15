import Link from 'next/link';
import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { loadTopic } from '@/lib/notes';
import Deck from './Deck';

export default async function FlashcardsPage(props: { params: Promise<{ topicId: string }> }) {
  const { topicId } = await props.params;
  const supabase = createClient();
  const topic = await loadTopic(supabase, topicId);
  if (!topic) notFound();
  return (
    <>
      <div className="page-head">
        <div>
          <div className="muted" style={{ fontSize: '0.88rem' }}><Link href="/flashcards">Flashcards</Link> › {topic.subject}</div>
          <h1>{topic.name}</h1>
        </div>
        <Link href={`/notes/topic/${topic.id}`} className="btn secondary">Read notes</Link>
      </div>
      <Deck topicId={topic.id} topic={topic.name} />
    </>
  );
}
