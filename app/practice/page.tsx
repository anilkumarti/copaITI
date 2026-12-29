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
import { bySubject, FEW, getTopics, pctOf } from '@/lib/overview';
import { getProfile, requireUser } from '@/lib/session';
import { subjectStyle } from '@/lib/subjectStyle';
import { createClient } from '@/lib/supabase/server';
import './practice.css';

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
      id: s.id, slug: s.slug, name: biText(s.name_en, s.name_hi, language), track: s.track, current: current.includes(s.id),
      topics: s.topics.filter((t) => t.available > 0).map((t) => ({ id: t.topic_id, name: biText(t.name_en, t.name_hi, language), available: t.available, seen: t.seen, weak: weak.has(t.topic_id) })),
    }))
    .filter((s) => s.topics.length > 0)
    .sort((a, b) => Number(b.current) - Number(a.current));
  const startSubject = quick[0]?.id ?? '';
  const startTopic = recentTopic(topics, [startSubject], activity, (t) => t.available > 0)?.topic_id ?? '';

  // Totals for the header, and per-subject progress for the cards.
  const stat = (ts: typeof topics) => ts.reduce((a, t) => ({ avail: a.avail + t.available, seen: a.seen + Math.min(t.seen, t.available), att: a.att + t.attempted, ok: a.ok + t.correct }), { avail: 0, seen: 0, att: 0, ok: 0 });
  const all = stat(topics);
  const groups = [
    { key: 'trade', title: 'Trade subjects', list: subjects.filter((s) => s.track === 'trade') },
    { key: 'general', title: 'General subjects', list: subjects.filter((s) => s.track !== 'trade') },
  ].filter((g) => g.list.length > 0);
  const ways = [
    { href: '/practice/pyq', icon: 'calendar', hue: 222, title: 'Previous Year Questions', text: 'The real COPA papers, by year, shift, subject or topic' },
    { href: '/practice/previous', icon: 'compass', hue: 168, title: 'Based on past papers', text: 'New questions on the facts the 2024 papers asked' },
    { href: '/revise', icon: 'repeat', hue: 12, title: 'Your mistakes', text: 'Questions you got wrong, when they are due' },
    { href: '/challenges', icon: 'trophy', hue: 38, title: 'Challenges', text: 'Take the same test as a friend and compare every answer', badge: Number(invites) > 0 ? `${invites} new` : '' },
  ];

  return (
    <div className="pr">
      <div className="pr-head">
        <div>
          <h1>Practice</h1>
          <p>{all.avail > 0 ? <>{all.avail.toLocaleString('en-IN')} questions across {subjects.length} subjects · <b>{(all.avail - all.seen).toLocaleString('en-IN')}</b> you have not seen yet</> : 'Pick a topic and start.'}</p>
        </div>
        {all.avail > 0 && (
          <div className="pr-pills">
            <span className="pr-pill"><b>{Math.round((100 * all.seen) / all.avail)}%</b> seen</span>
            {all.att >= FEW && <span className="pr-pill acc"><b>{pctOf(all.ok, all.att)}%</b> correct</span>}
          </div>
        )}
      </div>
      {error && <div className="notice error" role="alert">{error}</div>}

      {quick.length > 0 && <QuickTest subjects={quick} start={{ subject: startSubject, topic: startTopic }} />}
      <RehearsalCard list={rehearsals} now={Date.now()} compact />

      <section aria-labelledby="pr-ways">
        <h2 id="pr-ways" className="pr-title">More ways to practise</h2>
        <div className="pr-ways">
          {ways.map((w) => (
            <Link key={w.href} href={w.href} className="pr-way" style={{ ['--h' as string]: w.hue }}>
              <span className="tile-icon" style={{ ['--h' as string]: w.hue }} aria-hidden="true"><Icon name={w.icon} size={22} /></span>
              <span className="pr-way-text"><b>{w.title}{w.badge && <em className="pr-new">{w.badge}</em>}</b><span>{w.text}</span></span>
              <span className="pr-go" aria-hidden="true">→</span>
            </Link>
          ))}
        </div>
      </section>

      {scenarioTotal > 0 && (
        <div className="card pr-scen" id="scenarios">
          <div className="pr-scen-head">
            <span className="tile-icon" style={{ ['--h' as string]: 265 }} aria-hidden="true"><Icon name="puzzle" size={22} /></span>
            <div>
              <h2>Scenario practice <span className="pr-count">{scenarioTotal} questions</span></h2>
              <p className="muted">
                The 2026 COPA papers asked more questions like &ldquo;A technician finds&hellip; what should be done first?&rdquo; than plain definitions. Practise that style here.
              </p>
            </div>
          </div>
          <form action={startScenarioAttempt} className="pr-scen-form">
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
            <SubmitButton className="btn" pendingText="Opening…">Start scenario practice</SubmitButton>
          </form>
        </div>
      )}

      <section aria-labelledby="pr-subjects">
        <h2 id="pr-subjects" className="pr-title">By subject</h2>
        <WeightNote />
        {groups.map((g) => (
          <div key={g.key} className="pr-group">
            <h3>{g.title} <span>{g.list.length}</span></h3>
            <div className="pr-subs">
              {g.list.map((s) => {
                const n = papersIn.get(s.id)?.size ?? 0;
                const st = stat(s.topics);
                const seenPct = st.avail > 0 ? Math.round((100 * st.seen) / st.avail) : 0;
                const acc = st.att >= FEW ? pctOf(st.ok, st.att) : null;
                return (
                  <Link key={s.id} href={`/practice/${s.id}`} className={`pr-sub${focus.includes(s.id) ? ' now' : ''}`}>
                    <span className="pr-sub-top">
                      <span className="tile-icon" style={{ ['--h' as string]: subjectStyle(s.slug).hue }} aria-hidden="true"><Icon name={subjectStyle(s.slug).icon} size={22} /></span>
                      <span className="pr-sub-name">
                        <b>{biText(s.name_en, s.name_hi, language)}</b>
                        <small>{s.topics.length} {s.topics.length === 1 ? 'topic' : 'topics'} · {n === 0 ? 'no papers yet' : `${n} ${n === 1 ? 'paper' : 'papers'}`}</small>
                      </span>
                      {focus.includes(s.id) && <span className="badge exam">Studying</span>}
                    </span>
                    <span className="pr-bar" role="progressbar" aria-label="Questions seen" aria-valuemin={0} aria-valuemax={100} aria-valuenow={seenPct}><i style={{ width: `${seenPct}%` }} /></span>
                    <span className="pr-sub-foot">
                      <span>{st.avail === 0 ? 'Questions coming soon' : <><b>{st.seen}</b> of {st.avail} seen</>}</span>
                      {acc !== null && <span className={`pr-acc${acc < 40 ? ' bad' : acc < 60 ? ' warn' : ''}`}>{acc}% correct</span>}
                    </span>
                    <span className="pr-sub-weight"><WeightBadge w={weightOf(s.slug)} /></span>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}
