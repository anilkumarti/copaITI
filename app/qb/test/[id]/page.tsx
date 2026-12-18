import Link from 'next/link';
import { notFound } from 'next/navigation';
import { itemKey, loadQuestions, paperLabel } from '@/lib/qb';
import { getProfile, requireUser } from '@/lib/session';
import { createClient } from '@/lib/supabase/server';
import { BookmarkButton, Player, type PlayerQ } from '../../QbClient';

export const metadata = { title: 'PYQ test' };

export default async function QbTestPage(props: { params: Promise<{ id: string }> }) {
  const { id } = await props.params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  await requireUser();
  const supabase = createClient();
  const [{ data: att }, profile, { data: bms }] = await Promise.all([
    supabase.from('qb_attempts').select('id, title, mode, negative, items, status, correct, wrong, skipped, score, seconds, submitted_at').eq('id', id).maybeSingle(),
    getProfile(),
    supabase.from('qb_bookmarks').select('source_id, qno'),
  ]);
  if (!att) notFound();
  const marks = new Set((bms ?? []).map((b) => itemKey(b.source_id, b.qno)));
  const { list, failed } = await loadQuestions(att.items as string[]);
  const lang = profile?.language ?? 'en';
  const tag = (x: (typeof list)[number]) => `MPESB ${paperLabel({ exam_date: x.examDate, shift: x.shift, title: x.paperTitle })} · Q${x.qno}`;

  if (att.status === 'started') {
    if (!list.length) return <div className="notice error">These questions could not be loaded right now{failed.length ? ` (${failed.join(', ')})` : ''}. Try again in a minute.</div>;
    const practice = att.mode === 'practice';
    const questions: PlayerQ[] = list.map((x) => ({
      key: x.key, tag: tag(x), stem_en: x.q.stem_en, stem_hi: x.q.stem_hi, options: x.q.options.map((o) => ({ key: o.key, en: o.en, hi: o.hi })),
      bookmarked: marks.has(x.key),
      // The answer key reaches the browser only in practice mode, where it is shown after each question anyway.
      ...(practice ? { correct: x.q.correct, explanation_en: x.q.explanation_en, explanation_hi: x.q.explanation_hi } : {}),
    }));
    return <Player attemptId={att.id} title={att.title} mode={att.mode} negative={Number(att.negative)} questions={questions} lang={lang} />;
  }

  const { data: answers } = await supabase.from('qb_answers').select('source_id, qno, choice, is_correct, marked').eq('attempt_id', id);
  const mine = new Map((answers ?? []).map((a) => [itemKey(a.source_id, a.qno), a]));
  const total = (att.correct ?? 0) + (att.wrong ?? 0) + (att.skipped ?? 0);
  const pct = total ? Math.round(((att.correct ?? 0) / total) * 100) : 0;
  const tried = (att.correct ?? 0) + (att.wrong ?? 0);
  return (
    <>
      <div className="page-head">
        <div><h1>Result</h1><div className="sub">{att.title}</div></div>
        <div className="qb-actions"><Link className="btn" href="/qb">Back to PYQ Bank</Link><Link className="btn ghost" href="/qb/performance">PYQ performance</Link></div>
      </div>
      <div className="card qb-summary">
        <div><b>{Number(att.score)}</b><span>score of {total}</span></div>
        <div><b>{att.correct}</b><span>correct</span></div>
        <div><b>{att.wrong}</b><span>wrong{Number(att.negative) ? ` (−${att.negative} each)` : ''}</span></div>
        <div><b>{att.skipped}</b><span>not answered</span></div>
        <div><b>{tried ? Math.round(((att.correct ?? 0) / tried) * 100) : 0}%</b><span>accuracy</span></div>
      </div>
      <p className="muted">{pct}% of all questions right{att.seconds ? ` in ${Math.round(att.seconds / 60)} min` : ''}. {Number(att.negative) ? 'Negative marking was your practice choice; the MPESB exam has none.' : 'No negative marking, as in the MPESB exam.'} These results count only in PYQ performance.</p>
      <h2 className="qb-h2">Review</h2>
      <div className="qb-list">
        {list.map((x, n) => {
          const a = mine.get(x.key);
          const state = !a?.choice ? 'skip' : a.is_correct ? 'right' : 'wrong';
          return (
            <div key={x.key} className={`card qb-review ${state}`}>
              <span className="qb-pyq-tag">Previous year question · {tag(x)}</span>
              <p className="qb-stem"><b>Q{n + 1}.</b> {lang === 'hi' && x.q.stem_hi ? x.q.stem_hi : x.q.stem_en}</p>
              {lang === 'both' && x.q.stem_hi && <p lang="hi">{x.q.stem_hi}</p>}
              <ol className="qb-opts">
                {x.q.options.map((o) => (
                  <li key={o.key} className={o.key === x.q.correct ? 'right' : o.key === a?.choice ? 'wrong' : ''}>
                    <b>{o.key}</b> {lang === 'hi' && o.hi ? o.hi : o.en}{o.key === x.q.correct ? ' ✓ correct' : o.key === a?.choice ? ' ✗ your answer' : ''}
                  </li>
                ))}
              </ol>
              {!a?.choice && <p className="muted">Not answered.</p>}
              {(x.q.explanation_en || x.q.explanation_hi) && <p className="muted">{lang === 'hi' && x.q.explanation_hi ? x.q.explanation_hi : x.q.explanation_en}</p>}
              <div className="qb-actions">{a?.marked && <span className="badge open">marked for review</span>}<BookmarkButton itemKey={x.key} on={marks.has(x.key)} /></div>
            </div>
          );
        })}
      </div>
    </>
  );
}
