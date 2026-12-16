import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { DraftAll, NoteHindiCard, QuestionHindiCard, type HindiRow } from './HindiCards';

export const metadata = { title: 'Hindi' };

const PAGE = 10;
const SHOW = [['draft', 'To check'], ['none', 'No Hindi yet'], ['approved', 'Approved']] as const;
const UUID = /^[0-9a-f-]{36}$/i;
type NoteRow = { id: string; title: string; body: string; title_hi: string | null; body_hi: string | null; hi_status: string };

// Hindi reaches students only after a person approves it here. Mock subjects come first.
export default async function HindiPage(props: { searchParams: Promise<{ show?: string; subject?: string; page?: string; of?: string }> }) {
  const sp = await props.searchParams;
  const show = SHOW.find(([k]) => k === sp.show)?.[0] ?? 'draft';
  const subject = UUID.test(sp.subject ?? '') ? sp.subject! : '';
  const page = Math.max(1, Math.floor(Number(sp.page)) || 1);
  const notes = sp.of === 'notes';
  const href = (o: Record<string, string>) => `/admin/hindi?${new URLSearchParams({ of: notes ? 'notes' : 'questions', show, subject, ...o })}`;
  const supabase = createClient();
  const [{ data: subjects }, { data: list, error }, { data: noteList }] = await Promise.all([
    supabase.from('subjects').select('id, name_en').order('track', { ascending: false }).order('sort_order'),
    notes ? Promise.resolve({ data: null, error: null }) : supabase.rpc('admin_hindi_list', { p_show: show, p_subject: subject || null, p_limit: PAGE, p_offset: (page - 1) * PAGE }),
    notes ? supabase.from('notes').select('id, title, body, title_hi, body_hi, hi_status').eq('official', true).eq('hi_status', show).order('title').limit(60) : Promise.resolve({ data: null }),
  ]);
  const data = list as { none: number; draft: number; approved: number; rows: HindiRow[] } | null;
  const total = data?.[show] ?? 0;

  return (
    <>
      <div className="page-head">
        <div><h1>Hindi</h1><div className="sub">Students see Hindi only after you approve it. Read each draft against the English.</div></div>
      </div>
      {error && <div className="notice error">Could not load: {error.message}</div>}
      <div className="chips" style={{ marginBottom: 10 }}>
        <Link href={href({ of: 'questions' })} className={`chip${notes ? '' : ' on'}`}>Questions</Link>
        <Link href={href({ of: 'notes' })} className={`chip${notes ? ' on' : ''}`}>Notes</Link>
      </div>
      <div className="chips" style={{ marginBottom: 14 }}>
        {SHOW.map(([k, l]) => <Link key={k} href={href({ show: k })} className={`chip${show === k ? ' on' : ''}`}>{l}{data ? ` (${data[k]})` : ''}</Link>)}
      </div>

      {notes ? (
        ((noteList ?? []) as NoteRow[]).length === 0 ? <div className="card empty">No notes here.</div> : (noteList as NoteRow[]).map((n) => <NoteHindiCard key={`${n.id}${n.hi_status}`} note={n} />)
      ) : (
        <>
          <form action="/admin/hindi" className="form-row" style={{ marginBottom: 14 }}>
            <input type="hidden" name="show" value={show} />
            <select name="subject" defaultValue={subject} aria-label="Subject"><option value="">All subjects</option>{(subjects ?? []).map((s) => <option key={s.id} value={s.id}>{s.name_en}</option>)}</select>
            <button className="btn secondary">Show</button>
          </form>
          {show === 'none' && (data?.rows.length ?? 0) > 0 && <DraftAll ids={data!.rows.slice(0, 5).map((r) => r.version_id)} />}
          {data && data.rows.length === 0 && <div className="card empty">{show === 'draft' ? 'No drafts to check.' : 'Nothing here.'}</div>}
          {data?.rows.map((r) => <QuestionHindiCard key={`${r.version_id}${r.hi_status}`} row={r} />)}
          {total > PAGE && (
            <div className="form-row">
              {page > 1 && <Link className="btn secondary" href={href({ page: String(page - 1) })}>← Previous</Link>}
              {page * PAGE < total && <Link className="btn secondary" href={href({ page: String(page + 1) })}>Next →</Link>}
            </div>
          )}
        </>
      )}
    </>
  );
}
