import Link from 'next/link';
import WeightBadge from '@/components/WeightBadge';
import { weightOf } from '@/lib/examWeights';
import { getProfile, requireUser } from '@/lib/session';
import { createClient } from '@/lib/supabase/server';
import { NOTE_LEVELS, withCopa, type NoteRow } from '@/lib/notes';
import NoteCard from './NoteCard';

type Search = { q?: string; subject?: string; difficulty?: string; kind?: string };
type SubjectRow = { id: string; slug: string; name_en: string; track: string; sort_order: number; topics: { id: string; slug: string; name_en: string; sort_order: number }[] };

export const metadata = { title: 'All notes' };

export default async function NotesPage(props: { searchParams: Promise<Search> }) {
  const searchParams = await props.searchParams;
  const supabase = createClient();
  const user = await requireUser();
  const q = (searchParams.q ?? '').trim().slice(0, 80);
  const subject = searchParams.subject || null;
  const difficulty = Number(searchParams.difficulty) || null;
  const kind = searchParams.kind === 'admin' || searchParams.kind === 'community' ? searchParams.kind : null;
  const filtering = !!(q || subject || difficulty || kind);

  const [{ data: exam }, { data: subjectData }, { data: filtered }, { data: all }] = await Promise.all([
    supabase.from('exams').select('name').limit(1).maybeSingle(),
    supabase.from('subjects').select('id, slug, name_en, track, sort_order, topics(id, slug, name_en, sort_order)').order('track').order('sort_order'),
    filtering
      ? supabase.rpc('list_notes', { p_subject: subject, p_topic: null, p_difficulty: difficulty, p_q: q || null, p_kind: kind, p_limit: 100 })
      : Promise.resolve({ data: [] as NoteRow[] }),
    supabase.rpc('list_notes', { p_limit: 500 }),
  ]);

  const focusIds = (await getProfile())?.focus_subjects ?? [];
  const subjects = ((subjectData ?? []) as unknown as SubjectRow[])
    .filter((s) => s.topics.length > 0)
    .sort((a, b) => Number(focusIds.includes(b.id)) - Number(focusIds.includes(a.id)));
  const results = (filtered ?? []) as NoteRow[];
  const everything = (all ?? []) as NoteRow[];
  const counts = new Map<string, { admin: number; community: number }>();
  for (const n of everything) {
    const c = counts.get(n.topic_id) ?? { admin: 0, community: 0 };
    if (n.official) c.admin++; else c.community++;
    counts.set(n.topic_id, c);
  }
  const isGuest = user.guest;

  return (
    <>
      <div className="page-head">
        <div>
          <h1>All notes</h1>
          <div className="sub">Short revision notes by topic, from admins and other learners. {everything.length} {everything.length === 1 ? 'note' : 'notes'} so far.</div>
        </div>
        {isGuest ? <Link href="/signup" className="btn">Sign up to write notes</Link> : <Link href="/notes/new" className="btn">Write a note</Link>}
      </div>

      <form className="card notes-filter" method="get">
        <input type="search" name="q" defaultValue={q} placeholder="Search notes" aria-label="Search notes" />
        <select name="subject" defaultValue={subject ?? ''} aria-label="Subject">
          <option value="">All subjects</option>
          {subjects.map((s) => <option key={s.id} value={s.id}>{s.name_en}</option>)}
        </select>
        <select name="difficulty" defaultValue={difficulty ?? ''} aria-label="Difficulty">
          <option value="">Any difficulty</option>
          {NOTE_LEVELS.map((l) => <option key={l.value} value={l.value}>{l.label}</option>)}
        </select>
        <select name="kind" defaultValue={kind ?? ''} aria-label="Source">
          <option value="">Admin and community</option>
          <option value="admin">Admin notes</option>
          <option value="community">Community notes</option>
        </select>
        <button className="btn" type="submit">Search</button>
        {filtering && <Link href="/notes" className="btn secondary">Clear</Link>}
      </form>

      {filtering ? (
        results.length === 0 ? (
          <div className="card empty">No notes match. Try fewer filters.</div>
        ) : (
          <div className="note-grid">{results.map((n) => <NoteCard key={n.id} n={n} showTopic />)}</div>
        )
      ) : (
        <div className="card">
          <div className="card-head"><h2>{withCopa(exam?.name)}</h2><span className="hint">Choose a topic</span></div>
          <div className="subj-list">
            {subjects.map((s) => {
              const total = s.topics.reduce((a, t) => a + (counts.get(t.id)?.admin ?? 0) + (counts.get(t.id)?.community ?? 0), 0);
              return (
                <details key={s.id} className="subj">
                  <summary>
                    <span className="subj-name">{s.name_en}</span>
                    <span className="subj-stats"><WeightBadge w={weightOf(s.slug)} /> {total} {total === 1 ? 'note' : 'notes'}</span>
                  </summary>
                  <div className="topic-list">
                    {s.topics.sort((a, b) => a.sort_order - b.sort_order).map((t) => {
                      const c = counts.get(t.id) ?? { admin: 0, community: 0 };
                      return (
                        <Link key={t.id} href={`/learn/${t.id}`} className="topic-row topic-link-row">
                          <span className="topic-name">{t.name_en}</span>
                          <span className="muted topic-stats">
                            <WeightBadge w={weightOf(s.slug, t.slug)} />{' '}
                            {c.admin > 0 && <span className="badge exam" style={{ marginRight: 6 }}>{c.admin} admin</span>}
                            {c.community} community
                          </span>
                        </Link>
                      );
                    })}
                  </div>
                </details>
              );
            })}
          </div>
        </div>
      )}
    </>
  );
}
