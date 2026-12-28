import Link from 'next/link';
import { isOptional, subjectMarks, weightOf } from '@/lib/examWeights';
import { WeightNote } from '@/components/WeightBadge';
import Icon from '@/components/Icon';
import { FULL_FORM_BANK } from '@/lib/fullForms';
import { VI_CHAPTERS } from '@/lib/vinotes';
import './learn.css';
import { asLang, biText } from '@/lib/lang';
import { bySubject, getTopics, progressText, progressTone, pctOf, FEW, type TopicRow } from '@/lib/overview';
import { currentSubjects, recentTopic, type Activity } from '@/lib/currentSubject';
import { getProfile, requireUser } from '@/lib/session';
import { subjectStyle } from '@/lib/subjectStyle';
import { createClient } from '@/lib/supabase/server';
import DriveAudio from '@/components/DriveAudio';
import { AUDIO_LESSONS, lessonsAt, lessonsForTopic } from '@/lib/audioLessons';

export const metadata = { title: 'Learn' };

const sum = (ts: TopicRow[], f: (t: TopicRow) => number) => ts.reduce((n, t) => n + f(t), 0);
const tried = (t: TopicRow) => Math.min(t.seen, t.available);
const pct = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 0);
const finished = (t: TopicRow) => t.available > 0 && tried(t) >= t.available;

// Learn: carry on with the current topic, the study tools, then every subject and its topics.
// Each topic page holds its notes, cards, quiz and past questions.
export default async function LearnPage() {
  await requireUser();
  const supabase = createClient();
  const [topics, profile, { data: evidence }] = await Promise.all([getTopics(), getProfile(), supabase.rpc('forecast_data')]);
  const focus = profile?.focus_subjects ?? [];
  const language = asLang(profile?.language);
  const groups = bySubject(topics).sort((a, b) => Number(focus.includes(b.id)) - Number(focus.includes(a.id)) || Number(isOptional(a.slug)) - Number(isOptional(b.slug)) || Number(b.track === 'trade') - Number(a.track === 'trade') || subjectMarks(b.slug) - subjectMarks(a.slug));

  // "Carry on": the topic answered most this week in the subject being studied now, else its first unfinished topic.
  const activity = new Map<string, Activity>(((evidence ?? []) as { topic_id: string; n: number; n_wk?: number; w_wk?: number }[])
    .map((e) => [e.topic_id, { recent: e.n - (e.n_wk ?? 0), earlier: e.w_wk ?? 0 }]));
  const current = currentSubjects(topics, focus, activity);
  const now = groups.find((g) => g.id === current[0]) ?? groups.find((g) => !isOptional(g.slug));
  const recent = now ? recentTopic(now.topics, [now.id], activity) : undefined;
  const carry = recent ?? now?.topics.find((t) => !finished(t)) ?? now?.topics[0];
  const after = now && carry ? now.topics.slice(now.topics.indexOf(carry) + 1).filter((t) => !finished(t)).slice(0, 3) : [];
  const nowTotal = now ? sum(now.topics, (t) => t.available) : 0;
  const nowTried = now ? sum(now.topics, tried) : 0;
  const open = new Set(now ? [now.id] : []);

  const sections = [
    { key: 'trade', title: 'Trade theory', note: '75 of the 100 questions', list: groups.filter((g) => g.track === 'trade' && !isOptional(g.slug)) },
    { key: 'general', title: 'General paper', note: '25 of the 100 questions', list: groups.filter((g) => g.track !== 'trade' && !isOptional(g.slug)) },
    { key: 'extra', title: 'Extra, not in the exam', note: 'From the DGT course', list: groups.filter((g) => isOptional(g.slug)) },
  ].filter((s) => s.list.length > 0);

  const tools = [
    { href: '/learn/full-forms', icon: 'book', hue: 28, title: 'Full Form Bank', sub: `${FULL_FORM_BANK.length} short forms` },
    { href: '/podcasts', icon: 'headphones', hue: 160, title: 'Podcasts', sub: `${AUDIO_LESSONS.length} audio lessons` },
    { href: '/learn/vinotes', icon: 'sparkle', hue: 275, title: 'VInotes', sub: `${VI_CHAPTERS.length} chapters · ${VI_CHAPTERS.reduce((n, c) => n + c.questions.length, 0)} Qs` },
    { href: '/syllabus', icon: 'check', hue: 215, title: 'Syllabus tracker', sub: 'What is done, what is left' },
    { href: '/plan', icon: 'calendar', hue: 340, title: 'Study plan', sub: 'Day by day to the exam' },
  ];

  return (
    <div className="ln">
      <div className="ln-head">
        <div>
          <h1>Learn</h1>
          <p>Notes, cards and a quiz for every topic. Subjects that carry more marks come first.</p>
        </div>
        <Link href="/notes" className="ln-search"><Icon name="book" size={16} /> Search all notes</Link>
      </div>

      {now && carry && (
        <section className="ln-hero" aria-labelledby="ln-carry">
          <span className="ln-blob a" aria-hidden="true" /><span className="ln-blob b" aria-hidden="true" />
          <div className="ln-hero-card">
            <div className="ln-hero-main">
              <span className="ln-eyebrow">
                <span className="tile-icon ln-mini" style={{ ['--h' as string]: subjectStyle(now.slug).hue }} aria-hidden="true"><Icon name={subjectStyle(now.slug).icon} size={14} /></span>
                {recent ? 'Carry on' : 'Start here'} · {biText(now.name_en, now.name_hi, language)}
              </span>
              <h2 id="ln-carry">{biText(carry.name_en, carry.name_hi, language)}</h2>
              <p className="ln-hero-meta">{carry.attempted >= FEW ? `${pctOf(carry.correct, carry.attempted)}% right · ` : ''}{tried(carry) > 0 ? `${tried(carry)} of ${carry.available} questions tried` : progressText(carry)}{carry.cards > 0 ? ` · ${carry.cards} cards` : ''}{carry.note_id ? ' · notes ready' : ''}</p>
              <div className="ln-hero-actions">
                <Link href={`/learn/${carry.topic_id}`} className="btn ln-go">Open topic <span aria-hidden="true">→</span></Link>
                {after.length > 0 && (
                  <div className="ln-next">
                    <span>Up next</span>
                    {after.map((t) => <Link key={t.topic_id} href={`/learn/${t.topic_id}`}>{biText(t.name_en, t.name_hi, language)}</Link>)}
                  </div>
                )}
              </div>
            </div>
            <div className="ln-hero-side">
              <svg className="ln-ring" viewBox="0 0 80 80" role="img" aria-label={`${pct(nowTried, nowTotal)}% of ${now.name_en} questions attempted`}>
                <circle cx="40" cy="40" r="33" className="ln-ring-track" />
                <circle cx="40" cy="40" r="33" className="ln-ring-fill" strokeDasharray={`${(pct(nowTried, nowTotal) / 100) * 2 * Math.PI * 33} ${2 * Math.PI * 33}`} transform="rotate(-90 40 40)" />
                <text x="40" y="45" textAnchor="middle">{pct(nowTried, nowTotal)}%</text>
              </svg>
              <div className="ln-side-text">
                <b>{now.topics.filter((t) => tried(t) > 0).length} of {now.topics.length}</b>
                <span>topics started</span>
                <b>{nowTried} of {nowTotal}</b>
                <span>questions attempted</span>
              </div>
            </div>
          </div>
        </section>
      )}

      <nav className="ln-tools" aria-label="Study tools">
        {tools.map((t) => (
          <Link key={t.href} href={t.href} className="ln-tool">
            <span className="tile-icon" style={{ ['--h' as string]: t.hue }} aria-hidden="true"><Icon name={t.icon} size={18} /></span>
            <span className="ln-tool-text"><b>{t.title}</b><span>{t.sub}</span></span>
          </Link>
        ))}
      </nav>

      {sections.map((s) => (
        <section key={s.key} className="ln-section" aria-labelledby={`ln-${s.key}`}>
          <div className="ln-section-head">
            <h2 id={`ln-${s.key}`}>{s.title}</h2>
            <span>{s.note} · {s.list.length} {s.list.length === 1 ? 'subject' : 'subjects'}</span>
          </div>
          <div className="ln-subjects">
            {s.list.map((g) => {
              const total = sum(g.topics, (t) => t.available);
              const done = sum(g.topics, tried);
              const started = g.topics.filter((t) => tried(t) > 0).length;
              const w = weightOf(g.slug);
              const style = subjectStyle(g.slug);
              return (
                <details key={g.id} className="ln-subj" open={open.has(g.id)} style={{ ['--h' as string]: style.hue }}>
                  <summary>
                    <span className="tile-icon" aria-hidden="true"><Icon name={style.icon} size={20} /></span>
                    <span className="ln-subj-text">
                      <span className="ln-subj-name">{biText(g.name_en, g.name_hi, language)}{focus.includes(g.id) && <span className="ln-now">Studying</span>}</span>
                      <span className="ln-subj-meta">
                        {g.topics.length} {g.topics.length === 1 ? 'topic' : 'topics'} · {started === 0 ? 'not started' : `${started} started`}
                        {w.kind !== 'none' && <span className={`ln-wt ln-wt-${w.kind}`} title={w.tip}>{w.label}</span>}
                      </span>
                    </span>
                    <span className="ln-subj-progress" aria-label={`${pct(done, total)}% of questions attempted`}>
                      <span className="ln-pct">{pct(done, total)}%</span>
                      <span className="ln-track" aria-hidden="true"><i style={{ width: `${pct(done, total)}%` }} /></span>
                    </span>
                    <span className="ln-chev" aria-hidden="true" />
                  </summary>
                  <div className="ln-topics">
                    {lessonsAt(g.slug, 'start').map((l) => <div key={l.id} className="ln-audio"><DriveAudio lesson={l} compact /></div>)}
                    {g.topics.map((t) => {
                      const tw = weightOf(g.slug, t.topic_slug);
                      const scored = t.attempted >= FEW;
                      return [
                        <Link key={t.topic_id} href={`/learn/${t.topic_id}`} className={`ln-topic${t.topic_id === carry?.topic_id ? ' here' : ''}`}>
                          <span className="ln-topic-top">
                            <span className="ln-topic-name">{biText(t.name_en, t.name_hi, language)}</span>
                            <span className="ln-arrow" aria-hidden="true">→</span>
                          </span>
                          <span className="ln-topic-meta">
                            {!isOptional(g.slug) && tw.kind !== 'none' && <span className="ln-wt" title={tw.tip}>{tw.short}</span>}
                            {scored
                              ? <><span className={`ln-acc ${progressTone(t)}`}>{pctOf(t.correct, t.attempted)}% right</span><span>{tried(t)} of {t.available} tried</span></>
                              : <span>{tried(t) > 0 ? `${tried(t)} of ${t.available} tried` : progressText(t)}</span>}
                          </span>
                          <span className="ln-topic-foot">
                            <span className="ln-track cover" aria-hidden="true"><i style={{ width: `${pct(tried(t), t.available)}%` }} /></span>
                            <span className="ln-has">
                              {t.note_id && <span title="Notes">Notes</span>}
                              {t.cards > 0 && <span title="Flashcards">{t.cards} cards</span>}
                            </span>
                          </span>
                        </Link>,
                        ...lessonsForTopic(g.slug, t.topic_slug).map((l) => <div key={l.id} className="ln-audio"><DriveAudio lesson={l} compact /></div>),
                      ];
                    })}
                    {lessonsAt(g.slug, 'end').map((l) => <div key={l.id} className="ln-audio"><DriveAudio lesson={l} compact /></div>)}
                  </div>
                </details>
              );
            })}
          </div>
        </section>
      ))}
      <WeightNote />
    </div>
  );
}
