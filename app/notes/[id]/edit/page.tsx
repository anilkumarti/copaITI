import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { requireUser } from '@/lib/session';
import { createClient } from '@/lib/supabase/server';
import { updateNote } from '../../actions';
import NoteForm from '../../NoteForm';

export default async function EditNotePage(props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const supabase = createClient();
  const user = await requireUser();
  const { data: note } = await supabase.from('notes').select('id, topic_id, author_id, author_name, title, body, difficulty').eq('id', params.id).maybeSingle();
  if (!note) notFound();
  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).maybeSingle();
  if (note.author_id !== user.id && profile?.role !== 'admin') redirect(`/notes/${note.id}`);

  return (
    <>
      <div className="page-head">
        <div>
          <div className="muted" style={{ fontSize: '0.88rem' }}><Link href={`/notes/${note.id}`}>Back to the note</Link></div>
          <h1>Edit note</h1>
        </div>
      </div>
      <div className="card">
        <NoteForm action={updateNote} topicId={note.topic_id} noteId={note.id} initial={{ title: note.title, body: note.body, difficulty: note.difficulty }} submitLabel="Save changes" authorName={note.author_name} />
      </div>
    </>
  );
}
