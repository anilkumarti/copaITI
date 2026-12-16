import Link from 'next/link';
import { isOptional, marksLabel, subjectMarks, topicMarks } from '@/lib/examWeights';
import Icon from '@/components/Icon';
import { asLang, biText } from '@/lib/lang';
import { bySubject, getTopics, progressText, progressTone, pctOf, FEW } from '@/lib/overview';
import { getProfile, requireUser } from '@/lib/session';
import { subjectStyle } from '@/lib/subjectStyle';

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
      <div className="learn-list">
        {groups.map((g) => (
          <details key={g.id} className="subj" open={open.has(g.id)}>
            <summary>
              <span className="tile-icon" style={{ ['--h' as string]: subjectStyle(g.slug).hue }} aria-hidden="true"><Icon name={subjectStyle(g.slug).icon} size={20} /></span>
              <span className="subj-name">{biText(g.name_en, g.name_hi, language)}{focus.includes(g.id) && <span className="badge exam">Studying</span>}</span>
              <span className="subj-stats">{isOptional(g.slug) ? 'Optional. Not in the exam syllabus' : `${marksLabel(subjectMarks(g.slug))} · ${g.topics.length} ${g.topics.length === 1 ? 'topic' : 'topics'}`}</span>
            </summary>
            <div className="topic-list">
              {g.topics.map((t) => (
                <Link key={t.topic_id} href={`/learn/${t.topic_id}`} className="topic-row topic-link-row">
                  <span className="topic-name">{biText(t.name_en, t.name_hi, language)}</span>
                  <span className="muted topic-stats">{isOptional(g.slug) ? '' : `${marksLabel(topicMarks(g.slug, t.topic_slug))} · `}{progressText(t)}</span>
                  {t.attempted >= FEW && <span className={`bar ${progressTone(t)}`} aria-hidden="true"><span style={{ width: `${pctOf(t.correct, t.attempted)}%` }} /></span>}
                </Link>
              ))}
            </div>
          </details>
        ))}
      </div>
      <p className="muted">Marks are estimates. They follow the three COPA papers of 2024 and the official syllabus, so the next exam may differ.</p>
    </>
  );
}
