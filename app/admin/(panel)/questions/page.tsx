import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';

type Row = { id: string; stem_en: string; status: string; withdrawn: boolean; difficulty: number; subject: string; topic: string; paper: string | null; reports: number; hi_status: string };
const SHOW: [string, string][] = [['all', 'All questions'], ['reported', 'Reported'], ['withdrawn', 'Withdrawn'], ['draft', 'Drafts'], ['no_hindi', 'No Hindi yet'], ['hindi_draft', 'Hindi to check'], ['hindi_ok', 'Hindi approved']];
const PAGE = 25;
const UUID = /^[0-9a-f-]{36}$/i;

// Find any question by its words, or work through the ones students reported.
export const metadata = { title: 'Questions' };

export default async function AdminQuestionsPage(props: { searchParams: Promise<{ q?: string; subject?: string; show?: string; page?: string }> }) {
  const sp = await props.searchParams;
  const q = (sp.q ?? '').trim().slice(0, 200);
  const subject = UUID.test(sp.subject ?? '') ? sp.subject! : '';
  const show = SHOW.some(([k]) => k === sp.show) ? sp.show! : 'all';
  const page = Math.max(1, Math.floor(Number(sp.page)) || 1);

  const supabase = createClient();
  const [{ data: subjects }, { data, error }] = await Promise.all([
    supabase.from('subjects').select('id, name_en').order('track', { ascending: false }).order('sort_order'),
    supabase.rpc('admin_search_questions', { p_q: q || null, p_subject: subject || null, p_show: show, p_limit: PAGE, p_offset: (page - 1) * PAGE }),
  ]);
  const { total, rows } = (data ?? { total: 0, rows: [] }) as { total: number; rows: Row[] };
  const pages = Math.max(1, Math.ceil(total / PAGE));
  const href = (p: number) => `/admin/questions?${new URLSearchParams({ q, subject, show, page: String(p) })}`;

  return (
    <>
      <div className="page-head">
        <div><h1>Questions</h1><div className="sub">Search, correct or withdraw a single question. Reported questions come first.</div></div>
      </div>
      {error && <div className="notice error">Could not load questions: {error.message}</div>}

      <form className="card" action="/admin/questions">
        <div className="grid">
          <label className="field">Search<input name="q" defaultValue={q} placeholder="Words in the question or options" /></label>
          <label className="field">
            Subject
            <select name="subject" defaultValue={subject}>
              <option value="">All subjects</option>
              {(subjects ?? []).map((s) => <option key={s.id} value={s.id}>{s.name_en}</option>)}
            </select>
          </label>
          <label className="field">
            Show
            <select name="show" defaultValue={show}>{SHOW.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
          </label>
        </div>
        <button className="btn" style={{ marginTop: 12 }}>Search</button>
      </form>

      <div className="card-head" style={{ margin: '18px 0 10px' }}><h2>{total} {total === 1 ? 'question' : 'questions'}</h2>{pages > 1 && <span className="hint">Page {page} of {pages}</span>}</div>
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {rows.length === 0 ? <div className="empty">{show === 'reported' ? 'No open reports.' : 'No questions match.'}</div> : (
          <table>
            <thead><tr><th>Question</th><th>Topic</th><th>Level</th><th>Reports</th><th>Hindi</th><th>Status</th></tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td data-label="Question"><Link href={`/admin/questions/${r.id}`}><b>{r.stem_en.length > 140 ? `${r.stem_en.slice(0, 140)}…` : r.stem_en}</b></Link></td>
                  <td data-label="Topic">{r.subject}<span className="muted"> / {r.topic}</span></td>
                  <td data-label="Level">{r.difficulty}</td>
                  <td data-label="Reports">{r.reports > 0 ? <span className="badge bad">{r.reports}</span> : '–'}</td>
                  <td data-label="Hindi">{r.hi_status === 'approved' ? <span className="badge ok">Approved</span> : r.hi_status === 'draft' ? <span className="badge open">To check</span> : <span className="muted">None</span>}</td>
                  <td data-label="Status">{r.withdrawn ? <span className="badge bad">Withdrawn</span> : <span className={`badge ${r.status === 'published' ? 'ok' : 'neutral'}`}>{r.status === 'published' ? 'Published' : r.status === 'draft' ? 'Draft' : 'Unpublished'}</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      {pages > 1 && (
        <div className="form-row" style={{ marginTop: 14 }}>
          {page > 1 && <Link className="btn secondary" href={href(page - 1)}>← Previous</Link>}
          {page < pages && <Link className="btn secondary" href={href(page + 1)}>Next →</Link>}
        </div>
      )}
    </>
  );
}
