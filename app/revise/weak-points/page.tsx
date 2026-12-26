import Link from 'next/link';
import { startMistakesAttempt } from '@/app/actions';
import PrintButton from '@/components/PrintButton';
import ReadAloud from '@/components/ReadAloud';
import SubmitButton from '@/components/SubmitButton';
import ImproveWithAi from '@/components/ImproveWithAi';
import { buildWeakPointsPrompt, type AiWeakTopic } from '@/lib/aiImprove';
import { asLang, Bi, biText } from '@/lib/lang';
import { getProfile, requireUser } from '@/lib/session';
import { createClient } from '@/lib/supabase/server';
import VisualLink from '@/components/VisualLink';

export const metadata = { title: 'My weak points' };

type Item = { id: string; stem_en: string; stem_hi: string | null; key: string; answer_en: string; answer_hi: string | null; explanation_en: string | null; explanation_hi: string | null; times: number };
type Topic = { id: string; name: string; name_hi: string | null; subject: string; items: Item[] };

// A sheet built from the student's own open mistakes: each question with the right answer and why, by topic.
export default async function WeakPointsPage() {
  await requireUser();
  const [{ data }, profile] = await Promise.all([createClient().rpc('weak_points'), getProfile()]);
  const topics = (data as Topic[] | null) ?? [];
  const lang = asLang(profile?.language);
  const total = topics.reduce((n, t) => n + t.items.length, 0);
  const one = lang === 'both' ? 'en' : lang;

  // One listening section per topic: the question, then the answer and why.
  const speech = topics.map((t) =>
    `${biText(t.name, t.name_hi, one)}. ` + t.items.map((q) => {
      const hi = one === 'hi' && q.stem_hi;
      return `${hi ? q.stem_hi : q.stem_en} ${hi ? 'उत्तर' : 'Answer'}: ${(hi && q.answer_hi) || q.answer_en}. ${(hi && q.explanation_hi) || q.explanation_en || ''}`;
    }).join(' '));

  // "Improve with AI": the 3 weakest topics at the top, and each topic on its own.
  const forAi = (t: Topic): AiWeakTopic => ({
    name: t.name,
    subject: t.subject,
    items: t.items.map((q) => ({
      stem: q.stem_en, stemHi: lang !== 'en' ? q.stem_hi : null,
      key: q.key, answer: q.answer_en, answerHi: lang !== 'en' ? q.answer_hi : null,
      explanation: q.explanation_en, times: q.times,
    })),
  });
  const all = { questions: total, topics: topics.length };
  const top = topics.slice(0, 3);
  const topPrompt = top.length ? buildWeakPointsPrompt(top.map(forAi), all) : '';

  return (
    <>
      <div className="page-head">
        <div>
          <div className="crumbs"><Link href="/revise">Revise</Link> › My weak points</div>
          <h1>My weak points</h1>
          <div className="sub">
            {total > 0
              ? `${total} ${total === 1 ? 'question' : 'questions'} you got wrong, in ${topics.length} ${topics.length === 1 ? 'topic' : 'topics'}, with the right answer and why. Read it the night before a test.`
              : 'Nothing here yet.'}
          </div>
        </div>
        {total > 0 && <div className="result-actions no-print"><PrintButton /></div>}
      </div>

      {total === 0 ? (
        <div className="card">
          <p style={{ margin: 0 }}>Every question you get wrong appears here with its answer, until you get it right on two different days. <Link href="/practice">Take a quiz</Link> to start.</p>
        </div>
      ) : (
        <>
          <nav className="wp-jump no-print" aria-label="Topics">
            {topics.map((t) => <a key={t.id} href={`#wp-${t.id}`}>{biText(t.name, t.name_hi, one)} <span>{t.items.length}</span></a>)}
          </nav>
          <div className="card wp-ai no-print">
            <ImproveWithAi
              prompt={topPrompt}
              label={top.length < topics.length ? `Improve my ${top.length} weakest topics with AI` : 'Improve with AI'}
              sub={`Opens ChatGPT with the ${top.reduce((n, t) => n + t.items.length, 0)} questions from ${top.map((t) => t.name).join(', ')}, with the right answers and why, so it can explain the concepts and give you new practice questions.${top.length < topics.length ? ' Each topic below has its own button too.' : ''}`}
            />
          </div>
          <div className="no-print"><ReadAloud segments={speech} labels={topics.map((t) => t.name)} containerId="wp-reader" title="Listen to my weak points" sticky={false} resumeKey="weak-points" /></div>
          <div id="wp-reader">
            {topics.map((t, i) => (
              <section key={t.id} id={`wp-${t.id}`} className="card wp-topic" data-ra={i}>
                <div className="card-head">
                  <h2>{biText(t.name, t.name_hi, one)} <span className="wp-count">{t.items.length}</span></h2>
                  <span className="hint">{t.subject} <VisualLink topic={t.name} /></span>
                </div>
                <ol className="wp-list">
                  {t.items.map((q) => (
                    <li key={q.id}>
                      <p className="wp-q"><Bi en={q.stem_en} hi={q.stem_hi} lang={lang} /></p>
                      <p className="wp-a"><b>Answer {q.key}:</b> <Bi en={q.answer_en} hi={q.answer_hi} lang={lang} /></p>
                      {q.explanation_en && <p className="wp-why"><Bi en={q.explanation_en} hi={q.explanation_hi} lang={lang} /></p>}
                      {q.times > 1 && <p className="wp-times">Wrong {q.times} times</p>}
                    </li>
                  ))}
                </ol>
                <div className="wp-actions no-print">
                  <form action={startMistakesAttempt}>
                    <input type="hidden" name="topic" value={t.id} />
                    <SubmitButton className="btn secondary" pendingText="Starting…">Fix {Math.min(20, t.items.length)} now</SubmitButton>
                  </form>
                  <Link href={`/learn/${t.id}`}>Read the note</Link>
                  <ImproveWithAi compact prompt={buildWeakPointsPrompt([forAi(t)], all)} label="Ask AI about this topic" />
                </div>
              </section>
            ))}
          </div>
        </>
      )}
    </>
  );
}
