import Link from 'next/link';
import Icon from '@/components/Icon';
import { getHome } from '@/lib/overview';
import { requireUser } from '@/lib/session';
import { subjectStyle } from '@/lib/subjectStyle';
import { VI_CHAPTERS } from '@/lib/vinotes';
import { VI_CHALLENGE_SIZE } from '@/lib/vinotes/challenge';
import VIBest from './VIBest';
import VIChallengeStatus from './VIChallengeStatus';
import './vinotes.css';

export const metadata = { title: 'VInotes' };

const when = (d: string) => new Date(`${d}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
const headings = (notes: string) => notes.split('\n').filter((l) => l.startsWith('## ')).map((l) => l.replace(/^##\s+(\d+\.\s*)?/, '').replace(/\s*\(\d+\)$/, ''));

// VInotes: chapter notes and practice questions added by the user, kept apart from the main notes.
export default async function VINotesPage() {
  await requireUser();
  const home = await getHome();
  const today = home?.today ?? new Date().toISOString().slice(0, 10);
  const unlocked = home?.daily?.status === 'submitted';
  const subjectName = new Map((home?.topics ?? []).map((t) => [t.subject_slug, t.subject_en]));
  const chapters = VI_CHAPTERS.map((c) => {
    const subjects = [...new Set(c.topics.map((t) => t.split('/')[0]))];
    const parts = headings(c.notes);
    const age = (Date.parse(today) - Date.parse(c.addedOn)) / 86400000;
    return { c, subjects, parts, style: subjectStyle(subjects[0] ?? ''), isNew: age >= 0 && age < 7 };
  });
  const totalQuestions = VI_CHAPTERS.reduce((n, c) => n + c.questions.length, 0);
  const totalSections = chapters.reduce((n, x) => n + x.parts.length, 0);

  return (
    <>
      <div className="crumbs vin-crumbs"><Link href="/learn">Learn</Link> › VInotes</div>
      <section className="vin-hero">
        <div className="vin-hero-text">
          <h1><span className="vin-mark">VI</span>notes</h1>
          <p>Exam-focused chapter notes with their own practice questions. Read a section, test yourself, and every wrong answer takes you back to the part to revise.</p>
        </div>
        <div className="vin-stats">
          <div><b>{VI_CHAPTERS.length}</b><span>chapters</span></div>
          <div><b>{totalSections}</b><span>sections</span></div>
          <div><b>{totalQuestions}</b><span>questions</span></div>
        </div>
      </section>

      <section className={`card vin-daily ${unlocked ? '' : 'locked'}`}>
        <span className="vin-daily-icon" aria-hidden="true"><Icon name={unlocked ? 'trophy' : 'lock'} size={24} /></span>
        <div className="vin-daily-text">
          <span className="vin-eyebrow">Daily · {VI_CHALLENGE_SIZE} questions</span>
          <h2>VI Challenge</h2>
          <p className="muted">A new set every day from these chapters, on the subjects you are studying.</p>
        </div>
        <VIChallengeStatus day={today} unlocked={unlocked} />
      </section>

      <div className="vin-section-head">
        <h2>Chapters</h2>
        <span className="muted">Newest first</span>
      </div>
      <div className="vin-list">
        {chapters.map(({ c, subjects, parts, style, isNew }) => (
          <Link key={c.slug} href={`/learn/vinotes/${c.slug}`} className="card vin-chapter" style={{ ['--h' as string]: style.hue }}>
            <span className="vin-chapter-top">
              <span className="vin-chapter-icon" aria-hidden="true"><Icon name={style.icon} size={22} /></span>
              <span className="vin-chapter-title">
                <b>{c.title}</b>
                <small>{subjects.map((s) => subjectName.get(s) ?? s).join(' · ')}</small>
              </span>
              {isNew ? <span className="vin-new">New</span> : <span className="vin-date">{when(c.addedOn)}</span>}
            </span>
            <span className="vin-inside">
              {parts.slice(0, 4).map((p) => <span key={p} className="vin-chip">{p}</span>)}
              {parts.length > 4 && <span className="vin-chip more">+{parts.length - 4} more</span>}
            </span>
            <span className="vin-chapter-stats">
              <span><Icon name="book" size={15} /> {parts.length} sections</span>
              <span><Icon name="check" size={15} /> {c.questions.length} questions</span>
            </span>
            <VIBest slug={c.slug} bar />
            <span className="vin-chapter-foot">
              <span className="vin-go">Read and practise <span aria-hidden="true">→</span></span>
            </span>
          </Link>
        ))}
      </div>
    </>
  );
}
