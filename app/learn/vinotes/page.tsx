import Link from 'next/link';
import { requireUser } from '@/lib/session';
import { VI_CHAPTERS } from '@/lib/vinotes';
import { VI_CHALLENGE_SIZE } from '@/lib/vinotes/challenge';
import VIBest from './VIBest';
import './vinotes.css';

export const metadata = { title: 'VInotes' };

const when = (d: string) => new Date(`${d}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

// VInotes: chapter notes and practice questions added by the user, kept apart from the main notes.
export default async function VINotesPage() {
  await requireUser();
  return (
    <>
      <div className="page-head">
        <div>
          <div className="crumbs"><Link href="/learn">Learn</Link></div>
          <h1><span className="vin-mark">VI</span>notes</h1>
          <div className="sub">Chapter notes written for the exam, each with its own practice questions. New chapters are added here as they come.</div>
        </div>
      </div>
      <Link href="/learn/vinotes/challenge" className="card vin-promo">
        <span className="vin-promo-icon" aria-hidden="true">VI</span>
        <span className="vin-promo-text"><b>VI Challenge</b><small className="muted">{VI_CHALLENGE_SIZE} questions a day from these chapters, on what you are studying. Opens after the Daily challenge.</small></span>
        <span className="vin-go" aria-hidden="true">Open →</span>
      </Link>
      <div className="vin-list">
        {VI_CHAPTERS.map((c) => (
          <Link key={c.slug} href={`/learn/vinotes/${c.slug}`} className="card vin-chapter">
            <span className="vin-chapter-top">
              <b>{c.title}</b>
              <span className="vin-new">Added {when(c.addedOn)}</span>
            </span>
            <span className="muted vin-syl">{c.syllabus.slice(0, 5).join(' · ')}{c.syllabus.length > 5 ? ' …' : ''}</span>
            <span className="vin-chapter-foot">
              <span className="vin-pill">{c.notes.split('\n').filter((l) => l.startsWith('## ')).length} sections</span>
              <span className="vin-pill">{c.questions.length} questions</span>
              <VIBest slug={c.slug} />
              <span className="vin-go" aria-hidden="true">Open →</span>
            </span>
          </Link>
        ))}
      </div>
    </>
  );
}
