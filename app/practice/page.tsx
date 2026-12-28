import Link from 'next/link';
import { startScenarioAttempt } from '@/app/actions';
import Icon from '@/components/Icon';
import QuickTest, { type QuickTestSubject } from '@/components/QuickTest';
import { currentSubjects, recentTopic, type Activity } from '@/lib/currentSubject';
import { weakTopics } from '@/lib/home';
import RehearsalCard from '@/components/RehearsalCard';
import { getRehearsals } from '@/lib/rehearsalData';
import SubmitButton from '@/components/SubmitButton';
import { isOptional, subjectMarks, weightOf } from '@/lib/examWeights';
import WeightBadge, { WeightNote } from '@/components/WeightBadge';
import { asLang, biText } from '@/lib/lang';
import { bySubject, getTopics } from '@/lib/overview';
import { getProfile, requireUser } from '@/lib/session';
import { subjectStyle } from '@/lib/subjectStyle';
import { createClient } from '@/lib/supabase/server';

export const metadata = { title: 'Practice' };

export default async function PracticePage(props: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await props.searchParams;
  const user = await requireUser();
  const supabase = createClient();
  const [topics, profile, { data: counts }, { data: scen }, rehearsals, { data: evidence }] = await Promise.all([
    getTopics(), getProfile(), supabase.rpc('paper_batch_counts'),
    supabase.rpc('scenario_counts'),
    getRehearsals(),
    supabase.rpc('forecast_data'),
  ]);
  // Scenario questions per trade subject; empty until migration 0048 has run.
  const scenarioIn = new Map(((scen ?? []) as { subject_id: string; n: number }[]).map((r) => [r.subject_id, r.n]));
  const scenarioTotal = [...scenarioIn.values()].reduce((a, b) => a + b, 0);
  const { data: invites } = user.guest ? { data: 0 } : await supabase.rpc('challenge_invites_count');
  const focus = profile?.focus_subjects ?? [];
  const language = asLang(profile?.language);

  // Papers per subject. A mixed paper counts under every subject it has questions in.
  const papersIn = new Map<string, Set<string>>();
  for (const c of (counts ?? []) as { paper_id: string; subject_id: string }[]) papersIn.set(c.subject_id, (papersIn.get(c.subject_id) ?? new Set()).add(c.paper_id));
  const subjects = bySubject(topics).sort((a, b) =>
    Number(focus.includes(b.id)) - Number(focus.includes(a.id)) || Number(isOptional(a.slug)) - Number(isOptional(b.slug)) || subjectMarks(b.slug) - subjectMarks(a.slug));

  // "Your test" opens on the subject being studied now, at the topic answered most this week.
  const activity = new Map<string, Activity>(((evidence ?? []) as { topic_id: string; n: number; n_wk?: number; w_wk?: number }[])
    .map((e) => [e.topic_id, { recent: e.n - (e.n_wk ?? 0), earlier: e.w_wk ?? 0 }]));
  const current = currentSubjects(topics, focus, activity);
  const weak = new Set(weakTopics(topics).map((t) => t.topic_id));
  const quick: QuickTestSubject[] = subjects
    .map((s) => ({
      id: s.id, name: biText(s.name_en, s.name_hi, language), track: s.track, current: current.includes(s.id),
      topics: s.topics.filter((t) => t.available > 0).map((t) => ({ id: t.topic_id, name: biText(t.name_en, t.name_hi, language), available: t.available, seen: t.seen, weak: weak.has(t.topic_id) })),
    }))
    .filter((s) => s.topics.length > 0)
    .sort((a, b) => Number(b.current) - Number(a.current));
  const startSubject = quick[0]?.id ?? '';
  const startTopic = recentTopic(topics, [startSubject], activity, (t) => t.available > 0)?.topic_id ?? '';
  // "View performance" for the subjects being studied now (else the one "Your test" opens on), as on each subject's page.
  const studying = subjects.filter((s) => (current.length ? current.includes(s.id) : s.id === startSubject));

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Practice</h1>
          {studying.length > 0 && (
            <div className="perf-links">
              {studying.map((s) => (
                <Link key={s.id} href={`/performance/${s.slug}`} className="btn secondary">
                  View performance · {biText(s.name_en, s.name_hi, language)} <span aria-hidden="true">→</span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
      {error && <div className="notice error" role="alert">{error}</div>}

      {quick.length > 0 && <QuickTest subjects={quick} start={{ subject: startSubject, topic: startTopic }} />}
      <RehearsalCard list={rehearsals} now={Date.now()} compact />

      <div className="tool-grid">
        <Link href="/practice/pyq" className="card tool-card"><Icon name="calendar" size={22} /><b>Previous Year Questions</b><span className="muted">The real COPA papers, by year, shift, subject or topic</span></Link>
        <Link href="/practice/previous" className="card tool-card"><Icon name="compass" size={22} /><b>Based on past papers</b><span className="muted">New questions on the facts the 2024 papers asked</span></Link>
        <Link href="/revise" className="card tool-card"><Icon name="repeat" size={22} /><b>Your mistakes</b><span className="muted">Questions you got wrong, when they are due</span></Link>
        <Link href="/challenges" className="card tool-card"><Icon name="trophy" size={22} /><b>Challenges{Number(invites) > 0 ? ` · ${invites} new` : ''}</b><span className="muted">Take the same test as a friend and compare every answer</span></Link>
      </div>

      {scenarioTotal > 0 && (
        <div className="card scenario-card" id="scenarios">
          <div className="card-head"><h2>Scenario practice</h2><span className="hint">{scenarioTotal} questions</span></div>
          <p className="muted" style={{ marginTop: 0 }}>
            The 2026 COPA papers asked more questions like &ldquo;A technician finds&hellip; what should be done first?&rdquo; than plain definitions. Practise that style here.
          </p>
          <form action={startScenarioAttempt} className="subject-form">
            <label className="field">
              Subject
              <select name="subject" defaultValue="">
                <option value="">All trade subjects</option>
                {subjects.filter((s) => s.track === 'trade' && (scenarioIn.get(s.id) ?? 0) >= 5).map((s) => (
                  <option key={s.id} value={s.id}>{s.name_en} ({scenarioIn.get(s.id)})</option>
                ))}
              </select>
            </label>
            <label className="field">
              Questions
              <select name="count" defaultValue="20">
                <option value="10">10</option>
                <option value="20">20</option>
                <option value="30">30</option>
              </select>
            </label>
            <div className="actions"><SubmitButton className="btn" pendingText="Opening…">Start scenario practice</SubmitButton></div>
          </form>
        </div>
      )}

      <h2 className="block-title">By subject</h2>
      <WeightNote />
      <div className="tiles">
        {subjects.map((s) => {
          const n = papersIn.get(s.id)?.size ?? 0;
          return (
            <Link key={s.id} href={`/practice/${s.id}`} className="tile">
              <span className="tile-top">
                <span className="tile-icon" style={{ ['--h' as string]: subjectStyle(s.slug).hue }} aria-hidden="true"><Icon name={subjectStyle(s.slug).icon} size={24} /></span>
                {focus.includes(s.id) && <span className="badge exam">Studying</span>}
              </span>
              <span className="name">{biText(s.name_en, s.name_hi, language)}</span>
              <span className="meta" style={{ marginTop: 'auto' }}><WeightBadge w={weightOf(s.slug)} /> {n === 0 ? 'no papers yet' : `${n} ${n === 1 ? 'paper' : 'papers'}`}</span>
            </Link>
          );
        })}
      </div>
    </>
  );
}
