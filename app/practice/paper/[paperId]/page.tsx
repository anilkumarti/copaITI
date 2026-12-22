import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { startBatchAttempt } from '@/app/actions';
import SubmitButton from '@/components/SubmitButton';
import { formatDate, formatDateTime } from '@/lib/format';
import { STATUS_LABEL, loadPapers } from '@/lib/papers';
import { createClient } from '@/lib/supabase/server';

export const metadata = { title: 'Question paper' };

// One paper: a card per difficulty batch, plus Mixed. Each shows its status, score and last attempt.
export default async function PaperPage(
  props: {
    params: Promise<{ paperId: string }>;
    searchParams: Promise<{ error?: string }>;
  }
) {
  const searchParams = await props.searchParams;
  const params = await props.params;
  const supabase = createClient();
  const [paper] = await loadPapers(supabase, { paperId: params.paperId });
  if (!paper) {
    // Original papers have their own page, with the source and the official order.
    const { data: real } = await supabase.from('papers').select('exam_ref').eq('id', params.paperId).not('exam_ref', 'is', null).maybeSingle();
    if (real) redirect(`/practice/pyq/${real.exam_ref}`);
    notFound();
  }

  const { data: first } = await supabase
    .from('questions')
    .select('subject_id, subjects(name_en)')
    .eq('paper_id', paper.id)
    .limit(1)
    .maybeSingle();
  const subject = first?.subjects as unknown as { name_en: string } | null;
  const st = STATUS_LABEL[paper.status];

  return (
    <>
      <div className="subject-head">
        <div>
          <div className="muted" style={{ fontSize: '0.85rem', marginBottom: 4 }}>
            <Link href="/practice">Practice</Link>
            {paper.past ? <> / <Link href="/practice/previous">Based on past papers</Link></> : first?.subject_id && <> / <Link href={`/practice/${first.subject_id}`}>{subject?.name_en ?? 'Subject'}</Link></>}
          </div>
          <h1>{paper.title}</h1>
          <div className="muted" style={{ marginTop: 4 }}>
            {paper.past && !paper.title.startsWith('Based on') ? `${paper.past} · ` : ''}{paper.total} questions
            {paper.lastAt ? ` · last attempted ${formatDate(paper.lastAt)}` : ''}
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          <span className={`badge ${st.cls}`}>{st.label}</span>
          <Link href={`/challenges/new?kind=paper&test=${paper.id}:0`} className="btn light">Challenge a friend</Link>
        </div>
      </div>

      {searchParams.error && <div className="notice error">{searchParams.error}</div>}

      <div className="batch-grid">
        {paper.batches.map((b) => {
          const bs = STATUS_LABEL[b.status];
          return (
            <section key={b.level} className={`batch-card lv-border-${b.level}`}>
              <div className="paper-top">
                <span className={`lv lv-${b.level}`}>{b.name}</span>
                <span className={`badge ${bs.cls}`}>{bs.label}</span>
              </div>
              <div className="batch-count">{b.count} {b.count === 1 ? 'question' : 'questions'}</div>
              <div className="muted" style={{ fontSize: '0.88rem' }}>{b.hint}</div>

              <dl className="batch-facts">
                <div><dt>Best score</dt><dd>{b.bestPct !== null ? `${b.bestPct}%` : '–'}</dd></div>
                <div><dt>Attempts</dt><dd>{b.attempts}</dd></div>
                <div className="wide"><dt>Last attempted</dt><dd>{b.lastAt ? formatDateTime(b.lastAt) : 'Not yet'}</dd></div>
              </dl>

              {b.resumeId ? (
                <Link href={`/test/${b.resumeId}`} className="btn block">Resume test</Link>
              ) : null}
              <form action={startBatchAttempt} className="batch-form">
                <input type="hidden" name="paper" value={paper.id} />
                <input type="hidden" name="batch" value={b.level} />
                <label className="check" style={{ fontSize: '0.85rem' }}>
                  <input type="checkbox" name="negative" /> Negative marking (the real exam has none)
                </label>
                <div className="batch-buttons">
                  <SubmitButton className="btn block" name="mode" value="practice" pendingText="Starting…">
                    {b.status === 'attempted' ? 'Practise again' : 'Start practice'}
                  </SubmitButton>
                  <SubmitButton className="btn secondary block" name="mode" value="exam" pendingText="Starting…">
                    Timed exam
                  </SubmitButton>
                </div>
              </form>
            </section>
          );
        })}
      </div>
    </>
  );
}
