import Link from 'next/link';
import { ANSWER_BADGE, SOURCE_LABEL, loadOfficial, paperLabel, sourceLink } from '@/lib/official';
import { starterRows } from '@/lib/pyqImport';
import { createClient } from '@/lib/supabase/server';
import CopyRows from './CopyRows';
import PyqImport from './PyqImport';

export const metadata = { title: 'PYQ papers' };
export const maxDuration = 60;

// Source record of every original paper, how much of it is in the app, and the import.
export default async function PyqAdminPage() {
  const supabase = createClient();
  const { papers, loaded } = await loadOfficial(supabase);
  const have = new Map<string, Set<number>>();
  // Read in pages: one request returns at most 1,000 rows.
  for (let from = 0; ; from += 1000) {
    const { data } = await supabase.from('questions').select('exam_ref, pyq_no').not('exam_ref', 'is', null).order('exam_ref').order('pyq_no').range(from, from + 999);
    for (const q of data ?? []) have.set(q.exam_ref, (have.get(q.exam_ref) ?? new Set()).add(q.pyq_no));
    if ((data?.length ?? 0) < 1000) break;
  }
  const total = papers.reduce((n, p) => n + p.question_count, 0);
  const added = [...loaded.values()].reduce((n, l) => n + l.n, 0);

  return (
    <>
      <div className="page-head">
        <div><h1>PYQ papers</h1><div className="sub">{papers.length} real papers on record, {added} of their {total} questions added. Only original questions belong here.</div></div>
      </div>
      <div className="card pyq-admin" style={{ padding: 0, overflow: 'hidden' }}>
        <table>
          <thead><tr><th>Paper</th><th>Source</th><th>Answers</th><th>Added</th><th /></tr></thead>
          <tbody>
            {papers.map((p) => {
              const l = loaded.get(p.ref);
              return (
                <tr key={p.ref}>
                  <td data-label="Paper"><b>{paperLabel(p)}</b><small>{p.ref}</small></td>
                  <td data-label="Source"><a href={sourceLink(p)} target="_blank" rel="noreferrer">{SOURCE_LABEL[p.source_type]}</a>{p.source_page && p.source_page > 1 ? <small>from page {p.source_page}</small> : null}</td>
                  <td data-label="Answers"><span className={`badge ${ANSWER_BADGE[p.key_status].cls}`}>{ANSWER_BADGE[p.key_status].label}s</span></td>
                  <td data-label="Added">{l ? <Link href={`/admin/papers/${l.paperId}`}>{l.n} of {p.question_count}, {l.status === 'published' ? 'published' : l.status === 'draft' ? 'draft' : 'unpublished'}</Link> : `0 of ${p.question_count}`}</td>
                  <td style={{ textAlign: 'right' }}>{(l?.n ?? 0) < p.question_count && <CopyRows rows={starterRows(p, have.get(p.ref) ?? new Set())} label={`Copy rows to fill for ${paperLabel(p)}`} />}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <PyqImport />
    </>
  );
}
