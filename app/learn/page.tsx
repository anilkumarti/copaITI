import Link from 'next/link';
import { isOptional, subjectMarks, weightOf } from '@/lib/examWeights';
import WeightBadge, { WeightNote } from '@/components/WeightBadge';
import Icon from '@/components/Icon';
import { FULL_FORM_BANK } from '@/lib/fullForms';
import './full-forms/fullForms.css';
import { VI_CHAPTERS } from '@/lib/vinotes';
import './vinotes/vinotes.css';
import { asLang, biText } from '@/lib/lang';
import { bySubject, getTopics, progressText, progressTone, pctOf, FEW } from '@/lib/overview';
import { getProfile, requireUser } from '@/lib/session';
import { subjectStyle } from '@/lib/subjectStyle';
import DriveAudio from '@/components/DriveAudio';
import { lessonsAt, lessonsForTopic } from '@/lib/audioLessons';

export const metadata = { title: 'Learn' };

// Subject, then topic. Each topic page holds its notes, cards, quiz and past questions.
export default async function LearnPage() {
  await requireUser();
  const [topics, profile] = await Promise.all([getTopics(), getProfile()]);
  const focus = profile?.focus_subjects ?? [];
  const language = asLang(profile?.language);
  const groups = bySubject(topics).sort((a, b) => Number(focus.includes(b.id)) - Number(focus.includes(a.id)) || Number(isOptional(a.slug)) - Number(isOptional(b.slug)) || Number(b.track === 'trade') - Number(a.track === 'trade') || subjectMarks(b.slug) - subjectMarks(a.slug));
  const open = new Set(focus.length ? focus : groups[0] ? [groups[0].id] : []);
  return (
    <>
      <div className="page-head">
        <div><h1>Learn</h1><div className="sub">Pick a subject, then a topic. Subjects that carry more marks come first.</div></div>
      </div>
      <div className="link-row">
        <Link href="/notes" className="chip">Search all notes</Link>
        <Link href="/syllabus" className="chip">Syllabus tracker</Link>
        <Link href="/plan" className="chip">Study plan</Link>
      </div>
      <Link href="/learn/full-forms" className="card ffb-promo">
        <span className="ffb-promo-icon" aria-hidden="true">ABC</span>
        <span className="ffb-promo-text">
          <b>Full Form Bank</b>
          <span className="muted">{FULL_FORM_BANK.length} short forms like DHCP, SMPS and ITA 2000, each with its topic. Browse, flip cards or test yourself.</span>
        </span>
        <span className="ffb-promo-go" aria-hidden="true">Open →</span>
      </Link>
      <Link href="/podcasts" className="card pod-promo">
        <span className="pod-promo-icon" aria-hidden="true">🎧</span>
        <span className="pod-promo-text">
          <b>Podcasts</b>
          <span className="muted">Audio lessons you can listen to on the bus or while you rest. Networking has 7 parts.</span>
        </span>
        <span className="pod-promo-go" aria-hidden="true">Open →</span>
      </Link>
      <Link href="/learn/vinotes" className="card vin-promo">
        <span className="vin-promo-icon" aria-hidden="true">VI</span>
        <span className="vin-promo-text">
          <b>VInotes</b>
          <span className="muted">{VI_CHAPTERS.length} {VI_CHAPTERS.length === 1 ? 'chapter' : 'chapters'} ({VI_CHAPTERS.map((c) => c.title).join(', ')}) with exam notes and {VI_CHAPTERS.reduce((n, c) => n + c.questions.length, 0)} practice questions.</span>
        </span>
        <span className="vin-promo-go" aria-hidden="true">Open →</span>
      </Link>
      <div className="learn-list">
        {groups.map((g) => (
          <details key={g.id} className="subj" open={open.has(g.id)}>
            <summary>
              <span className="tile-icon" style={{ ['--h' as string]: subjectStyle(g.slug).hue }} aria-hidden="true"><Icon name={subjectStyle(g.slug).icon} size={20} /></span>
              <span className="subj-name">{biText(g.name_en, g.name_hi, language)}{focus.includes(g.id) && <span className="badge exam">Studying</span>}</span>
              <span className="subj-stats"><WeightBadge w={weightOf(g.slug)} /> {g.topics.length} {g.topics.length === 1 ? 'topic' : 'topics'}</span>
            </summary>
            <div className="topic-list">
              {lessonsAt(g.slug, 'start').map((l) => <DriveAudio key={l.id} lesson={l} compact />)}
              {g.topics.map((t) => (
                <div key={t.topic_id} className="topic-with-audio">
                <Link href={`/learn/${t.topic_id}`} className="topic-row topic-link-row">
                  <span className="topic-name">{biText(t.name_en, t.name_hi, language)}</span>
                  <span className="muted topic-stats">{!isOptional(g.slug) && <WeightBadge w={weightOf(g.slug, t.topic_slug)} />} {progressText(t)}</span>
                  {t.attempted >= FEW && <span className={`bar ${progressTone(t)}`} aria-hidden="true"><span style={{ width: `${pctOf(t.correct, t.attempted)}%` }} /></span>}
                </Link>
                {lessonsForTopic(g.slug, t.topic_slug).map((l) => <DriveAudio key={l.id} lesson={l} compact />)}
                </div>
              ))}
              {lessonsAt(g.slug, 'end').map((l) => <DriveAudio key={l.id} lesson={l} compact />)}
            </div>
          </details>
        ))}
      </div>
      <WeightNote />
    </>
  );
}
