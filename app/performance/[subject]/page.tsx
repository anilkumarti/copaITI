import Link from 'next/link';
import { notFound } from 'next/navigation';
import { startAttempt, startMistakesAttempt, startTopicQuiz } from '@/app/actions';
import SeeIt from '@/components/SeeIt';
import SubmitButton from '@/components/SubmitButton';
import { attemptTitle } from '@/lib/attempts';
import { shareKey, topicShares } from '@/lib/examWeights';
import { formatDate } from '@/lib/format';
import { asLang, biText } from '@/lib/lang';
import { getTopics } from '@/lib/overview';
import { analyse, answersIn, freeMarks, lossReasons, PACE_SEC, retention, asRange, trendInsights, improvementPrompt, optionText, questionLists, RANGES, type PerfData, type PerfMistake, type Priority, type Status, type TestRow } from '@/lib/performance';
import { getProfile, requireUser } from '@/lib/session';
import { evidenceMap, subjectExpected } from '@/lib/subjectExpected';
import { createClient } from '@/lib/supabase/server';
import AiPlan from './AiPlan';
import { Columns, Meter, SplitBar } from './charts';
import TrendChart from './TrendChart';
import HideableCard from './HideableCard';
import TargetPlanner from './TargetPlanner';
import '../performance.css';
import VisualLink from '@/components/VisualLink';

export const metadata = { title: 'Subject performance' };

const STATUS: Record<Status, { label: string; tone: string }> = {
  strong: { label: 'Strong', tone: 'good' }, average: { label: 'Average', tone: 'mid' }, weak: { label: 'Weak', tone: 'bad' }, new: { label: 'Too few answers', tone: '' },
};
const PRIORITY: Record<Priority, string> = { high: 'High priority', medium: 'Medium priority', low: 'Low priority' };

const signed = (n: number) => `${n > 0 ? '+' : n < 0 ? '−' : ''}${Math.abs(n)}`;

function testName(r: TestRow): string {
  const t = r.test;
  return attemptTitle({ track: t.track, mode: t.mode, purpose: t.purpose, daily_day: t.daily_day, batch: t.batch, paper: t.paper, topic: t.topic, subject: t.subject });
}

const LOSS = [
  { key: 'careless', label: 'careless', why: 'You were sure, or answered in under 20 seconds, and it was wrong.', fix: 'Fix: read the question to the end and check every option before you tap.' },
  { key: 'unknown', label: 'didn’t know', why: 'You marked these Unsure or Guess.', fix: 'Fix: study these topics’ notes, then quiz them again.' },
  { key: 'slow', label: 'too slow', why: 'Over 2 minutes on one question, and still wrong.', fix: 'Fix: skip and come back. In the exam, 72 seconds is the average you have.' },
  { key: 'unrated', label: 'no reason recorded', why: 'Normal pace, and no Sure, Unsure or Guess marked.', fix: 'Fix: mark your confidence while answering, so the app can tell careless from not known.' },
] as const;

export default async function PerformancePage(props: { params: Promise<{ subject: string }>; searchParams: Promise<{ range?: string }> }) {
  const [{ subject: slug }, { range: rangeParam }] = await Promise.all([props.params, props.searchParams]);
  const user = await requireUser();
  const [{ data: raw, error }, allTopics, profile, { data: evidence }] = await Promise.all([
    createClient().rpc('subject_performance', { p_subject: slug }), getTopics(), getProfile(), createClient().rpc('forecast_data'),
  ]);
  if (error) throw new Error('Could not load your performance.');
  const data = raw as PerfData | null;
  if (!data) notFound();
  const language = asLang(profile?.language);
  const range = asRange(rangeParam);
  const name = biText(data.subject.name_en, data.subject.name_hi, language);

  // Each topic's expected share of the 100 exam questions (same figures as the rest of the app).
  const shares = topicShares(allTopics.map((t) => ({ subject: t.subject_slug, topic: t.topic_slug })));
  const weights = data.topics.map((t) => shares.get(shareKey(data.subject.slug, t.slug))?.share ?? 0);

  const r = analyse(data, { range, weights });
  const all = range === 'all' ? r : analyse(data, { range: 'all', weights });
  // Expected exam marks from this subject: the Score forecast's method, this subject only.
  const expected = subjectExpected(data.subject, data.topics, evidenceMap(evidence));

  // The question bank: how many published questions each topic has, and how many the student has ever answered (all time).
  const bankBy = new Map(allTopics.filter((t) => t.subject_slug === data.subject.slug).map((t) => [t.topic_id, { available: t.available, seen: Math.min(t.seen, t.available) }]));
  const bank = data.topics.map((t) => bankBy.get(t.id) ?? { available: 0, seen: 0 });
  const bankTotal = bank.reduce((s, b) => s + b.available, 0);
  const bankSeen = bank.reduce((s, b) => s + b.seen, 0);
  const never = bankTotal - bankSeen;

  const prompts = all.tests > 0 ? { full: improvementPrompt(data, all, 'full', { expected, bank }), weak: improvementPrompt(data, all, 'weak', { expected, bank }) } : null;
  const lists = questionLists(data);
  const inRange = answersIn(data, range);
  const losses = lossReasons(data, inRange);
  const kept = retention(data);
  const blanks = freeMarks(inRange);
  const topicName = (i: number) => (data.topics[i] ? biText(data.topics[i].name_en, data.topics[i].name_hi, language) : 'Other');
  const practiceHref = `/practice/${data.subject.id}`;
  // The chart's comparison (last 10 tests against the 10 before, weighted by answers), so the Improvement card agrees with it.
  const ins = trendInsights(r.trend);
  // Monthly bars say something only once there are answers in two or more months.
  const months = r.monthly.filter((b) => b.answered > 0).length;
  const topicNameOf = (t: { name_en: string; name_hi: string | null }) => biText(t.name_en, t.name_hi, language);

  return (
    <div className="pf">
      <div className="page-head">
        <div>
          <div className="crumbs"><Link href="/performance">All subjects</Link> › <Link href={practiceHref}>{name}</Link> › Performance</div>
          <h1>{name} performance</h1>
          <div className="sub">Every test with {data.subject.name_en} questions: practice, topic quizzes, papers, full mocks, daily challenges and revision.</div>
        </div>
      </div>

      <nav className="chips pf-ranges" aria-label="Time period">
        {RANGES.map((x) => (
          <Link key={x.key} href={x.key === 'all' ? `/performance/${slug}` : `/performance/${slug}?range=${x.key}`} className={`chip${x.key === range ? ' on' : ''}`} aria-current={x.key === range ? 'page' : undefined} scroll={false}><span className="pf-r-long">{x.label}</span><span className="pf-r-short" aria-hidden="true">{x.label.replace(/^Last /, '')}</span></Link>
        ))}
      </nav>

      {all.tests > 0 && r.tests > 0 && (
        <nav className="pf-jump" aria-label="Sections on this page">
          {[['pf-overall', 'Overall'], ['pf-weak', 'Study next'], ['pf-topics', 'Topics'], ['pf-loss', 'Why marks go'], ['pf-fixq', 'Questions to fix'], ['pf-trend', 'Trend']].map(([id, label]) => (
            <a key={id} href={`#${id}`}>{label}</a>
          ))}
        </nav>
      )}

      {all.tests === 0 ? (
        <div className="card empty">
          <p>You have not answered any {data.subject.name_en} questions yet.</p>
          <Link href={practiceHref} className="btn">Start practising</Link>
        </div>
      ) : (
        <>
          {prompts && (
            <HideableCard id="pf-ai" storageKey={`perf-ai-hidden:${data.subject.slug}`} title="Personal AI improvement plan" hint="From your whole history, not just this period" className="pf-ai-card">
              <AiPlan slug={data.subject.slug} subject={data.subject.name_en} expected={expected} guest={!!user.guest} prompts={prompts} />
            </HideableCard>
          )}

          {r.tests === 0 ? (
            <div className="card empty">No {data.subject.name_en} tests in this period. <Link href={`/performance/${slug}`}>See all time</Link></div>
          ) : (
            <>
              <section aria-labelledby="pf-overall">
                <h2 id="pf-overall" className="block-title">Overall</h2>
                {expected && (
                  <div className="card pf-expected">
                    <div>
                      <div className="pf-exp-label">Expected in the exam</div>
                      <div className="pf-exp-value">≈{expected.got} <small>of ≈{expected.max} marks</small></div>
                    </div>
                    <div className="pf-exp-side">
                      <Meter value={(100 * expected.got) / expected.max} />
                      <small className="muted">{data.subject.name_en} is about {expected.max} of the 100 exam questions (estimate). This is what you would score on them at your current level, worked out the same way as the Score forecast on Home.</small>
                    </div>
                  </div>
                )}
                {expected && <TargetPlanner topics={all.topics} got={expected.got} max={expected.max} subject={data.subject.name_en} />}
                {bankTotal > 0 && (
                  <div className="card pf-bank">
                    <div className="pf-bank-head">
                      <div>
                        <div className="pf-exp-label">Question bank · all time</div>
                        <div className="pf-bank-nums">
                          <span><b>{bankTotal}</b> questions</span>
                          <span className="ok"><b>{bankSeen}</b> attempted</span>
                          <span className="never"><b>{never}</b> never attempted</span>
                        </div>
                      </div>
                      {never > 0 && (
                        <form action={startAttempt}>
                          <input type="hidden" name="track" value={data.subject.track} />
                          <input type="hidden" name="subject_id" value={data.subject.id} />
                          <input type="hidden" name="mode" value="practice" />
                          <input type="hidden" name="count" value={Math.min(20, never)} />
                          <input type="hidden" name="unattempted" value="on" />
                          <SubmitButton className="btn" pendingText="Starting…">Practise {Math.min(20, never)} new {Math.min(20, never) === 1 ? 'question' : 'questions'}</SubmitButton>
                        </form>
                      )}
                    </div>
                    <div className="pf-split" role="img" aria-label={`${bankSeen} of ${bankTotal} questions attempted`}>
                      {bankSeen > 0 && <i className="ok" style={{ width: `${(100 * bankSeen) / bankTotal}%` }} />}
                      {never > 0 && <i className="skip" style={{ width: `${(100 * never) / bankTotal}%` }} />}
                    </div>
                    <p className="muted pf-small">{Math.round((100 * bankSeen) / bankTotal)}% of the {data.subject.name_en} questions in the app answered at least once. The topic table below shows what is left in each topic.</p>
                  </div>
                )}
                <div className="grid pf-grid">
                  <Stat label="Accuracy" value={r.accuracy === null ? '–' : `${r.accuracy}%`} sub="Right ÷ answered. Skips not counted." meter={r.accuracy} />
                  <Stat label="Score" value={r.scorePct === null ? '–' : `${r.scorePct}%`} sub="Marks ÷ marks available, negative marking included" meter={r.scorePct} />
                  <Stat label="Completion" value={r.completion === null ? '–' : `${r.completion}%`} sub="Answered ÷ questions shown" meter={r.completion} />
                  <Stat label="Improvement" value={ins.recent ? `${signed(ins.recent.delta)} pts` : '–'}
                    sub={ins.recent ? `Accuracy: last ${ins.recent.size} tests ${ins.recent.now}%, ${ins.recent.size} before ${ins.recent.before}%` : 'Needs 8 tests with answers'}
                    tone={ins.recent ? (ins.recent.delta >= 5 ? 'good' : ins.recent.delta <= -5 ? 'bad' : '') : ''} />
                  <Stat label="Tests attempted" value={String(r.tests)} sub="With at least one question from this subject" />
                  <Stat label="Questions attempted" value={String(r.unique.questions)} sub={`Different questions. ${r.answers.shown} shown in all tests together.`} />
                  <Stat label="Marks obtained" value={`${r.marks}`} sub={`Out of ${r.maxMarks} available`} />
                  <Stat label="Average score per test" value={r.avgTestScore === null ? '–' : `${r.avgTestScore}%`} sub="Each test counts once, whatever its size" />
                </div>
                <div className="card pf-results">
                  <div className="pf-results-row">
                    <span className="pf-dot ok" /> <b>{r.unique.correct}</b> right
                    <span className="pf-dot bad" /> <b>{r.unique.wrong}</b> wrong
                    <span className="pf-dot skip" /> <b>{r.unique.skipped}</b> skipped
                    {r.answers.rated > 0 && <span className="muted"> · {r.answers.guessed} of {r.answers.rated} rated answers marked as guesses</span>}
                  </div>
                  <SplitBar correct={r.unique.correct} wrong={r.unique.wrong} skipped={r.unique.skipped} />
                  <p className="muted pf-small">Each different question is counted once, by your latest answer. A question you skipped counts as skipped only if you never answered it.</p>
                </div>
              </section>

              <div className="pf-two">
                <section className="card" aria-labelledby="pf-weak">
                  <div className="card-head"><h2 id="pf-weak">What to study next</h2><span className="hint">Most marks at stake first</span></div>
                  {r.weak.length === 0 ? <p className="muted">No weak area stands out in this period. Keep taking mixed tests.</p> : (
                    <ol className="pf-weak">
                      {r.weak.slice(0, 8).map((w) => (
                        <li key={w.topic.id} className={w.priority}>
                          <div className="pf-weak-head">
                            <Link href={`/learn/${w.topic.id}`}><b>{biText(w.topic.name_en, w.topic.name_hi, language)}</b></Link>
                            <VisualLink topic={w.topic.name_en} />
                            <span className={`pf-pri ${w.priority}`}>{PRIORITY[w.priority]}</span>
                          </div>
                          <small>{w.reasons.join(' · ')}</small>
                          <div className="pf-fix">
                            <form action={startTopicQuiz}><input type="hidden" name="topic" value={w.topic.id} /><SubmitButton className="btn secondary" pendingText="Starting…">Quiz this topic</SubmitButton></form>
                            {(w.topic.fix ?? 0) > 0 && (
                              <form action={startMistakesAttempt}><input type="hidden" name="topic" value={w.topic.id} /><SubmitButton className="btn light" pendingText="Starting…">Fix {w.topic.fix} {w.topic.fix === 1 ? 'mistake' : 'mistakes'}</SubmitButton></form>
                            )}
                          </div>
                        </li>
                      ))}
                    </ol>
                  )}
                </section>
                <section className="card" aria-labelledby="pf-strong">
                  <div className="card-head"><h2 id="pf-strong">Your strengths</h2></div>
                  {r.strong.length === 0 ? <p className="muted">Strengths appear once a topic has 10 or more answers at 80% or better, or clear improvement.</p> : (
                    <ul className="pf-strong">
                      {r.strong.slice(0, 8).map((s) => (
                        <li key={s.topic.id}><b>{biText(s.topic.name_en, s.topic.name_hi, language)}</b><small>{s.reasons.join(' · ')}</small></li>
                      ))}
                    </ul>
                  )}
                </section>
              </div>

              <section className="card" aria-labelledby="pf-topics">
                <div className="card-head"><h2 id="pf-topics">Topic by topic</h2><span className="hint">Syllabus topics · different questions, latest answer</span></div>
                <div className="pf-table">
                  <table>
                    <thead><tr><th>Topic</th><th>Accuracy</th><th className="n">Done</th><th className="n">Right</th><th className="n">Wrong</th><th className="n">Tests</th><th className="n">Not tried</th><th>Trend</th><th>Status</th></tr></thead>
                    <tbody>
                      {[...r.topics].sort((a, b) => order(a.status) - order(b.status) || (a.accuracy ?? 101) - (b.accuracy ?? 101)).map((t) => (
                        <tr key={t.topic.id} className={t.status === 'weak' ? 'weak' : ''}>
                          <td data-label="" className="pf-name"><Link href={`/learn/${t.topic.id}`}>{biText(t.topic.name_en, t.topic.name_hi, language)}</Link>{t.weight >= 1 && <small className="muted"> · ≈{Math.round(t.weight)} in exam</small>} <VisualLink topic={t.topic.name_en} label="Pictures" /></td>
                          <td data-label="Accuracy" className="pf-acc"><Meter value={t.accuracy} tone={STATUS[t.status].tone} /> {t.accuracy === null ? '–' : `${t.accuracy}%`}</td>
                          <td data-label="Done" className="n">{t.unique}</td><td data-label="Right" className="n">{t.correct}</td><td data-label="Wrong" className="n">{t.wrong}</td><td data-label="Tests" className="n">{t.tests}</td>
                          <NotTried b={bankBy.get(t.topic.id)} />
                          <td data-label="Trend">{t.trend === null ? <span className="muted">–</span> : <span className={t.trend >= 5 ? 'pf-up' : t.trend <= -5 ? 'pf-down' : 'muted'}>{t.trend >= 5 ? '▲' : t.trend <= -5 ? '▼' : '•'} {signed(t.trend)}</span>}</td>
                          <td data-label="Status">
                            {t.unique === 0 ? (
                              <form action={startTopicQuiz} className="pf-start"><input type="hidden" name="topic" value={t.topic.id} /><span className="chip">Not started</span> <SubmitButton className="btn secondary small" pendingText="…">Start</SubmitButton></form>
                            ) : <span className={`chip ${STATUS[t.status].tone}`}>{STATUS[t.status].label}</span>}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="muted pf-small">Strong: 80% or more. Average: 60 to 79%. Weak: under 60%. A topic needs 5 different questions answered to get a status. Trend compares your later answers in the topic with your earlier ones.</p>
              </section>

              <div className="pf-two">
                <section className="card" aria-labelledby="pf-loss">
                  <div className="card-head"><h2 id="pf-loss">Why you lose marks</h2><span className="hint">{losses.wrong} wrong {losses.wrong === 1 ? 'answer' : 'answers'} in this period</span></div>
                  {losses.wrong === 0 ? <p className="muted">No wrong answers in this period.</p> : (
                    <>
                      <div className="pf-split pf-loss-bar" role="img" aria-label={LOSS.map((k) => `${losses.kinds[k.key].n} ${k.label}`).join(', ')}>
                        {LOSS.map((k) => losses.kinds[k.key].n > 0 && <i key={k.key} className={`loss-${k.key}`} style={{ width: `${(100 * losses.kinds[k.key].n) / losses.wrong}%` }} />)}
                      </div>
                      <ul className="pf-loss">
                        {LOSS.filter((k) => losses.kinds[k.key].n > 0).map((k) => (
                          <li key={k.key}>
                            <span className={`pf-loss-dot loss-${k.key}`} aria-hidden="true" />
                            <div>
                              <b>{losses.kinds[k.key].n} {k.label}</b> <span className="muted">· {Math.round((100 * losses.kinds[k.key].n) / losses.wrong)}%</span>
                              <small>{k.why}</small>
                              {losses.kinds[k.key].topics.length > 0 && <small className="pf-loss-where">Most in: {losses.kinds[k.key].topics.map((t) => `${topicNameOf(t.topic)} (${t.n})`).join(', ')}</small>}
                              <small className="pf-loss-fix">{k.fix}</small>
                            </div>
                          </li>
                        ))}
                      </ul>
                      {losses.timed > 0 && (
                        <p className="muted pf-small">
                          Your pace: {losses.avgSec} seconds a question on average; the exam gives {PACE_SEC}.
                          {losses.slowAll > 0 ? ` ${losses.slowAll} of ${losses.timed} answers took over 2 minutes.` : ''}
                          {losses.kinds.unrated.n > 0 ? ' Tap Sure, Unsure or Guess when you answer, so fewer wrong answers stay without a reason.' : ''}
                        </p>
                      )}
                    </>
                  )}
                </section>
                <section className="card" aria-labelledby="pf-free">
                  <div className="card-head"><h2 id="pf-free">Free marks you’re leaving behind</h2><span className="hint">The real exam has no negative marking</span></div>
                  {blanks.skipped === 0 ? (
                    <p className="pf-free-big good"><b>0</b> blank answers in this period. Keep answering every question: a guess can only help.</p>
                  ) : (
                    <>
                      <p className="pf-free-big"><b>{blanks.skipped}</b> blank {blanks.skipped === 1 ? 'answer' : 'answers'} <span className="muted">({blanks.skippedPct}% of questions shown{blanks.perTest !== null ? `, about ${blanks.perTest} a test` : ''})</span></p>
                      <p>A blank always scores 0. A guess among 4 options is right 1 time in 4, so guessing on these would have given about <b>{blanks.worth} {blanks.worth === 1 ? 'mark' : 'marks'}</b> for free.</p>
                    </>
                  )}
                  {blanks.guesses.n >= 4 && (
                    <p className="muted pf-small">Your own guesses were right {blanks.guesses.right} of {blanks.guesses.n} times ({blanks.guesses.pct}%){(blanks.guesses.pct ?? 0) > 25 ? ', better than chance. Your first instinct is worth trusting.' : '.'}</p>
                  )}
                  <p className="pf-small pf-free-rule"><b>In the exam:</b> never leave a question blank. Cut the options you know are wrong, then pick one of the rest. With 2 left, a guess is right half the time.</p>
                </section>
              </div>

              <section className="card" aria-labelledby="pf-fixq">
                <div className="card-head"><h2 id="pf-fixq">Questions to fix</h2><span className="hint">All time · each question in one list</span></div>
                {all.answers.rated === 0 && <p className="muted pf-small" style={{ marginTop: 0 }}>Tip: tap Sure, Unsure or Guessed while answering. Then this page can show the answers you were sure of but got wrong, and your lucky guesses.</p>}
                <QuestionGroup title="Sure, but wrong" note="You were confident and still wrong. These are misunderstandings: fix them first." list={lists.sureWrong} topicName={topicName} tone="bad" open />
                <QuestionGroup title="Questions you keep missing" note="Wrong two or more times." list={lists.keepMissing} topicName={topicName} tone="mid" open={lists.sureWrong.length === 0} />
                <QuestionGroup title="Lucky guesses" note="You guessed and got them right, so you may not really know them." list={lists.lucky} topicName={topicName} tone="" />
              </section>

              <section className="card" aria-labelledby="pf-kept">
                <div className="card-head"><h2 id="pf-kept">Still remember it?</h2><span className="hint">All time · questions you got right, asked again a week or more later</span></div>
                {kept.checked < 5 ? (
                  <p className="muted">Not enough yet: this needs questions you got right that came back at least a week later.{kept.waiting > 0 ? ` ${kept.waiting} ${kept.waiting === 1 ? 'question you got right is' : 'questions you got right are'} ready to check.` : ''} Revision and mixed tests bring them back.</p>
                ) : (
                  <>
                    <p className="pf-kept-head">
                      <b className={kept.pct! >= 80 ? 'pf-up' : kept.pct! >= 60 ? '' : 'pf-down'}>{kept.pct}%</b>
                      <span>still right a week or more later <span className="muted">({kept.kept} of {kept.checked})</span>. {kept.pct! >= 80 ? 'You hold on to what you learn.' : kept.pct! >= 60 ? 'Some of it is slipping away.' : 'Much of what you learn is being forgotten. Revise sooner.'}</span>
                    </p>
                    <ul className="pf-kept">
                      {kept.topics.filter((t) => t.checked >= 3 || t.waiting > 0).slice(0, 6).map((t) => (
                        <li key={t.topic.id}>
                          <Link href={`/learn/${t.topic.id}`}><b>{topicNameOf(t.topic)}</b></Link>
                          <span>{t.checked >= 3 ? <><Meter value={t.pct} tone={t.pct >= 80 ? 'good' : t.pct >= 60 ? 'mid' : 'bad'} /> {t.kept} of {t.checked} kept</> : <span className="muted">too few checks yet</span>}</span>
                          <span className="muted">{t.waiting > 0 ? `${t.waiting} due a check` : ''}</span>
                          {(t.pct < 80 && t.checked >= 3) || t.waiting >= 3 ? (
                            <form action={startTopicQuiz}><input type="hidden" name="topic" value={t.topic.id} /><SubmitButton className="btn secondary small" pendingText="Starting…">Check now</SubmitButton></form>
                          ) : <span />}
                        </li>
                      ))}
                    </ul>
                    <p className="muted pf-small">Studying a topic again just before you would forget it is one of the best-tested ways to remember it on exam day. Your Revise list does this for mistakes; “Check now” does it for what you got right.</p>
                  </>
                )}
              </section>

              <section className="card" aria-labelledby="pf-trend">
                <div className="card-head"><h2 id="pf-trend">How your accuracy is moving</h2><span className="hint">{r.trend.length < r.tests ? `Last ${r.trend.length} tests` : 'Oldest to newest'} · tap a point to open the test</span></div>
                <TrendChart points={r.trend} titles={r.trend.map((t) => { const row = r.history.find((h) => h.test.id === t.id); return row ? testName(row) : 'Test'; })} ins={ins} />
              </section>

              <div className={months >= 2 ? 'pf-two' : undefined}>
                <section className="card" aria-labelledby="pf-week">
                  <div className="card-head"><h2 id="pf-week">Weekly</h2><span className="hint">Accuracy · answers{months < 2 ? ' · monthly bars appear once you have two months of answers' : ''}</span></div>
                  <Columns buckets={r.weekly} label="Accuracy in each of the last 8 weeks" />
                </section>
                {months >= 2 && (
                  <section className="card" aria-labelledby="pf-month">
                    <div className="card-head"><h2 id="pf-month">Monthly</h2><span className="hint">Accuracy · answers</span></div>
                    <Columns buckets={r.monthly} label="Accuracy in each of the last 6 months" />
                  </section>
                )}
              </div>

              <div className="pf-two">
                <section className="card" aria-labelledby="pf-level">
                  <div className="card-head"><h2 id="pf-level">By difficulty</h2></div>
                  <ul className="pf-bars">
                    {r.levels.map((l) => (
                      <li key={l.level}>
                        <span>{l.name}</span>
                        <Meter value={l.accuracy} />
                        <span className="pf-num">{l.accuracy === null ? 'No answers' : `${l.accuracy}%`}<small>{l.answered ? ` · ${l.answered}` : ''}</small></span>
                      </li>
                    ))}
                  </ul>
                </section>
                <section className="card" aria-labelledby="pf-best">
                  <div className="card-head"><h2 id="pf-best">Best and weakest tests</h2><span className="hint">5 or more questions</span></div>
                  {r.best && r.worst ? (
                    <div className="pf-bw">
                      <TestCard label="Best" r={r.best} tone="good" />
                      <TestCard label="Weakest" r={r.worst} tone="bad" />
                    </div>
                  ) : <p className="muted">Take at least two tests with 5 or more {data.subject.name_en} questions.</p>}
                </section>
              </div>

            </>
          )}
        </>
      )}
    </div>
  );
}

function QuestionGroup({ title, note, list, topicName, tone, open = false }: { title: string; note: string; list: PerfMistake[]; topicName: (i: number) => string; tone: string; open?: boolean }) {
  return (
    <details className={`pf-qgroup ${tone}`} open={open && list.length > 0}>
      <summary><b>{title}</b> <span className="pf-count">{list.length}</span></summary>
      {list.length === 0 ? <p className="muted pf-small">None. Well done.</p> : (
        <>
          <p className="muted pf-small">{note}</p>
          <ol className="pf-qs">
            {list.slice(0, 12).map((m) => <QuestionItem key={m.q} m={m} topic={topicName(m.t)} />)}
          </ol>
          {list.length > 12 && (
            <details className="pf-qmore">
              <summary>Show {list.length - 12} more</summary>
              <ol className="pf-qs" start={13}>{list.slice(12).map((m) => <QuestionItem key={m.q} m={m} topic={topicName(m.t)} />)}</ol>
            </details>
          )}
        </>
      )}
    </details>
  );
}

function QuestionItem({ m, topic }: { m: PerfMistake; topic: string }) {
  const right = optionText(m, m.correct);
  const mine = optionText(m, m.chosen);
  const facts = [
    m.wrong ? `wrong ${m.wrong} of ${m.seen} ${m.seen === 1 ? 'time' : 'times'}` : '',
    m.sure_wrong ? `sure but wrong ${m.sure_wrong}×` : '',
    m.lucky ? 'guessed right' : '',
    m.latest_ok ? 'right last time' : m.wrong ? 'still wrong last time' : '',
  ].filter(Boolean).join(' · ');
  return (
    <li>
      <small className="muted">{topic}{facts ? ` · ${facts}` : ''}</small>
      <p className="pf-q">{m.stem}</p>
      {mine && m.wrong > 0 && <p className="pf-x">✗ Your answer: {mine}</p>}
      <p className="pf-ok">✓ Correct: {right}</p>
      {m.explanation && <p className="pf-why">{m.explanation}</p>}
      <SeeIt text={`${m.stem} ${right ?? ''} ${m.explanation ?? ''}`} max={2} />
    </li>
  );
}

function NotTried({ b }: { b?: { available: number; seen: number } }) {
  if (!b || b.available === 0) return <td data-label="Not tried" className="n">–</td>;
  const left = b.available - b.seen;
  return <td data-label="Not tried" className={`n${left === 0 ? ' pf-done' : ''}`} title={`${b.seen} of ${b.available} questions in this topic attempted`}>{left === 0 ? '✓ all' : `${left} of ${b.available}`}</td>;
}

const order = (s: Status) => ({ weak: 0, average: 1, strong: 2, new: 3 })[s];

function Stat({ label, value, sub, tone, meter }: { label: string; value: string; sub: string; tone?: string; meter?: number | null }) {
  return (
    <div className={`card stat pf-stat${tone ? ` ${tone}` : ''}`}>
      <div className="label">{label}</div>
      <div className="value">{value}</div>
      {meter !== undefined && <Meter value={meter} />}
      <div className="stat-sub">{sub}</div>
    </div>
  );
}

function TestCard({ label, r, tone }: { label: string; r: TestRow; tone: string }) {
  return (
    <Link href={`/result/${r.test.id}`} className={`pf-test ${tone}`}>
      <span className="pf-test-lbl">{label}</span>
      <b>{testName(r)}</b>
      <small className="muted">{formatDate(r.test.at)} · {r.correct} of {r.shown} right</small>
      <span className="pf-test-score">{r.scorePct}%</span>
    </Link>
  );
}
