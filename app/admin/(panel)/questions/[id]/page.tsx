import Link from 'next/link';
import { notFound } from 'next/navigation';
import SubmitButton from '@/components/SubmitButton';
import { formatDateTime } from '@/lib/format';
import { REPORT_REASONS } from '@/lib/reports';
import { createClient } from '@/lib/supabase/server';
import { closeReports, withdrawQuestion } from '../../../actions';
import { clearExplanations } from '../../../contentActions';
import QuestionForm from './QuestionForm';

type Report = { id: string; reason: string; note: string | null; status: string; created_at: string; question_version_id: string | null };

export default async function AdminQuestionPage(props: { params: Promise<{ id: string }>; searchParams: Promise<{ ok?: string; error?: string }> }) {
  const [{ id }, sp] = await Promise.all([props.params, props.searchParams]);
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const supabase = createClient();
  const { data: q } = await supabase
    .from('questions')
    .select('id, status, withdrawn, difficulty, source_year, topic_id, current_version_id, paper_id, source')
    .eq('id', id)
    .maybeSingle();
  if (!q?.current_version_id || q.source === 'ai') notFound();

  const [{ data: v }, { data: k }, { data: reports }, { data: subjects }, { data: topics }, { data: paper }, { data: shared }] = await Promise.all([
    supabase.from('question_versions').select('id, version, stem_en, options').eq('id', q.current_version_id).single(),
    supabase.from('question_keys').select('correct_key, explanation_en').eq('question_version_id', q.current_version_id).single(),
    supabase.from('question_reports').select('id, reason, note, status, created_at, question_version_id').eq('question_id', id).order('created_at', { ascending: false }).limit(50),
    supabase.from('subjects').select('id, name_en').order('track', { ascending: false }).order('sort_order'),
    supabase.from('topics').select('id, subject_id, name_en').order('sort_order'),
    q.paper_id ? supabase.from('papers').select('id, title').eq('id', q.paper_id).maybeSingle() : Promise.resolve({ data: null }),
    supabase.rpc('admin_question_explanations', { p_question: id }),
  ]);
  const ai = ((shared ?? []) as { wrong_key: string; body: string }[]).map((e) => {
    try { return { key: e.wrong_key, ...(JSON.parse(e.body) as { why: string; remember?: string }) }; } catch { return { key: e.wrong_key, why: e.body }; }
  });
  if (!v || !k) notFound();
  const all = (reports ?? []) as Report[];
  const open = all.filter((r) => r.status === 'open');

  return (
    <>
      <div className="page-head">
        <div>
          <div className="muted" style={{ fontSize: '0.85rem', marginBottom: 4 }}><Link href="/admin/questions">Questions</Link> / Edit</div>
          <h1>Edit question</h1>
          <div className="sub">
            {q.withdrawn ? 'Withdrawn' : q.status === 'published' ? 'Published' : q.status === 'draft' ? 'Draft' : 'Unpublished'} · version {v.version}
            {paper && <> · <Link href={`/admin/papers/${paper.id}`}>{paper.title}</Link></>}
          </div>
        </div>
        <form action={withdrawQuestion}>
          <input type="hidden" name="id" value={q.id} />
          <input type="hidden" name="withdrawn" value={q.withdrawn ? 'false' : 'true'} />
          <SubmitButton className="btn secondary" pendingText="Saving…">{q.withdrawn ? 'Restore question' : 'Withdraw question'}</SubmitButton>
        </form>
      </div>
      {sp.ok && <div className="notice ok">{sp.ok}</div>}
      {sp.error && <div className="notice error">{sp.error}</div>}

      {all.length > 0 && (
        <div className="card">
          <div className="card-head"><h2>Reports</h2><span className="hint">{open.length} open</span></div>
          <ul>
            {all.map((r) => (
              <li key={r.id} style={{ opacity: r.status === 'open' ? 1 : 0.6 }}>
                <b>{REPORT_REASONS[r.reason] ?? r.reason}</b>{r.note && `: ${r.note}`}
                <span className="muted"> · {formatDateTime(r.created_at)} · {r.status === 'open' ? 'open' : r.status === 'accepted' ? 'fixed' : 'dismissed'}{r.question_version_id && r.question_version_id !== v.id ? ' · about an earlier version' : ''}</span>
              </li>
            ))}
          </ul>
          {open.length > 0 && (
            <form action={closeReports}>
              <input type="hidden" name="id" value={q.id} />
              <input type="hidden" name="status" value="dismissed" />
              <SubmitButton className="btn secondary" pendingText="Saving…">The question is right: dismiss</SubmitButton>
            </form>
          )}
        </div>
      )}

      {ai.length > 0 && (
        <details className="card">
          <summary><b>AI explanations students see</b> <span className="muted">{ai.length}</span></summary>
          <ul>{ai.map((e) => <li key={e.key}><b>If they picked {e.key}:</b> {e.why} {e.remember && <i>{e.remember}</i>}</li>)}</ul>
          <form action={clearExplanations}><input type="hidden" name="id" value={q.id} /><SubmitButton className="btn secondary" pendingText="Removing…">These are wrong: remove them</SubmitButton></form>
        </details>
      )}

      <QuestionForm
        key={v.id}
        id={q.id}
        version={v.id}
        openReports={open.length}
        initial={{
          stem: v.stem_en, options: (v.options as { key: string; en: string }[]).map((o) => ({ key: o.key, en: o.en })), correct: k.correct_key,
          explanation: k.explanation_en ?? '', topic: q.topic_id, difficulty: q.difficulty, year: q.source_year ? String(q.source_year) : '',
        }}
        groups={(subjects ?? []).map((s) => ({ name: s.name_en, topics: (topics ?? []).filter((t) => t.subject_id === s.id).map((t) => ({ id: t.id, name: t.name_en })) }))}
      />
    </>
  );
}
