import Link from 'next/link';
import Icon from '@/components/Icon';
import { notFound } from 'next/navigation';
import SubmitButton from '@/components/SubmitButton';
import { formatDateTime } from '@/lib/format';
import ReadAloud from '@/components/ReadAloud';
import { NoteBody, NoteToc, noteSpeech } from '@/lib/noteMarkdown';
import { peekSetFor } from '@/lib/visulator/peek';
import { noteLevel } from '@/lib/notes';
import { requireUser } from '@/lib/session';
import { createClient } from '@/lib/supabase/server';
import { deleteNote, reportNote, toggleHelpful } from '../actions';

export default async function NotePage(
  props: { params: Promise<{ id: string }>; searchParams: Promise<{ error?: string; ok?: string }> }
) {
  const searchParams = await props.searchParams;
  const params = await props.params;
  const supabase = createClient();
  const user = await requireUser();
  const { data: note } = await supabase
    .from('notes')
    .select('id, topic_id, author_id, author_name, official, title, body, difficulty, status, created_at, updated_at, topics(name_en, slug, subjects(name_en, slug))')
    .eq('id', params.id)
    .maybeSingle();
  if (!note) notFound();

  const [{ data: profile }, { count: likes }, { data: mine }] = await Promise.all([
    supabase.from('profiles').select('role').eq('id', user.id).maybeSingle(),
    supabase.from('note_likes').select('*', { count: 'exact', head: true }).eq('note_id', note.id),
    supabase.from('note_likes').select('note_id').eq('note_id', note.id).eq('user_id', user.id).maybeSingle(),
  ]);
  const topic = note.topics as unknown as { name_en: string; slug: string; subjects: { name_en: string; slug: string } | null } | null;
  const isAdmin = profile?.role === 'admin';
  const isOwner = note.author_id === user.id;
  const isGuest = user.guest;

  return (
    <>
      <div className="page-head">
        <div>
          <div className="muted" style={{ fontSize: '0.88rem' }}>
            <Link href="/notes">Exam notes</Link> › {topic?.subjects?.name_en} › <Link href={`/learn/${note.topic_id}`}>{topic?.name_en}</Link>
          </div>
          <h1>{note.title}</h1>
          <div className="note-meta" style={{ marginTop: 8 }}>
            <span className={`badge ${note.official ? 'exam' : 'practice'}`}>{note.official ? 'Admin note' : 'Community note'}</span>
            <span className="badge neutral">{noteLevel(note.difficulty)}</span>
            {note.status === 'hidden' && <span className="badge bad">Hidden from others</span>}
            <span className="muted">by <b>{note.author_name}</b> · updated {formatDateTime(note.updated_at)}</span>
          </div>
        </div>
      </div>

      {searchParams.ok && <div className="notice ok">{searchParams.ok}</div>}
      {searchParams.error && <div className="notice error">{searchParams.error}</div>}

      <ReadAloud segments={noteSpeech(note.body)} containerId="note-reader" />

      <NoteToc text={note.body} />
      <div className="card" id="note-reader">
        <NoteBody text={note.body} reader explore={{ topic: topic?.name_en ?? note.title, subject: topic?.subjects?.name_en }} peek={peekSetFor(topic?.subjects?.slug, topic?.slug)} />
      </div>

      <div className="card note-actions">
        <form action={toggleHelpful}>
          <input type="hidden" name="id" value={note.id} />
          <SubmitButton className={`btn ${mine ? '' : 'secondary'}`} pendingText="…">{mine ? <><Icon name="thumb" size={16} /> Marked helpful</> : <><Icon name="thumb" size={16} /> Helpful</>} ({likes ?? 0})</SubmitButton>
        </form>
        {isGuest && <span className="muted">Sign up to mark notes helpful or report them.</span>}
        {(isOwner || isAdmin) && (
          <>
            <Link href={`/notes/${note.id}/edit`} className="btn secondary">Edit</Link>
            <details className="inline-confirm">
              <summary className="btn secondary" style={{ color: 'var(--danger)' }}>Delete</summary>
              <form action={deleteNote} style={{ marginTop: 8 }}>
                <input type="hidden" name="id" value={note.id} />
                <input type="hidden" name="topic_id" value={note.topic_id} />
                <SubmitButton className="btn danger" pendingText="Deleting…">Yes, delete this note</SubmitButton>
              </form>
            </details>
          </>
        )}
        {!isOwner && !isGuest && note.status === 'published' && (
          <details className="inline-confirm">
            <summary className="btn ghost">Report</summary>
            <form action={reportNote} style={{ display: 'grid', gap: 8, marginTop: 8, minWidth: 240 }}>
              <input type="hidden" name="id" value={note.id} />
              <input name="reason" maxLength={300} placeholder="What is wrong? (optional)" aria-label="Reason" />
              <SubmitButton className="btn secondary" pendingText="Sending…">Send report</SubmitButton>
            </form>
          </details>
        )}
      </div>
    </>
  );
}
