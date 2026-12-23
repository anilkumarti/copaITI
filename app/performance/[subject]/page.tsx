import Link from 'next/link';
import { notFound } from 'next/navigation';
import { attemptTitle } from '@/lib/attempts';
import { shareKey, topicShares } from '@/lib/examWeights';
import { formatDate } from '@/lib/format';
import { asLang, biText } from '@/lib/lang';
import { getTopics } from '@/lib/overview';
import { analyse, asRange, improvementPrompt, RANGES, type PerfData, type Priority, type Status, type TestRow } from '@/lib/performance';
import { getProfile, requireUser } from '@/lib/session';
import { createClient } from '@/lib/supabase/server';
import { Columns, Meter, SplitBar, TrendChart } from './charts';
import CopyPrompts from './CopyPrompts';
import '../performance.css';

export const metadata = { title: 'Subject performance' };

const STATUS: Record<Status, { label: string; tone: string }> = {
  strong: { label: 'Strong', tone: 'good' }, average: { label: 'Average', tone: 'mid' }, weak: { label: 'Weak', tone: 'bad' }, new: { label: 'Too few answers', tone: '' },
};
const PRIORITY: Record<Priority, string> = { high: 'High priority', medium: 'Medium priority', low: 'Low priority' };

const duration = (sec: number) => (sec <= 0 ? '–' : sec < 60 ? `${sec}s` : `${Math.floor(sec / 60)}m ${String(sec % 60).padStart(2, '0')}s`);
const signed = (n: number) => `${n > 0 ? '+' : n < 0 ? '−' : ''}${Math.abs(n)}`;

function testName(r: TestRow): string {
  const t = r.test;
  return attemptTitle({ track: t.track, mode: t.mode, purpose: t.purpose, daily_day: t.daily_day, batch: t.batch, paper: t.paper, topic: t.topic, subject: t.subject });
}

export default async function PerformancePage(props: { params: Promise<{ subject: string }>; searchParams: Promise<{ range?: string }> }) {
  const [{ subject: slug }, { range: rangeParam }] = await Promise.all([props.params, props.searchParams]);
  await requireUser();
  const [{ data: raw, error }, allTopics, profile] = await Promise.all([
    createClient().rpc('subject_performance', { p_subject: slug }), getTopics(), getProfile(),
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
  const prompts = all.tests > 0 ? { full: improvementPrompt(data, all, 'full'), weak: improvementPrompt(data, all, 'weak') } : null;
  const practiceHref = `/practice/${data.subject.id}`;
  const history = r.history;

  return (
    <div className="pf">
      <div className="page-head">
        <div>
          <div className="crumbs"><Link href="/practice">Practice</Link> › <Link href={practiceHref}>{name}</Link> › Performance</div>
          <h1>{name} performance</h1>
          <div className="sub">Every test with {data.subject.name_en} questions: practice, topic quizzes, papers, full mocks, daily challenges and revision.</div>
        </div>
      </div>

      <nav className="chips pf-ranges" aria-label="Time period">
        {RANGES.map((x) => (
          <Link key={x.key} href={x.key === 'all' ? `/performance/${slug}` : `/performance/${slug}?range=${x.key}`} className={`chip${x.key === range ? ' on' : ''}`} aria-current={x.key === range ? 'page' : undefined} scroll={false}>{x.label}</Link>
        ))}
      </nav>

      {all.tests === 0 ? (
        <div className="card empty">
          <p>You have not answered any {data.subject.name_en} questions yet.</p>
          <Link href={practiceHref} className="btn">Start practising</Link>
        </div>
      ) : (
        <>
          {prompts && (
            <section className="card pf-ai-card" aria-labelledby="pf-ai">
              <div className="card-head"><h2 id="pf-ai">Personal AI improvement plan</h2><span className="hint">From your whole history, not just this period</span></div>
              <CopyPrompts full={prompts.full} weak={prompts.weak} subject={data.subject.name_en} />
            </section>
          )}

          {r.tests === 0 ? (
            <div className="card empty">No {data.subject.name_en} tests in this period. <Link href={`/performance/${slug}`}>See all time</Link></div>
          ) : (
            <>
              <section aria-labelledby="pf-overall">
                <h2 id="pf-overall" className="block-title">Overall</h2>
                <div className="grid pf-grid">
                  <Stat label="Accuracy" value={r.accuracy === null ? '–' : `${r.accuracy}%`} sub="Right ÷ answered. Skips not counted." meter={r.accuracy} />
                  <Stat label="Score" value={r.scorePct === null ? '–' : `${r.scorePct}%`} sub="Marks ÷ marks available, negative marking included" meter={r.scorePct} />
                  <Stat label="Completion" value={r.completion === null ? '–' : `${r.completion}%`} sub="Answered ÷ questions shown" meter={r.completion} />
                  <Stat label="Improvement" value={r.improvement ? `${signed(r.improvement.delta)} pts` : '–'}
                    sub={r.improvement ? `Accuracy: last 5 tests ${r.improvement.now}%, 5 before ${r.improvement.before}%` : 'Needs 10 tests with enough answers'}
                    tone={r.improvement ? (r.improvement.delta > 0 ? 'good' : r.improvement.delta < 0 ? 'bad' : '') : ''} />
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
                            <span className={`pf-pri ${w.priority}`}>{PRIORITY[w.priority]}</span>
                          </div>
                          <small>{w.reasons.join(' · ')}</small>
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

              <section className="card" aria-labelledby="pf-trend">
                <div className="card-head"><h2 id="pf-trend">Accuracy and score by test</h2><span className="hint">{r.trend.length < r.tests ? `Last ${r.trend.length} tests` : 'Oldest to newest'} · tap a point to open the test</span></div>
                <TrendChart points={r.trend} />
              </section>

              <div className="pf-two">
                <section className="card" aria-labelledby="pf-week">
                  <div className="card-head"><h2 id="pf-week">Weekly</h2><span className="hint">Accuracy · answers</span></div>
                  <Columns buckets={r.weekly} label="Accuracy in each of the last 8 weeks" />
                </section>
                <section className="card" aria-labelledby="pf-month">
                  <div className="card-head"><h2 id="pf-month">Monthly</h2><span className="hint">Accuracy · answers</span></div>
                  <Columns buckets={r.monthly} label="Accuracy in each of the last 6 months" />
                </section>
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

              <section className="card" aria-labelledby="pf-topics">
                <div className="card-head"><h2 id="pf-topics">Topic by topic</h2><span className="hint">Syllabus topics · different questions, latest answer</span></div>
                <div className="pf-table">
                  <table>
                    <thead><tr><th>Topic</th><th>Accuracy</th><th className="n">Done</th><th className="n">Right</th><th className="n">Wrong</th><th className="n">Tests</th><th>Trend</th><th>Status</th></tr></thead>
                    <tbody>
                      {[...r.topics].sort((a, b) => order(a.status) - order(b.status) || (a.accuracy ?? 101) - (b.accuracy ?? 101)).map((t) => (
                        <tr key={t.topic.id} className={t.status === 'weak' ? 'weak' : ''}>
                          <td data-label="" className="pf-name"><Link href={`/learn/${t.topic.id}`}>{biText(t.topic.name_en, t.topic.name_hi, language)}</Link>{t.weight >= 1 && <small className="muted"> · ≈{Math.round(t.weight)} in exam</small>}</td>
                          <td data-label="Accuracy" className="pf-acc"><Meter value={t.accuracy} tone={STATUS[t.status].tone} /> {t.accuracy === null ? '–' : `${t.accuracy}%`}</td>
                          <td data-label="Done" className="n">{t.unique}</td><td data-label="Right" className="n">{t.correct}</td><td data-label="Wrong" className="n">{t.wrong}</td><td data-label="Tests" className="n">{t.tests}</td>
                          <td data-label="Trend">{t.trend === null ? <span className="muted">–</span> : <span className={t.trend >= 5 ? 'pf-up' : t.trend <= -5 ? 'pf-down' : 'muted'}>{t.trend >= 5 ? '▲' : t.trend <= -5 ? '▼' : '•'} {signed(t.trend)}</span>}</td>
                          <td data-label="Status"><span className={`chip ${STATUS[t.status].tone}`}>{STATUS[t.status].label}</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="muted pf-small">Strong: 80% or more. Average: 60 to 79%. Weak: under 60%. A topic needs 5 different questions answered to get a status. Trend compares your later answers in the topic with your earlier ones.</p>
              </section>

              <section className="card" aria-labelledby="pf-history">
                <div className="card-head"><h2 id="pf-history">Test history</h2><span className="hint">{history.length} {history.length === 1 ? 'test' : 'tests'} · {data.subject.name_en} questions only</span></div>
                <HistoryTable rows={history.slice(0, 20)} />
                {history.length > 20 && (
                  <details className="pf-more">
                    <summary>Show {history.length - 20} older tests</summary>
                    <HistoryTable rows={history.slice(20)} />
                  </details>
                )}
              </section>
            </>
          )}
        </>
      )}
    </div>
  );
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

function HistoryTable({ rows }: { rows: TestRow[] }) {
  return (
    <div className="pf-table">
      <table>
        <thead><tr><th>Test</th><th>Date</th><th className="n">Qs</th><th className="n">Right</th><th className="n">Wrong</th><th className="n">Skipped</th><th className="n">Accuracy</th><th className="n">Score</th><th className="n">Time</th></tr></thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.test.id}>
              <td data-label="" className="pf-name"><Link href={`/result/${r.test.id}`}>{testName(r)}</Link>{r.test.all_q > r.shown && <small className="muted"> · {r.shown} of {r.test.all_q} Qs from this subject</small>}</td>
              <td data-label="Date" className="nowrap">{formatDate(r.test.at)}</td>
              <td data-label="Questions" className="n">{r.shown}</td><td data-label="Right" className="n">{r.correct}</td><td data-label="Wrong" className="n">{r.wrong}</td><td data-label="Skipped" className="n">{r.skipped}</td>
              <td data-label="Accuracy" className="n">{r.accuracy === null ? '–' : `${r.accuracy}%`}</td>
              <td data-label="Score" className="n" title={r.test.negative ? 'Negative marking was on' : 'No negative marking'}>{r.marks}/{r.max}{r.test.negative && <small className="muted"> −ve</small>}</td>
              <td data-label="Time" className="n">{duration(r.timeSec)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
