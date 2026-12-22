import Link from 'next/link';
import { notFound } from 'next/navigation';
import { startOfficialPaper } from '@/app/actions';
import SubmitButton from '@/components/SubmitButton';
import { formatDateTime } from '@/lib/format';
import { ANSWER_BADGE, SOURCE_LABEL, loadOfficial, paperDate, paperLabel, sourceLink } from '@/lib/official';
import { getTopics } from '@/lib/overview';
import { requireUser } from '@/lib/session';
import { createClient } from '@/lib/supabase/server';

export const metadata = { title: 'Previous year paper' };

// One original paper: start it timed or untimed, earlier scores, and the full source record.
export default async function PyqPaperPage(props: { params: Promise<{ ref: string }>; searchParams: Promise<{ error?: string }> }) {
  const [{ ref }, { error }] = await Promise.all([props.params, props.searchParams]);
  const user = await requireUser();
  const supabase = createClient();
  const [{ papers, counts, loaded }, topics] = await Promise.all([loadOfficial(supabase), getTopics()]);
  const p = papers.find((x) => x.ref === ref);
  const l = loaded.get(ref);
  if (!p || l?.status !== 'published') notFound();

  const { data: tries } = await supabase
    .from('attempts').select('id, mode, status, score, max_score, accuracy, started_at, submitted_at, deadline')
    .eq('user_id', user.id).eq('paper_id', l.paperId).order('started_at', { ascending: false }).limit(20);
  const open = tries?.find((a) => a.status === 'in_progress' && (!a.deadline || Date.parse(a.deadline) > Date.now()));
  const done = (tries ?? []).filter((a) => a.status === 'submitted');
  const minutes = Math.max(1, Math.round((l.n * p.duration_min) / p.question_count));
  const scored = l.n - counts.filter((c) => c.ref === ref).reduce((n, c) => n + c.cancelled, 0);
  const nameOf = new Map(topics.map((t) => [t.subject_id, t.subject_en]));
  const perSubject = new Map<string, number>();
  for (const c of counts) if (c.ref === ref) perSubject.set(c.subject_id, (perSubject.get(c.subject_id) ?? 0) + c.n);

  return (
    <>
      <div className="page-head">
        <div>
          <div className="crumbs"><Link href="/practice">Practice</Link> › <Link href="/practice/pyq">Previous Year Questions</Link></div>
          <h1>{paperLabel(p)}</h1>
          <div className="sub">{p.name} · {l.n < p.question_count ? `${l.n} of ${p.question_count} questions added so far` : `${l.n} questions`}, in the order of the paper</div>
        </div>
        <Link href={`/challenges/new?kind=official&test=${encodeURIComponent(ref)}`} className="btn light">Challenge a friend</Link>
      </div>
      {error && <div className="notice error" role="alert">{error}</div>}

      <section className="next-step">
        <div>
          <div className="next-eyebrow">Original paper</div>
          <h2 className="next-title" style={{ color: 'inherit' }}>{open ? 'You have this paper open' : 'Attempt the whole paper'}</h2>
          <div className="next-body">1 mark each, no negative marking. Timed: {minutes} minutes. Untimed: check each answer as you go.</div>
        </div>
        <div className="next-actions">
          {open && <Link href={`/test/${open.id}`} className="btn light">Continue</Link>}
          <form action={startOfficialPaper} style={{ display: 'contents' }}>
            <input type="hidden" name="ref" value={p.ref} />
            <SubmitButton className={`btn ${open ? 'outline-light' : 'light'}`} name="mode" value="exam" pendingText="Starting…">Timed exam</SubmitButton>
            <SubmitButton className="btn outline-light" name="mode" value="practice" pendingText="Starting…">Untimed practice</SubmitButton>
          </form>
        </div>
      </section>

      {done.length > 0 && (
        <div className="card">
          <div className="card-head"><h2>Your attempts</h2></div>
          <div className="mini-list">
            {done.map((a) => (
              <div key={a.id} className="mini-row">
                <Link href={`/result/${a.id}`}><b>{Number(a.score)} / {Number(a.max_score)}{a.accuracy !== null && `, ${a.accuracy}% accuracy`}</b><small>{a.mode === 'exam' ? 'Timed' : 'Untimed'} · {formatDateTime(a.submitted_at ?? a.started_at)}</small></Link>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="card">
        <div className="card-head"><h2>Where this paper comes from</h2></div>
        <dl className="pyq-facts">
          <div><dt>Exam</dt><dd>{p.name}, {paperDate(p)}{p.shift && `, ${p.shift}`}</dd></div>
          <div><dt>Source</dt><dd><span className={`badge ${p.source_type === 'official' ? 'ok' : 'open'}`}>{SOURCE_LABEL[p.source_type]}</span> <a href={sourceLink(p)} target="_blank" rel="noreferrer">Open the PDF{p.source_page && p.source_page > 1 ? ` at page ${p.source_page}` : ''}</a></dd></div>
          <div><dt>Answers</dt><dd>{(['official', 'unofficial', 'unverified'] as const).filter((k) => l[k] > 0).map((k) => <span key={k}><span className={`badge ${ANSWER_BADGE[k].cls}`}>{l[k]} {k}</span> </span>)}{l.unverified > 0 && 'Unverified answers are not scored. '}{l.cancelled > 0 && `${l.cancelled} ${l.cancelled === 1 ? 'question was' : 'questions were'} cancelled by the board, so ${scored} count.`}</dd></div>
          <div><dt>Marking</dt><dd>{p.marking_source ? `1 mark each, no negative marking (${p.marking_source})` : `1 mark each, no negative marking. That is the rule in 2022 and later; no rulebook for ${p.exam_year} was found to confirm it.`}</dd></div>
          <div><dt>Subjects</dt><dd>{[...perSubject].sort((a, b) => b[1] - a[1]).map(([id, n]) => `${nameOf.get(id) ?? 'Other'} ${n}`).join(', ')}</dd></div>
        </dl>
      </div>
    </>
  );
}
