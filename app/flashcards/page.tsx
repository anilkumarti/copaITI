import Link from 'next/link';
import { getFocus } from '@/lib/focus';
import { createClient } from '@/lib/supabase/server';
import type { NoteRow } from '@/lib/notes';

type SubjectRow = { id: string; name_en: string; track: string; sort_order: number; topics: { id: string; name_en: string; sort_order: number }[] };

export default async function FlashcardsIndex() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const [{ data: subjectData }, { data: notes }] = await Promise.all([
    supabase.from('subjects').select('id, name_en, track, sort_order, topics(id, name_en, sort_order)').order('track').order('sort_order'),
    supabase.rpc('list_notes', { p_limit: 500 }),
  ]);
  const focusIds = user ? (await getFocus(supabase, user.id)).subjects : [];
  const withNotes = new Set(((notes ?? []) as NoteRow[]).map((n) => n.topic_id));
  const subjects = ((subjectData ?? []) as unknown as SubjectRow[])
    .filter((s) => s.topics.length > 0)
    .sort((a, b) => Number(focusIds.includes(b.id)) - Number(focusIds.includes(a.id)));
  return (
    <>
      <div className="page-head">
        <div>
          <h1>Flashcards</h1>
          <div className="sub">Flip through short question and answer cards for any topic. Topics marked Notes are built from your notes.</div>
        </div>
      </div>
      {subjects.map((s) => (
        <div className="card" key={s.id}>
          <div className="card-head"><h2>{s.name_en}</h2>{focusIds.includes(s.id) && <span className="hint">Studying now</span>}</div>
          <div className="fc-topics">
            {[...s.topics].sort((a, b) => a.sort_order - b.sort_order).map((t) => (
              <Link key={t.id} href={`/flashcards/${t.id}`} className="fc-topic">
                {t.name_en}{withNotes.has(t.id) && <span className="badge ok">Notes</span>}
              </Link>
            ))}
          </div>
        </div>
      ))}
    </>
  );
}
