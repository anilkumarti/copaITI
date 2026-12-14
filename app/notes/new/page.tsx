import Link from 'next/link';
import CopyPrompt from '@/components/CopyPrompt';
import { loadTopic, topicPrompt } from '@/lib/notes';
import { createClient } from '@/lib/supabase/server';
import { createNote } from '../actions';
import NoteForm from '../NoteForm';

type SubjectRow = { id: string; name_en: string; sort_order: number; topics: { id: string; name_en: string; sort_order: number }[] };

export default async function NewNotePage(props: { searchParams: Promise<{ topic?: string }> }) {
  const searchParams = await props.searchParams;
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user?.is_anonymous) {
    return (
      <div className="card" style={{ maxWidth: 560 }}>
        <h1 style={{ marginTop: 0 }}>Sign up to write notes</h1>
        <p className="muted">Notes are shared with everyone, so writing needs a free account. Your guest results are kept when you sign up.</p>
        <Link href="/signup" className="btn">Create an account</Link>
      </div>
    );
  }

  const topic = searchParams.topic ? await loadTopic(supabase, searchParams.topic) : null;
  const { data: profile } = await supabase.from('profiles').select('display_name').eq('id', user!.id).maybeSingle();
  const authorName = profile?.display_name ?? 'Member';

  if (!topic) {
    const { data } = await supabase.from('subjects').select('id, name_en, sort_order, topics(id, name_en, sort_order)').order('track').order('sort_order');
    const subjects = ((data ?? []) as unknown as SubjectRow[]).filter((s) => s.topics.length > 0);
    return (
      <>
        <div className="page-head"><div><h1>Write a note</h1><div className="sub">First choose the topic your note is about.</div></div></div>
        <form method="get" className="card" style={{ display: 'grid', gap: 14, maxWidth: 520 }}>
          <label className="field">
            Topic
            <select name="topic" required defaultValue="">
              <option value="" disabled>Select a topic</option>
              {subjects.map((s) => (
                <optgroup key={s.id} label={s.name_en}>
                  {s.topics.sort((a, b) => a.sort_order - b.sort_order).map((t) => <option key={t.id} value={t.id}>{t.name_en}</option>)}
                </optgroup>
              ))}
            </select>
          </label>
          <div><button className="btn" type="submit">Continue</button></div>
        </form>
      </>
    );
  }

  const prompt = await topicPrompt(supabase, topic, user!.id);
  return (
    <>
      <div className="page-head">
        <div>
          <div className="muted" style={{ fontSize: '0.88rem' }}><Link href="/notes">Exam notes</Link> › {topic.subject} › <Link href={`/notes/topic/${topic.id}`}>{topic.name}</Link></div>
          <h1>Write a note on {topic.name}</h1>
        </div>
      </div>
      <div className="card">
        <div className="card-head"><h2>Need a draft first?</h2></div>
        <CopyPrompt prompt={prompt} />
      </div>
      <div className="card"><NoteForm action={createNote} topicId={topic.id} submitLabel="Publish note" authorName={authorName} /></div>
    </>
  );
}
