import Link from 'next/link';
import { notFound } from 'next/navigation';
import { startAttempt, startTopicQuiz } from '@/app/actions';
import PaperCard from '@/components/PaperCard';
import SubmitButton from '@/components/SubmitButton';
import ChallengeTest from './ChallengeTest';
import TermTest from './TermTest';
import { FULL_FORM_BANK } from '@/lib/fullForms';
import { termsOf } from '@/lib/termTest';
import { weightOf } from '@/lib/examWeights';
import WeightBadge from '@/components/WeightBadge';
import { asLang, biText } from '@/lib/lang';
import { recentTopic, type Activity } from '@/lib/currentSubject';
import { bySubject, getTopics, progressText } from '@/lib/overview';
import { loadPapers } from '@/lib/papers';
import { getProfile, requireUser } from '@/lib/session';
import { createClient } from '@/lib/supabase/server';

// The AI test writes and checks questions, which can take longer than the default limit.
export const maxDuration = 60;

export const metadata = { title: 'Practice by subject' };

export default async function SubjectPage(props: { params: Promise<{ subjectId: string }>; searchParams: Promise<{ error?: string }> }) {
  const [{ subjectId }, { error }] = await Promise.all([props.params, props.searchParams]);
  const user = await requireUser();
  const [topics, papers, profile, { data: evidence }] = await Promise.all([getTopics(), loadPapers(createClient(), { subjectId }), getProfile(), createClient().rpc('forecast_data')]);
  const subject = bySubject(topics).find((s) => s.id === subjectId);
  if (!subject) notFound();
  const language = asLang(profile?.language);
  const withQuestions = subject.topics.filter((t) => t.available > 0);
  const total = withQuestions.reduce((a, t) => a + t.available, 0);
  // The custom test opens on the topic of this subject answered most this week (else all topics).
  const activity = new Map<string, Activity>(((evidence ?? []) as { topic_id: string; n: number; n_wk?: number }[]).map((e) => [e.topic_id, { recent: e.n - (e.n_wk ?? 0), earlier: 0 }]));
  const startTopic = recentTopic(withQuestions, [subject.id], activity)?.topic_id ?? '';
  const terms = termsOf(FULL_FORM_BANK, subject.slug).length;
  const ordered = [...papers].sort((a, b) => Number(a.status === 'attempted') - Number(b.status === 'attempted'));

  return (
    <>
      <div className="page-head">
        <div>
          <div className="crumbs"><Link href="/practice">Practice</Link> › {subject.track === 'trade' ? 'Trade' : 'General'}</div>
          <h1>{biText(subject.name_en, subject.name_hi, language)}</h1>
          <div className="sub">Expected weightage: <WeightBadge w={weightOf(subject.slug)} info /></div>
          <Link href={`/performance/${subject.slug}`} className="btn secondary" style={{ display: 'inline-flex', width: 'auto', marginTop: 12, gap: 6 }}>View performance <span aria-hidden="true">→</span></Link>
        </div>
      </div>

      {error && <div className="notice error" role="alert">{error}</div>}

      {withQuestions.length > 0 && (
        <div className="card">
          <div className="card-head"><h2>Quick quiz by topic</h2><span className="hint">10 questions at your level</span></div>
          <div className="mini-list">
            {withQuestions.map((t) => (
              <div key={t.topic_id} className="mini-row">
                <Link href={`/learn/${t.topic_id}`}><b>{biText(t.name_en, t.name_hi, language)}</b><small>{progressText(t)}</small></Link>
                <form action={startTopicQuiz}><input type="hidden" name="topic" value={t.topic_id} /><SubmitButton className="btn secondary" pendingText="…">Quiz</SubmitButton></form>
              </div>
            ))}
          </div>
        </div>
      )}

      <h2 className="block-title">Question papers</h2>
      {papers.length === 0
        ? <div className="card empty">No question papers have been published for this subject yet.</div>
        : <div className="paper-grid">{ordered.map((p) => <PaperCard key={p.id} paper={p} />)}</div>}

      {total > 0 && (
        <details className="card custom-test" style={{ marginTop: 24 }}>
          <summary><b>Custom test</b> <span className="muted">· random questions from this subject</span></summary>
          <form action={startAttempt} className="subject-form" style={{ marginTop: 14 }}>
            <input type="hidden" name="track" value={subject.track} />
            <input type="hidden" name="subject_id" value={subject.id} />

            <label className="field">
              Topic
              <select name="topic_id" defaultValue={startTopic}>
                <option value="">All topics in this subject ({total})</option>
                {withQuestions.map((t) => (
                  <option key={t.topic_id} value={t.topic_id}>{t.name_en} ({t.available})</option>
                ))}
              </select>
            </label>

            <label className="field">
              Mode
              <select name="mode" defaultValue="practice">
                <option value="practice">Practice: no timer, check answers as you go</option>
                <option value="exam">Exam: timed, 72 seconds per question</option>
              </select>
            </label>

            <label className="field">
              Number of questions
              <input type="number" name="count" min={1} max={100} defaultValue={Math.min(25, Math.max(total, 1))} />
            </label>

            <div className="actions">
              <label className="check">
                <input type="checkbox" name="unattempted" /> Only questions I have not attempted
              </label>
              <label className="check">
                <input type="checkbox" name="negative" /> Negative marking (the real exam has none)
              </label>
              <SubmitButton pendingText="Starting…">Start test</SubmitButton>
            </div>
          </form>
        </details>
      )}

      <ChallengeTest subjectId={subject.id} topics={subject.topics.map((t) => ({ id: t.topic_id, name: t.name_en }))} signedIn={!user.guest} />

      {terms >= 4 && (
        <details className="card custom-test" style={{ marginTop: 16 }}>
          <summary><b>Full forms and definitions</b> <span className="muted">· {terms} terms from this subject</span></summary>
          <TermTest subjectSlug={subject.slug} />
        </details>
      )}
    </>
  );
}
