import Link from 'next/link';
import { startPastQuestions } from '@/app/actions';
import PaperCard from '@/components/PaperCard';
import SubmitButton from '@/components/SubmitButton';
import { asLang, biText } from '@/lib/lang';
import { bySubject, getTopics } from '@/lib/overview';
import { loadPapers } from '@/lib/papers';
import { getProfile, requireUser } from '@/lib/session';
import { createClient } from '@/lib/supabase/server';

export const metadata = { title: 'Based on past papers' };

// Questions written on the facts asked in past papers: by paper (year and shift) or by topic.
export default async function PreviousYearsPage(props: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await props.searchParams;
  await requireUser();
  const supabase = createClient();
  const [{ data }, topics, papers, profile] = await Promise.all([supabase.rpc('past_question_counts'), getTopics(), loadPapers(supabase), getProfile()]);
  const counts = (data ?? []) as { paper_id: string; topic_id: string; n: number }[];
  const perTopic = new Map<string, number>();
  for (const c of counts) perTopic.set(c.topic_id, (perTopic.get(c.topic_id) ?? 0) + c.n);
  const language = asLang(profile?.language);
  const past = papers.filter((p) => p.past);
  const groups = bySubject(topics.filter((t) => perTopic.has(t.topic_id)));

  return (
    <>
      <div className="page-head">
        <div>
          <div className="crumbs"><Link href="/practice">Practice</Link> › Based on past papers</div>
          <h1>Based on past papers</h1>
          <div className="sub">New questions on the same facts the real COPA papers asked. They are not the original questions: those are under <Link href="/practice/pyq">Previous Year Questions</Link>.</div>
        </div>
      </div>
      {error && <div className="notice error" role="alert">{error}</div>}
      {past.length === 0 && <div className="card empty">No previous-year questions have been published yet.</div>}
      {past.length > 0 && <section><h2 className="block-title">By paper</h2><div className="paper-grid">{past.map((p) => <PaperCard key={p.id} paper={p} />)}</div></section>}
      {groups.length > 0 && (
        <section>
          <h2 className="block-title">By topic</h2>
          {groups.map((g) => (
            <div key={g.id} className="card">
              <div className="card-head">
                <h3>{biText(g.name_en, g.name_hi, language)}</h3>
                <form action={startPastQuestions}><input type="hidden" name="subject" value={g.id} /><SubmitButton className="btn secondary" pendingText="…">Mix of up to 20</SubmitButton></form>
              </div>
              <div className="mini-list">
                {g.topics.map((t) => (
                  <div key={t.topic_id} className="mini-row">
                    <Link href={`/learn/${t.topic_id}`}><b>{biText(t.name_en, t.name_hi, language)}</b><small>{perTopic.get(t.topic_id)} {perTopic.get(t.topic_id) === 1 ? 'question' : 'questions'}</small></Link>
                    <form action={startPastQuestions}><input type="hidden" name="topic" value={t.topic_id} /><SubmitButton className="btn secondary" pendingText="…">Start</SubmitButton></form>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </section>
      )}
    </>
  );
}
