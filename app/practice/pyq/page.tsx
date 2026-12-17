import Link from 'next/link';
import { asLang, biText } from '@/lib/lang';
import { bySubject, getTopics } from '@/lib/overview';
import { ANSWER_BADGE, SOURCE_LABEL, loadOfficial, paperLabel, sourceLink } from '@/lib/official';
import { getProfile, requireUser } from '@/lib/session';
import { createClient } from '@/lib/supabase/server';
import MixForm from './MixForm';

export const metadata = { title: 'Previous Year Questions' };

// Original questions only, each tied to the paper it was asked in. Papers not added yet still link to the official file.
export default async function PyqPage(props: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await props.searchParams;
  const user = await requireUser();
  const supabase = createClient();
  const [{ papers, counts, loaded }, topics, profile, { data: mine }] = await Promise.all([
    loadOfficial(supabase), getTopics(), getProfile(),
    supabase.from('attempts').select('paper_id, score, max_score').eq('user_id', user.id).eq('purpose', 'official').eq('status', 'submitted').not('paper_id', 'is', null),
  ]);
  const language = asLang(profile?.language);
  const live = new Map([...loaded].filter(([, l]) => l.status === 'published'));
  const ready = papers.filter((p) => live.has(p.ref));
  const years = [...new Set(papers.map((p) => p.exam_year))];
  const yearOf = new Map(papers.map((p) => [p.ref, p.exam_year]));
  const best = new Map<string, number>();
  for (const a of mine ?? []) if (Number(a.max_score) > 0) best.set(a.paper_id, Math.max(best.get(a.paper_id) ?? 0, Math.round((100 * Number(a.score)) / Number(a.max_score))));
  const usable = counts.filter((c) => live.has(c.ref) && c.n > c.cancelled);
  const has = new Set(usable.map((c) => c.topic_id));
  const subjects = bySubject(topics.filter((t) => has.has(t.topic_id))).map((s) => ({
    id: s.id, name: biText(s.name_en, s.name_hi, language), topics: s.topics.map((t) => ({ id: t.topic_id, name: biText(t.name_en, t.name_hi, language) })),
  }));

  return (
    <>
      <div className="page-head">
        <div>
          <div className="crumbs"><Link href="/practice">Practice</Link> › Previous Year Questions</div>
          <h1>Previous Year Questions</h1>
          <div className="sub">Questions asked in real MP ITI Training Officer (COPA) exams, each with its paper and source.</div>
        </div>
      </div>
      {error && <div className="notice error" role="alert">{error}</div>}

      {ready.length === 0 ? (
        <div className="notice info">No original questions have been added to the app yet. You can read the official papers below, or practise <Link href="/practice/previous">new questions based on them</Link>.</div>
      ) : (
        <section aria-labelledby="pyq-mix">
          <h2 className="block-title" id="pyq-mix">Practise by year, subject or topic</h2>
          <MixForm
            counts={usable.map((c) => ({ ref: c.ref, year: yearOf.get(c.ref) ?? 0, subject: c.subject_id, topic: c.topic_id, n: c.n - c.cancelled }))}
            papers={ready.map((p) => ({ ref: p.ref, year: p.exam_year, label: paperLabel(p) }))}
            subjects={subjects}
          />
        </section>
      )}

      {years.map((y) => (
        <section key={y} aria-labelledby={`y${y}`}>
          <h2 className="block-title" id={`y${y}`}>{y} papers</h2>
          <div className="paper-grid">
            {papers.filter((p) => p.exam_year === y).map((p) => {
              const l = live.get(p.ref);
              const top = l && best.get(l.paperId);
              const tags = (
                <div className="lv-row">
                  <span className="badge neutral">{l ? (l.n < p.question_count ? `${l.n} of ${p.question_count} questions` : `${l.n} questions`) : `${p.question_count} questions`}</span>
                  <span className={`badge ${p.source_type === 'official' ? 'ok' : 'open'}`}>{SOURCE_LABEL[p.source_type]}</span>
                  {p.key_status !== 'official' && <span className={`badge ${ANSWER_BADGE[p.key_status].cls}`}>{ANSWER_BADGE[p.key_status].label}s</span>}
                </div>
              );
              return l ? (
                <Link key={p.ref} href={`/practice/pyq/${p.ref}`} className={`paper-card${top !== undefined ? ' done' : ''}`}>
                  <div className="paper-top"><span className="paper-title">{paperLabel(p)}</span>{top !== undefined && <span className="badge ok">Best {top}%</span>}</div>
                  {tags}
                </Link>
              ) : (
                <a key={p.ref} href={sourceLink(p)} target="_blank" rel="noreferrer" className="paper-card">
                  <div className="paper-top"><span className="paper-title">{paperLabel(p)}</span><span className="badge neutral">PDF</span></div>
                  {tags}
                  <span className="muted" style={{ fontSize: '0.88rem' }}>Not in the app yet. Opens the official PDF, which prints the answers.</span>
                </a>
              );
            })}
          </div>
        </section>
      ))}
    </>
  );
}
