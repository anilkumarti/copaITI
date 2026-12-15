import Link from 'next/link';
import { notFound } from 'next/navigation';
import CopyPrompt from '@/components/CopyPrompt';
import ReadAloud from '@/components/ReadAloud';
import { noteSpeech } from '@/lib/noteMarkdown';
import { createClient } from '@/lib/supabase/server';
import { loadTopic, topicPrompt, type NoteRow } from '@/lib/notes';
import NoteCard from '../../NoteCard';

export default async function TopicNotesPage(props: { params: Promise<{ topicId: string }> }) {
  const params = await props.params;
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const topic = await loadTopic(supabase, params.topicId);
  if (!topic) notFound();

  const [{ data }, prompt, { data: bodies }] = await Promise.all([
    supabase.rpc('list_notes', { p_topic: topic.id, p_limit: 200 }),
    topicPrompt(supabase, topic, user!.id),
    supabase.from('notes').select('title, body').eq('topic_id', topic.id).eq('status', 'published').order('official', { ascending: false }).order('updated_at', { ascending: false }).limit(10),
  ]);
  // Read Aloud for the whole topic: each note is announced by its title, then read block by block.
  const spoken: { text: string; label: string }[] = [];
  for (const n of (bodies ?? []) as { title: string; body: string }[]) {
    spoken.push({ text: `${n.title}.`, label: n.title });
    for (const t of noteSpeech(n.body)) spoken.push({ text: t, label: n.title });
  }
  const notes = (data ?? []) as NoteRow[];
  const admin = notes.filter((n) => n.official);
  const community = notes.filter((n) => !n.official);
  const isGuest = !!user?.is_anonymous;

  return (
    <>
      <div className="page-head">
        <div>
          <div className="muted" style={{ fontSize: '0.88rem' }}><Link href="/notes">Exam notes</Link> › {topic.subject}</div>
          <h1>{topic.name}</h1>
        </div>
        <div className="rev-actions">
          <Link href={`/flashcards/${topic.id}`} className="btn secondary">Flashcards</Link>
          {isGuest ? <Link href="/signup" className="btn">Sign up to write notes</Link> : <Link href={`/notes/new?topic=${topic.id}`} className="btn">Write a note</Link>}
        </div>
      </div>

      <ReadAloud segments={spoken.map((x) => x.text)} labels={spoken.map((x) => x.label)} title="Listen to all notes" />

      <div className="card">
        <div className="card-head"><h2>Make your own notes with AI</h2></div>
        <p className="muted" style={{ marginTop: 0 }}>
          This prompt is written for <b>{topic.name}</b> in {topic.subject}. It asks for short, exact, exam-oriented notes and likely questions,
          and it includes your weak points in this topic when you have practised it.
        </p>
        <CopyPrompt prompt={prompt} />
      </div>

      <div className="card">
        <div className="card-head"><h2>Admin notes</h2><span className="hint">{admin.length}</span></div>
        {admin.length === 0 ? <div className="empty">No admin notes for this topic yet.</div> : <div className="note-grid">{admin.map((n) => <NoteCard key={n.id} n={n} />)}</div>}
      </div>

      <div className="card">
        <div className="card-head"><h2>Community notes</h2><span className="hint">{community.length}</span></div>
        {community.length === 0 ? (
          <div className="empty">No community notes yet. Be the first to share one.</div>
        ) : (
          <div className="note-grid">{community.map((n) => <NoteCard key={n.id} n={n} />)}</div>
        )}
      </div>
    </>
  );
}
