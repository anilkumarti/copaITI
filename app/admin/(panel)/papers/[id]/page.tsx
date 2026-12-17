import Link from 'next/link';
import { notFound } from 'next/navigation';
import SubmitButton from '@/components/SubmitButton';
import { formatDateTime } from '@/lib/format';
import { createClient } from '@/lib/supabase/server';
import { savePaperDetails } from '../../../contentActions';

type Q = { id: string; withdrawn: boolean; pyq_no: number | null; answer_status: string | null; cancelled: boolean; current_version_id: string | null; topics: { name_en: string; subjects: { name_en: string } | null } | null };
type V = { id: string; stem_en: string; options: { key: string; en: string }[] };
type K = { question_version_id: string; correct_key: string; explanation_en: string | null };

// Read-only view of a saved paper: every question with its correct answer and explanation.
export default async function PaperDetail(props: { params: Promise<{ id: string }>; searchParams: Promise<{ ok?: string; error?: string }> }) {
  const sp = await props.searchParams;
  const params = await props.params;
  const supabase = createClient();
  const { data: paper } = await supabase
    .from('papers')
    .select('id, title, status, question_count, created_at, kind, exam_year, exam_shift, exam_ref')
    .eq('id', params.id)
    .maybeSingle();
  if (!paper) notFound();

  const { data: qs } = await supabase
    .from('questions')
    .select('id, withdrawn, current_version_id, pyq_no, answer_status, cancelled, topics(name_en, subjects(name_en))')
    .eq('paper_id', paper.id)
    .order('pyq_no').order('created_at');
  const rows = (qs ?? []) as unknown as Q[];
  const vids = rows.map((r) => r.current_version_id).filter(Boolean) as string[];

  const [{ data: vs }, { data: ks }] = await Promise.all([
    supabase.from('question_versions').select('id, stem_en, options').in('id', vids),
    supabase.from('question_keys').select('question_version_id, correct_key, explanation_en').in('question_version_id', vids),
  ]);
  const versionOf = new Map(((vs ?? []) as V[]).map((v) => [v.id, v]));
  const keyOf = new Map(((ks ?? []) as K[]).map((k) => [k.question_version_id, k]));

  return (
    <>
      <div className="page-head">
        <div>
          <h1>{paper.title}</h1>
          <div className="sub">
            {paper.status === 'published' ? 'Published' : paper.status === 'draft' ? 'Draft' : 'Unpublished'} · {paper.question_count} questions · added {formatDateTime(paper.created_at)}
          </div>
        </div>
        <Link href="/admin" className="btn secondary">Back to papers</Link>
      </div>

      {sp.ok && <div className="notice ok">{sp.ok}</div>}
      {sp.error && <div className="notice error">{sp.error}</div>}
      {paper.kind === 'official' ? <div className="notice info">Original paper. Its source, date and answer checks are under <Link href="/admin/pyq">PYQ papers</Link>.</div> : <details className="card">
        <summary><b>Paper details</b> <span className="muted">{paper.kind === 'previous_year' ? `Based on the ${paper.exam_year} paper` : 'Practice paper'}</span></summary>
        <form action={savePaperDetails} style={{ marginTop: 12 }}>
          <input type="hidden" name="id" value={paper.id} />
          <label className="field">Title<input name="title" required maxLength={160} defaultValue={paper.title} /></label>
          <div className="grid" style={{ marginTop: 10 }}>
            <label className="field">Kind<select name="kind" defaultValue={paper.kind}><option value="practice">Practice paper</option><option value="previous_year">Based on a previous-year paper</option></select></label>
            <label className="field">Year of the real paper<input name="year" type="number" min={1990} max={2100} defaultValue={paper.exam_year ?? ''} /></label>
            <label className="field">Date and shift<input name="shift" maxLength={60} placeholder="30 Sep, shift 2" defaultValue={paper.exam_shift ?? ''} /></label>
          </div>
          <SubmitButton className="btn" pendingText="Saving…">Save details</SubmitButton>
        </form>
      </details>}

      {rows.map((r, i) => {
        const v = r.current_version_id ? versionOf.get(r.current_version_id) : undefined;
        const k = r.current_version_id ? keyOf.get(r.current_version_id) : undefined;
        return (
          <div key={r.id} className="card" style={{ marginBottom: 12 }}>
            <div className="muted" style={{ fontSize: '0.85rem' }}>
              Question {r.pyq_no ?? i + 1}{r.answer_status && ` · ${r.answer_status} answer`}{r.cancelled && ' · cancelled by the board'}{r.topics ? ` · ${r.topics.subjects?.name_en ?? ''} / ${r.topics.name_en}` : ''}{r.withdrawn && <> · <b>Withdrawn</b></>} · <Link href={`/admin/questions/${r.id}`}>Edit</Link>
            </div>
            <p style={{ fontWeight: 600 }}>{v?.stem_en}</p>
            {v?.options.map((o) => (
              <div key={o.key} style={{ color: k?.correct_key === o.key ? 'var(--ok, #15803d)' : undefined, fontWeight: k?.correct_key === o.key ? 700 : 400 }}>
                {o.key}. {o.en}{k?.correct_key === o.key ? '  ✓' : ''}
              </div>
            ))}
            {k?.explanation_en && <p className="muted" style={{ marginBottom: 0 }}>{k.explanation_en}</p>}
          </div>
        );
      })}
    </>
  );
}
