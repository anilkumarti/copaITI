import Link from 'next/link';
import ChallengeFriendButton from '@/components/ChallengeFriendButton';
import { notFound, redirect } from 'next/navigation';
import { retryWrong, startMistakesAttempt, startReview } from '@/app/actions';
import Celebrate from '@/components/Celebrate';
import Icon from '@/components/Icon';
import SeeIt from '@/components/SeeIt';
import LangSwitch from '@/components/LangSwitch';
import MockNote from '@/components/MockNote';
import RehearsalCompare from '@/components/RehearsalCompare';
import { compare } from '@/lib/rehearsal';
import { getRehearsals } from '@/lib/rehearsalData';
import ReadAloud from '@/components/ReadAloud';
import StarButton from '@/components/StarButton';
import SubmitButton from '@/components/SubmitButton';
import { attemptTitle } from '@/lib/attempts';
import { pushSoon } from '@/lib/pushSend';
import { approvedHindi, asLang, Bi } from '@/lib/lang';
import { mockHeadline, summariseMocks, type Mock } from '@/lib/mocks';
import { ANSWER_BADGE, languageNote, paperLabel, sourceLink, type OfficialInfo } from '@/lib/official';
import { getProfile, requireUser } from '@/lib/session';
import { createClient } from '@/lib/supabase/server';
import ExplainMistake from './ExplainMistake';
import ReportAi from './ReportAi';
import ReportQuestion from './ReportQuestion';
import ShareCard from './ShareCard';
import AiReviewPrompt from '@/components/AiReviewPrompt';
import ImproveWithAi from '@/components/ImproveWithAi';
import { buildImprovePrompt } from '@/lib/aiImprove';
import { levelName } from '@/lib/papers';
import { buildReviewPrompts, buildShortPrompt, buildWeakTopicsPrompt, type PromptInput } from '@/lib/reviewPrompt';
import VisualLink from '@/components/VisualLink';
import { visualFor } from '@/lib/visulator/topics';

export const metadata = { title: 'Test result' };

type Row = {
  question_no: number;
  question_version_id: string;
  stem_en: string;
  stem_hi: string | null;
  options: { key: string; en: string; hi?: string | null }[];
  selected_key: string | null;
  correct_key: string;
  explanation_en: string | null;
  explanation_hi: string | null;
  is_correct: boolean;
  topic_name_en: string;
};
type Place = {
  position: number;
  topic_id: string;
  subjects: { name_en: string; track: string } | null;
  question_versions: { question_id: string; hi_status: string } | null;
};
type Answer = { question_version_id: string; time_spent_ms: number; confidence: 'sure' | 'unsure' | 'guessed' | null };
type Named = { name_en: string } | null;

const CONFIDENCE = { sure: 'You were sure', unsure: 'You were unsure', guessed: 'You guessed' };

// Results are read-only. Keys and explanations come from get_result, which only works after submission.
export default async function ResultPage(props: { params: Promise<{ attemptId: string }> }) {
  const { attemptId } = await props.params;
  const user = await requireUser();
  const supabase = createClient();

  const { data: attempt } = await supabase
    .from('attempts')
    .select('id, mode, track, status, score, max_score, correct, incorrect, unattempted, accuracy, time_taken_sec, negative_marks, daily_day, submitted_at, purpose, batch, challenge_id, papers(title, exam_ref), topics(name_en), subjects(name_en)')
    .eq('id', attemptId)
    .maybeSingle();
  if (!attempt) notFound();
  if (attempt.challenge_id) pushSoon(); // a finished challenge may have queued "result is ready"
  if (attempt.status !== 'submitted') redirect(`/test/${attempt.id}`);
  const isMock = attempt.track === 'full';

  const [result, aiPos, places, answers, stars, daily, mockData, profile, official] = await Promise.all([
    supabase.rpc('get_result', { p_attempt: attempt.id }),
    supabase.rpc('ai_attempt_positions', { p_attempt: attempt.id }),
    supabase.from('attempt_questions').select('position, topic_id, subject_id, subjects(name_en, track), question_versions(question_id, hi_status)').eq('attempt_id', attempt.id),
    supabase.from('attempt_answers').select('question_version_id, time_spent_ms, confidence').eq('attempt_id', attempt.id),
    user.guest ? null : supabase.from('question_bookmarks').select('question_id'),
    attempt.daily_day ? supabase.rpc('daily_status') : null,
    isMock ? supabase.rpc('my_mocks', { p_limit: 12 }) : null,
    getProfile(),
    supabase.rpc('attempt_official_info', { p_attempt: attempt.id }),
  ]);
  if (result.error) throw new Error(result.error.message);

  const items = (result.data ?? []) as Row[];

  // For the AI review prompt: each question's difficulty, earlier wrong answers to the same questions, and
  // all-time accuracy in these topics. All read with the student's own access; nothing is stored.
  const placeRows = (places.data ?? []) as unknown as Place[];
  const qids = [...new Set(placeRows.map((p) => p.question_versions?.question_id).filter(Boolean))] as string[];
  const vids = items.map((r) => r.question_version_id);
  const tids = [...new Set(placeRows.map((p) => p.topic_id))];
  const [levels, pastWrong, topicStats] = user.guest
    ? [null, null, null]
    : await Promise.all([
        qids.length ? supabase.from('questions').select('id, difficulty').in('id', qids) : null,
        vids.length ? supabase.from('attempt_answers').select('question_version_id').eq('user_id', user.id).eq('is_correct', false).neq('attempt_id', attempt.id).in('question_version_id', vids) : null,
        tids.length ? supabase.from('topic_stats').select('topic_id, attempted, correct').eq('user_id', user.id).in('topic_id', tids) : null,
      ]);
  const aiSet = new Set((aiPos.data ?? []) as number[]);
  const placeOf = new Map(((places.data ?? []) as unknown as Place[]).map((p) => [p.position, p]));
  const realOf = new Map(((official.data ?? []) as OfficialInfo[]).map((o) => [o.question_no, o]));
  const notScored = (no: number) => { const o = realOf.get(no); return !!o && (o.cancelled || o.answer_status === 'unverified'); };
  const answerOf = new Map(((answers.data ?? []) as Answer[]).map((a) => [a.question_version_id, a]));
  const starred = new Set(((stars?.data ?? []) as { question_id: string }[]).map((r) => r.question_id));
  const streak = (daily?.data as { streak?: number } | null)?.streak ?? 0;
  const mocks = mockData ? summariseMocks((mockData.data ?? []) as Mock[]) : null;
  const rehearsal = attempt.purpose === 'rehearsal' && attempt.status === 'submitted' ? compare(await getRehearsals(12), attempt.id) : null;
  const language = asLang(profile?.language);
  const hindiOf = new Map(items.map((r) => [r.question_no, approvedHindi({ ...r, hi_status: placeOf.get(r.question_no)?.question_versions?.hi_status })]));
  const hasHindi = [...hindiOf.values()].some(Boolean);

  // What "Listen" reads for each question: the question, the right answer and the explanation.
  const speech = items.map((r) => {
    const hi = language === 'hi' ? hindiOf.get(r.question_no) : null;
    const right = r.options.find((o) => o.key === r.correct_key);
    return hi
      ? `प्रश्न ${r.question_no}. ${hi.stem} सही उत्तर: ${hi.options[r.correct_key] ?? right?.en ?? ''}. ${r.explanation_hi ?? ''}`
      : `Question ${r.question_no}. ${r.stem_en}. The correct answer is option ${r.correct_key}: ${right?.en ?? ''}.${r.explanation_en ? ` ${r.explanation_en}` : ''}`;
  });
  const speechLabels = items.map((r) => `Question ${r.question_no}`);

  const isReal = attempt.purpose === 'official';
  const examRef = (attempt.papers as unknown as { exam_ref: string | null } | null)?.exam_ref ?? null;
  const unscored = items.filter((r) => notScored(r.question_no)).length;

  // A full mock and an original paper are reported by section and subject, like a marks sheet.
  type Line = { name: string; track: string; total: number; correct: number; wrong: number; ms: number; timed: number };
  const lines = new Map<string, Line>();
  if (isMock || isReal) {
    for (const r of items) {
      if (notScored(r.question_no)) continue;
      const s = placeOf.get(r.question_no)?.subjects;
      if (!s) continue;
      const l = lines.get(s.name_en) ?? { name: s.name_en, track: s.track, total: 0, correct: 0, wrong: 0, ms: 0, timed: 0 };
      l.total += 1;
      if (r.is_correct) l.correct += 1;
      else if (r.selected_key) l.wrong += 1;
      const ms = answerOf.get(r.question_version_id)?.time_spent_ms ?? 0;
      if (ms > 0) { l.ms += ms; l.timed += 1; }
      lines.set(l.name, l);
    }
  }
  const sections = ([['trade', 'Trade (COPA)'], ['non_trade', 'General']] as const).map(([track, name]) => {
    const subjects = [...lines.values()].filter((l) => l.track === track).sort((a, b) => a.correct / a.total - b.correct / b.total || b.total - a.total);
    const sum = (k: 'total' | 'correct' | 'wrong' | 'ms' | 'timed') => subjects.reduce((n, l) => n + l[k], 0);
    return { name, subjects, sum: { name, track, total: sum('total'), correct: sum('correct'), wrong: sum('wrong'), ms: sum('ms'), timed: sum('timed') } };
  });
  const lineCells = (l: Line) => (
    <>
      <td data-label="Marks">{l.correct} / {l.total}</td>
      <td data-label="Wrong">{l.wrong}</td>
      <td data-label="Blank">{l.total - l.correct - l.wrong}</td>
      <td data-label="Time each">{l.timed ? `${Math.round(l.ms / l.timed / 1000)} s` : '–'}</td>
    </>
  );

  // Guess check: how often the student's own feeling was right.
  const feel = (['sure', 'unsure', 'guessed'] as const)
    .map((c) => {
      const rows = items.filter((r) => r.selected_key && answerOf.get(r.question_version_id)?.confidence === c);
      return { c, n: rows.length, right: rows.filter((r) => r.is_correct).length };
    })
    .filter((f) => f.n > 0);
  const lucky = feel.find((f) => f.c === 'guessed')?.right ?? 0;
  const sure = feel.find((f) => f.c === 'sure');

  const named = (v: unknown) => (v as Named)?.name_en ?? null;
  // "Challenge a friend" sends these same questions; the pop-up also links to the old form for an invite link or
  // new questions (a full mock gets a new mock, anything else a new set from the subject most of these came from).
  const subjectCount = new Map<string, number>();
  for (const q of (places.data ?? []) as { subject_id: string | null }[]) if (q.subject_id) subjectCount.set(q.subject_id, (subjectCount.get(q.subject_id) ?? 0) + 1);
  const mainSubject = [...subjectCount.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
  const challengeHref = isMock ? '/challenges/new' : mainSubject ? `/challenges/new?kind=subject&test=${mainSubject}:25` : null;
  const title = attemptTitle({ ...attempt, paper: (attempt.papers as unknown as { title: string } | null)?.title, topic: named(attempt.topics), subject: named(attempt.subjects) });
  // 100.00 reads as 100%, 66.67 as 66.7%.
  const accuracy = attempt.accuracy !== null ? `${Number(attempt.accuracy).toLocaleString('en-IN', { maximumFractionDigits: 1 })}%` : '–';
  const answered = Number(attempt.correct ?? 0) + Number(attempt.incorrect ?? 0);
  const totalQs = answered + Number(attempt.unattempted ?? 0);
  const minutes = attempt.time_taken_sec ? `${Math.max(1, Math.round(attempt.time_taken_sec / 60))} min` : '–';

  // Topics with a missed question, most missed first.
  const missed = new Map<string, { id: string; name: string; n: number; wrong: number }>();
  for (const r of items) {
    const id = placeOf.get(r.question_no)?.topic_id;
    if (r.is_correct || !id || notScored(r.question_no)) continue;
    const cur = missed.get(id) ?? { id, name: r.topic_name_en, n: 0, wrong: 0 };
    cur.n += 1;
    if (r.selected_key) cur.wrong += 1;
    missed.set(id, cur);
  }
  const revise = [...missed.values()].sort((a, b) => b.n - a.n).slice(0, 6);
  const weakestHere = [...missed.values()].filter((t) => t.wrong > 0).sort((a, b) => b.wrong - a.wrong)[0];

  const reviseEl = revise.length > 0 && (
    <div className="card">
      <div className="card-head"><h2>Revise these topics</h2><span className="hint">Notes, cards and a quiz in one place</span></div>
      <div className="revise-list">
        {revise.map((t) => (
          <Link key={t.id} href={`/learn/${t.id}`} className="revise-item">
            <b>{t.name}</b><small>{t.n} missed · Open topic →</small>
          </Link>
        ))}
      </div>
      {revise.some((t) => visualFor(t.name)) && (
        <div className="vz-links"><span className="muted">See these topics in pictures:</span>{revise.filter((t) => visualFor(t.name)).map((t) => <VisualLink key={t.id} topic={t.name} label={visualFor(t.name)!.title} />)}</div>
      )}
    </div>
  );
  const shareEl = Number(attempt.max_score ?? 0) > 0 && (
    <ShareCard score={Number(attempt.correct ?? 0)} total={Number((attempt.correct ?? 0) + (attempt.incorrect ?? 0) + (attempt.unattempted ?? 0))} streak={streak} daily={!!attempt.daily_day} />
  );
  // Judged on the whole test, not just the answered questions: 1 right out of 10 is not a good score.
  const goodScore = (totalQs > 0 && Number(attempt.correct ?? 0) / totalQs >= 0.7) || !!attempt.daily_day;

  const levelOf = new Map(((levels?.data ?? []) as { id: string; difficulty: number }[]).map((x) => [x.id, x.difficulty]));
  const wrongBefore = new Map<string, number>();
  for (const w of (pastWrong?.data ?? []) as { question_version_id: string }[]) wrongBefore.set(w.question_version_id, (wrongBefore.get(w.question_version_id) ?? 0) + 1);
  const topicName = new Map(items.map((r) => [placeOf.get(r.question_no)?.topic_id, r.topic_name_en]));
  const promptInput: PromptInput = {
    title,
    date: attempt.submitted_at ? new Date(attempt.submitted_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' }) : null,
    total: items.length,
    correct: Number(attempt.correct ?? 0),
    incorrect: Number(attempt.incorrect ?? 0),
    unattempted: Number(attempt.unattempted ?? 0),
    score: Number(attempt.score ?? 0),
    maxScore: Number(attempt.max_score ?? 0),
    accuracy: attempt.accuracy !== null ? Number(attempt.accuracy) : null,
    timeSec: attempt.time_taken_sec ?? null,
    tracksConfidence: (answers.data ?? []).some((a) => (a as Answer).confidence),
    language: language === 'hi' ? 'hi' : 'en',
    history: ((topicStats?.data ?? []) as { topic_id: string; attempted: number; correct: number }[])
      .filter((t) => topicName.has(t.topic_id))
      .map((t) => ({ topic: topicName.get(t.topic_id)!, attempted: t.attempted, correct: t.correct })),
    questions: items.map((r) => {
      const place = placeOf.get(r.question_no);
      const real = realOf.get(r.question_no);
      const level = place?.question_versions?.question_id ? levelOf.get(place.question_versions.question_id) : undefined;
      return {
        no: r.question_no,
        id: place?.question_versions?.question_id ?? null,
        stem: r.stem_en,
        options: r.options.map((o) => ({ key: o.key, text: o.en })),
        selected: r.selected_key,
        correct: r.correct_key,
        isCorrect: r.is_correct,
        explanation: r.explanation_en,
        subject: place?.subjects?.name_en ?? null,
        topic: r.topic_name_en,
        difficulty: level ? levelName(level) : null,
        confidence: r.selected_key ? answerOf.get(r.question_version_id)?.confidence ?? null : null,
        source: real && !real.cancelled && real.answer_status !== 'unverified' ? `MPESB ${real.exam_year} · ${paperLabel(real)} · Q${real.pyq_no}` : null,
        aiWritten: aiSet.has(r.question_no),
        unscored: notScored(r.question_no),
        pastWrong: wrongBefore.get(r.question_version_id) ?? 0,
      };
    }),
  };
  const promptParts = buildReviewPrompts(promptInput);
  const weakPrompt = buildWeakTopicsPrompt(promptInput);
  const shortPrompt = buildShortPrompt(promptInput);
  const promptEl = <AiReviewPrompt parts={promptParts} weak={weakPrompt} short={shortPrompt} attemptId={user.guest ? undefined : attempt.id} />;
  // Counts for the answer review header and its filter.
  const reviewCount = { right: 0, wrong: 0, none: 0 };
  for (const r of items) reviewCount[r.selected_key === null || notScored(r.question_no) ? 'none' : r.is_correct ? 'right' : 'wrong']++;
  const filterKinds = [reviewCount.right, reviewCount.wrong, reviewCount.none].filter((n) => n > 0).length;
  // "Improve with AI": this attempt only, with what was really recorded (questions the board cancelled are left out).
  const scored = items.filter((r) => !notScored(r.question_no));
  const needsHelp = scored.some((r) => !r.is_correct || (r.selected_key && answerOf.get(r.question_version_id)?.confidence && answerOf.get(r.question_version_id)?.confidence !== 'sure'));
  const improvePrompt = needsHelp ? buildImprovePrompt({
    title,
    subject: named(attempt.subjects),
    marks: `${attempt.score} out of ${attempt.max_score}`,
    accuracy: attempt.accuracy !== null ? `${attempt.accuracy}%` : null,
    negativeMarking: !!attempt.negative_marks,
    timeTaken: attempt.time_taken_sec ? minutes : null,
    fixedOldMistakes: 0,
    questions: scored.map((r) => {
      const hi = language !== 'en' ? hindiOf.get(r.question_no) : null;
      const a = answerOf.get(r.question_version_id);
      return {
        topic: r.topic_name_en,
        stem: r.stem_en,
        stemHi: hi?.stem ?? null,
        options: r.options.map((o) => ({ key: o.key, text: o.en, textHi: hi?.options[o.key] ?? null })),
        picked: r.selected_key,
        correct: r.correct_key,
        explanation: r.explanation_en,
        wrongBefore: (wrongBefore.get(r.question_version_id) ?? 0) > 0,
        confidence: r.selected_key ? a?.confidence ?? null : null,
        seconds: a?.time_spent_ms ? Math.round(a.time_spent_ms / 1000) : null,
      };
    }),
  }) : null;
  const fresh = attempt.submitted_at ? Date.now() - Date.parse(attempt.submitted_at) < 10 * 60 * 1000 : false;

  return (
    <>
      {fresh && (attempt.daily_day
        ? <Celebrate id={`daily-${attempt.id}`} message="Daily challenge done!" />
        : Number(attempt.accuracy ?? 0) >= 80 && (attempt.correct ?? 0) + (attempt.incorrect ?? 0) >= 10 ? <Celebrate id={`result-${attempt.id}`} message="Great score!" /> : null)}
      <div className="page-head">
        <div>
          <div className="crumbs"><Link href="/progress">Progress</Link> › Result</div>
          <h1>{title}</h1>
          <div className="sub"><span className={`badge ${attempt.mode === 'exam' ? 'exam' : 'practice'}`}>{attempt.mode === 'exam' ? 'Timed exam' : 'Practice'}</span></div>
        </div>
        {attempt.challenge_id
          ? <Link href={`/challenges/${attempt.challenge_id}`} className="btn">See the head-to-head</Link>
          : (
            <div className="result-actions">
              {attempt.daily_day && attempt.status === 'submitted' && <Link href="/learn/vinotes/challenge" className="btn">Next: VI Challenge</Link>}
              {!user.guest && <ChallengeFriendButton attemptId={attempt.id} score={`${attempt.score}/${attempt.max_score}`} otherHref={challengeHref} />}
              <Link href={isReal ? (examRef ? `/practice/pyq/${examRef}` : '/practice/pyq') : '/practice'} className="btn secondary">{examRef ? 'Practise this paper again' : 'Practise again'}</Link>
            </div>
          )}
      </div>

      <div className="grid res-stats">
        <div className="card stat"><div className="label">Score</div><div className="value">{attempt.score} <span className="muted" style={{ fontSize: '1rem' }}>/ {attempt.max_score}</span></div></div>
        <div className="card stat success"><div className="label">Correct</div><div className="value">{attempt.correct}</div></div>
        <div className="card stat danger"><div className="label">Incorrect</div><div className="value">{attempt.incorrect}</div></div>
        <div className="card stat warn"><div className="label">Not answered</div><div className="value">{attempt.unattempted}</div></div>
        <div className="card stat"><div className="label">Accuracy</div><div className="value">{accuracy}</div><div className="stat-sub">{attempt.unattempted > 0 ? `of the ${answered} you answered` : 'of the questions you answered'}</div></div>
        <div className="card stat"><div className="label">Time taken</div><div className="value">{minutes}</div></div>
      </div>

      {unscored > 0 && <div className="notice info">{unscored} {unscored === 1 ? 'question is' : 'questions are'} not in the score, because the board cancelled {unscored === 1 ? 'it' : 'them'} or the answer could not be verified. {unscored === 1 ? 'It is' : 'They are'} marked in the review.</div>}

      {(isMock || isReal) && sections.some((s) => s.subjects.length > 0) && (
        <div className="card">
          <div className="card-head"><h2>Marks by section</h2><span className="hint">Weakest subject first. You have about 72 s a question.</span></div>
          <table>
            <thead><tr><th>Subject</th><th>Marks</th><th>Wrong</th><th>Blank</th><th>Time each</th></tr></thead>
            {sections.filter((s) => s.subjects.length > 0).map((s) => (
              <tbody key={s.name}>
                <tr style={{ fontWeight: 700 }}><td data-label="Section">{s.name}</td>{lineCells(s.sum)}</tr>
                {s.subjects.map((l) => <tr key={l.name}><td data-label="Subject">{l.name}</td>{lineCells(l)}</tr>)}
              </tbody>
            ))}
          </table>
          {attempt.unattempted > 0 && <p className="muted">You left {attempt.unattempted} blank. The real exam has no negative marking, so answer every question, even if you must guess.</p>}
          {mocks && <p style={{ marginBottom: 8 }}><b>{mockHeadline(mocks)}</b>{mocks.average !== null ? ' out of 100.' : mocks.scores.length === 1 ? ' out of 100. One test can be luck, so take a second one to see a real average.' : '. This one does not count yet, because fewer than 50 questions were answered.'} <Link href="/progress">See your progress</Link></p>}
          {isMock && <MockNote />}
        </div>
      )}

      {rehearsal && <RehearsalCompare c={rehearsal} />}

      <div className="next-step" role="region" aria-label="What to do next">
        <div>
          <div className="next-eyebrow">What to do next</div>
          <div className="next-title">
            {attempt.incorrect > 0
              ? weakestHere ? `Fix your ${weakestHere.wrong} ${weakestHere.wrong === 1 ? 'mistake' : 'mistakes'} in ${weakestHere.name}` : `Retry the ${attempt.incorrect} you got wrong`
              : attempt.unattempted > 0
                ? answered * 2 < totalQs ? `You answered only ${answered} of ${totalQs}. Answer every question next time: wrong answers cost nothing.` : 'Good accuracy. Answer the questions you skipped next time.'
                : 'All correct. Try a harder one.'}
          </div>
          {attempt.incorrect > 0 && <div className="next-body">Wrong answers also come back by themselves in your revision, starting tomorrow.</div>}
        </div>
        <div className="next-actions">
          {attempt.incorrect > 0 && (
            <form action={isReal ? retryWrong : startMistakesAttempt}>
              <input type="hidden" name="attempt" value={attempt.id} />
              <SubmitButton className="btn light" pendingText="Starting…">Retry my mistakes</SubmitButton>
            </form>
          )}
          {attempt.purpose === 'review'
            ? <form action={startReview}><SubmitButton className={`btn ${attempt.incorrect > 0 ? 'outline-light' : 'light'}`} pendingText="Starting…">Revise 10 more</SubmitButton></form>
            : <Link href="/revise" className="btn outline-light">Revise</Link>}
          <Link href="/dashboard" className="btn outline-light">Home</Link>
        </div>
      </div>

      {improvePrompt && (
        <div className="card ai-improve-card">
          <ImproveWithAi prompt={improvePrompt} sub="Opens ChatGPT with the questions you got wrong, skipped or guessed in this test, your answers and the right ones, so it can explain your mistakes and give you new practice questions." />
        </div>
      )}

      <details className="review-fold" id="answers" open={items.length <= 10}>
        <summary>
          <span className="rf-icon" aria-hidden="true"><Icon name="eye" size={20} /></span>
          <span className="rf-text">
            <b>Check your answers</b>
            <small>Each question with your answer, the right answer and why · {items.length} {items.length === 1 ? 'question' : 'questions'}</small>
            <span className="rf-counts">
              {reviewCount.wrong > 0 && <span className="rf-c bad">{reviewCount.wrong} wrong</span>}
              {reviewCount.none > 0 && <span className="rf-c warn">{reviewCount.none} not answered</span>}
              {reviewCount.right > 0 && <span className="rf-c ok">{reviewCount.right} right</span>}
            </span>
          </span>
          <span className="rf-open" aria-hidden="true"><span className="rf-show">Show answers</span><span className="rf-hide">Hide</span> ▾</span>
        </summary>
        {filterKinds > 1 && (
          <div className="rf-filter" role="radiogroup" aria-label="Show">
            <input type="radio" name="rf" id="rf-all" defaultChecked /><label htmlFor="rf-all">All {items.length}</label>
            {reviewCount.wrong > 0 && <><input type="radio" name="rf" id="rf-wrong" /><label htmlFor="rf-wrong">Wrong {reviewCount.wrong}</label></>}
            {reviewCount.none > 0 && <><input type="radio" name="rf" id="rf-none" /><label htmlFor="rf-none">Not answered {reviewCount.none}</label></>}
            {reviewCount.right > 0 && <><input type="radio" name="rf" id="rf-right" /><label htmlFor="rf-right">Right {reviewCount.right}</label></>}
          </div>
        )}
        {hasHindi && <div style={{ marginBottom: 12 }}><LangSwitch value={language} userId={user.id} /></div>}
        <AiReviewPrompt parts={promptParts} weak={weakPrompt} short={shortPrompt} compact />
        <ReadAloud segments={speech} labels={speechLabels} containerId="review-reader" title="Listen to the explanations" sticky={false} />
        <div id="review-reader">
          {items.map((r, idx) => {
            const place = placeOf.get(r.question_no);
            const questionId = place?.question_versions?.question_id;
            const hi = hindiOf.get(r.question_no);
            const confidence = r.selected_key ? answerOf.get(r.question_version_id)?.confidence : null;
            const real = realOf.get(r.question_no);
            const free = notScored(r.question_no);
            const state = r.selected_key === null || free ? 'none' : r.is_correct ? 'right' : 'wrong';
            const label = free ? 'Not scored' : state === 'right' ? 'Correct' : state === 'wrong' ? 'Incorrect' : 'Not answered';
            const badge = state === 'right' ? 'ok' : state === 'wrong' ? 'bad' : 'neutral';
            return (
              <div className={`review ${state}`} key={r.question_no} data-ra={idx}>
                <div className="meta">
                  <span>Question {r.question_no} · {r.topic_name_en}{aiSet.has(r.question_no) && <> <span className="badge neutral">AI-written</span></>}</span>
                  <span>{confidence && confidence !== 'sure' && <span className="badge neutral">{CONFIDENCE[confidence]}</span>} <span className={`badge ${badge}`}>{label}</span></span>
                </div>
                {real && (
                  <div className="pyq-line">
                    <span className="badge exam">PYQ {real.exam_year}</span>
                    <span>{paperLabel(real)} · Q{real.pyq_no}</span>
                    {real.cancelled ? <span className="badge bad">Cancelled by the board</span> : <span className={`badge ${ANSWER_BADGE[real.answer_status].cls}`}>{ANSWER_BADGE[real.answer_status].label}</span>}
                    <span className="muted">{languageNote(real.original_language, real.translated)}</span>
                    <a href={sourceLink(real)} target="_blank" rel="noreferrer">Source</a>
                  </div>
                )}
                <p style={{ fontSize: '1rem', color: 'var(--text)' }}><Bi en={r.stem_en} hi={hi?.stem} lang={language} /></p>
                <ul>
                  {r.options.map((o) => {
                    const isCorrect = o.key === r.correct_key;
                    const isPicked = o.key === r.selected_key;
                    return (
                      <li key={o.key} className={isCorrect ? 'correct' : isPicked ? 'picked wrong-pick' : ''}>
                        {isCorrect && <span style={{ float: 'right' }}>✓ Correct</span>}
                        {isPicked && !isCorrect && <span style={{ float: 'right' }}>Your answer</span>}
                        <b>{o.key}.</b> <Bi en={o.en} hi={hi?.options[o.key]} lang={language} />
                      </li>
                    );
                  })}
                </ul>
                {r.explanation_en && <div className="explain"><Bi en={r.explanation_en} hi={hi ? r.explanation_hi : null} lang={language} /></div>}
                <SeeIt text={`${r.stem_en} ${r.options.find((o) => o.key === r.correct_key)?.en ?? ''} ${r.explanation_en ?? ''}`} />
                <div className="review-tools">
                  <button type="button" className="star-btn" data-ra-play={idx} title="Listen to this question and its explanation"><Icon name="speaker" size={16} /> Listen</button>
                  {!user.guest && questionId && <span><StarButton questionId={questionId} initial={starred.has(questionId)} /></span>}
                  {!user.guest && !aiSet.has(r.question_no) && <ReportQuestion attemptId={attempt.id} position={r.question_no} />}
                </div>
                {aiSet.has(r.question_no) && <ReportAi attemptId={attempt.id} position={r.question_no} />}
                {state !== 'right' && place && (
                  <div style={{ marginTop: 8 }}><Link href={`/learn/${place.topic_id}`}><Icon name="book" size={16} /> Read the notes: {r.topic_name_en}</Link></div>
                )}
                {state === 'wrong' && <ExplainMistake attemptId={attempt.id} questionNo={r.question_no} />}
              </div>
            );
          })}
        </div>
      </details>

      {feel.length > 0 && (
        <div className="card">
          <div className="card-head"><h2>Guess check</h2><span className="hint">How sure you said you were</span></div>
          <ul className="feel-list">
            {feel.map((f) => <li key={f.c}><b>{f.c === 'sure' ? 'Sure' : f.c === 'unsure' ? 'Unsure' : 'Guessed'}</b><span>{f.right} of {f.n} right</span></li>)}
          </ul>
          <p className="muted" style={{ marginBottom: 0 }}>
            {lucky > 0 ? `${lucky} ${lucky === 1 ? 'mark was a lucky guess' : 'marks were lucky guesses'}. ${lucky === 1 ? 'It comes' : 'They come'} back tomorrow in your revision.`
              : sure && sure.right < sure.n ? `You were sure of ${sure.n - sure.right} wrong ${sure.n - sure.right === 1 ? 'answer' : 'answers'}. Read ${sure.n - sure.right === 1 ? 'that explanation' : 'those explanations'} first.`
              : 'Answers you were not sure of come back in your revision.'}
          </p>
        </div>
      )}

      {goodScore ? <>{shareEl}{reviseEl}</> : <>{reviseEl}{shareEl}</>}
      {promptEl}

      {attempt.incorrect > 0 && (
        <form action={isReal ? retryWrong : startMistakesAttempt} className="sticky-retry">
          <input type="hidden" name="attempt" value={attempt.id} />
          <SubmitButton className="btn" pendingText="Starting…">Retry {attempt.incorrect} {attempt.incorrect === 1 ? 'mistake' : 'mistakes'}</SubmitButton>
        </form>
      )}

    </>
  );
}
