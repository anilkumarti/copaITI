import Link from 'next/link';
import SubmitButton from '@/components/SubmitButton';
import { formatDateTime } from '@/lib/format';
import { createClient } from '@/lib/supabase/server';
import { deletePaper, setPaperStatus } from '../actions';

type Paper = {
  id: string;
  title: string;
  track: string | null;
  status: 'draft' | 'published' | 'retired';
  question_count: number;
  created_at: string;
  subjects: { name_en: string } | null;
  topics: { name_en: string } | null;
};

const STATUS: Record<Paper['status'], { label: string; cls: string }> = {
  draft: { label: 'Draft', cls: 'open' },
  published: { label: 'Published', cls: 'ok' },
  retired: { label: 'Unpublished', cls: 'neutral' },
};

export default async function AdminPapersPage(
  props: { searchParams: Promise<{ done?: string; n?: string; error?: string }> }
) {
  const searchParams = await props.searchParams;
  const supabase = createClient();
  const { data } = await supabase
    .from('papers')
    .select('id, title, track, status, question_count, created_at, subjects(name_en), topics(name_en)')
    .order('created_at', { ascending: false });
  const papers = (data ?? []) as unknown as Paper[];

  const done =
    searchParams.done === 'published' ? `Paper saved and published${searchParams.n ? ` (${searchParams.n} questions)` : ''}. Students can practise it now.`
    : searchParams.done === 'draft' ? `Paper saved as a draft${searchParams.n ? ` (${searchParams.n} questions)` : ''}. Students cannot see it yet.`
    : searchParams.done === 'deleted' ? 'Paper deleted.'
    : searchParams.done === 'retired' ? 'Paper unpublished. Students no longer see its questions.'
    : null;

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Question papers</h1>
          <div className="sub">Add a paper as JSON, check the preview, then publish it for students.</div>
        </div>
        <Link href="/admin/new" className="btn">New paper</Link>
      </div>

      {done && <div className="notice ok">{done}</div>}
      {searchParams.error && <div className="notice error">{searchParams.error}</div>}

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {papers.length === 0 ? (
          <div className="empty">No papers yet. <Link href="/admin/new">Add the first one</Link>.</div>
        ) : (
          <table>
            <thead>
              <tr><th>Paper</th><th>Category</th><th>Subject / topic</th><th>Questions</th><th>Status</th><th>Added</th><th /></tr>
            </thead>
            <tbody>
              {papers.map((p) => (
                <tr key={p.id}>
                  <td data-label="Paper"><Link href={`/admin/papers/${p.id}`}><b>{p.title}</b></Link></td>
                  <td data-label="Category">
                    {p.track
                      ? <span className={`badge ${p.track === 'trade' ? 'trade' : 'nontrade'}`}>{p.track === 'trade' ? 'Trade' : 'Non-trade'}</span>
                      : <span className="badge neutral">Mixed</span>}
                  </td>
                  <td data-label="Subject">
                    {p.subjects ? <>{p.subjects.name_en}{p.topics && <span className="muted"> / {p.topics.name_en}</span>}</> : <span className="muted">Several subjects</span>}
                  </td>
                  <td data-label="Questions">{p.question_count}</td>
                  <td data-label="Status"><span className={`badge ${STATUS[p.status].cls}`}>{STATUS[p.status].label}</span></td>
                  <td data-label="Added">{formatDateTime(p.created_at)}</td>
                  <td style={{ textAlign: 'right' }}>
                    <div style={{ display: 'inline-flex', gap: 8 }}>
                    <form action={setPaperStatus}>
                      <input type="hidden" name="paper" value={p.id} />
                      <input type="hidden" name="status" value={p.status === 'published' ? 'retired' : 'published'} />
                      <SubmitButton className={`btn ${p.status === 'published' ? 'secondary' : ''}`} pendingText="Saving…">
                        {p.status === 'published' ? 'Unpublish' : 'Publish'}
                      </SubmitButton>
                    </form>
                    {p.status !== 'published' && (
                      <form action={deletePaper}>
                        <input type="hidden" name="paper" value={p.id} />
                        <SubmitButton className="btn ghost" pendingText="Deleting…">Delete</SubmitButton>
                      </form>
                    )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
