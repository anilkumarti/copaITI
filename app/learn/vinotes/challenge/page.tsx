import Link from 'next/link';
import { startDaily } from '@/app/actions';
import SubmitButton from '@/components/SubmitButton';
import { getHome } from '@/lib/overview';
import { getProfile, requireUser } from '@/lib/session';
import { VI_CHAPTERS, viSectionId } from '@/lib/vinotes';
import { pickVIChallenge } from '@/lib/vinotes/challenge';
import VIPractice from '../VIPractice';
import '../vinotes.css';

export const metadata = { title: 'VI Challenge · VInotes' };

// The daily VI Challenge: 15 VInotes questions on the subjects being studied. It opens once today's
// Daily challenge is submitted, and the set stays the same for the whole day.
export default async function VIChallengePage() {
  await requireUser();
  const [home, profile] = await Promise.all([getHome(), getProfile()]);
  if (!home) return null;
  const done = home.daily?.status === 'submitted';
  const subjects = studyingSubjects(home, profile?.focus_subjects ?? []);
  const pick = pickVIChallenge(VI_CHAPTERS, subjects, home.today);
  const questions = pick.questions.map((q) => {
    const c = VI_CHAPTERS.find((x) => x.slug === q.slug)!;
    const id = viSectionId(c.notes, q.section);
    return { ...q, href: `/learn/vinotes/${q.slug}${id ? `#${id}` : ''}` };
  });

  return (
    <>
      <div className="page-head">
        <div>
          <div className="crumbs"><Link href="/learn">Learn</Link> › <Link href="/learn/vinotes">VInotes</Link></div>
          <h1>VI Challenge</h1>
          <div className="sub">{questions.length} questions a day from VInotes · {pick.fromStudying ? 'from what you are studying' : 'from all chapters'}: {pick.chapters.join(', ')}</div>
        </div>
      </div>
      {done ? (
        <VIPractice
          slug={`vi-challenge-${home.today}`}
          questions={questions}
          sections={{}}
          heading="Today's VI Challenge"
          intro={`${questions.length} questions from ${pick.chapters.join(', ')}. Each answer shows why, and links to the notes to revise. A new set comes tomorrow.`}
          startLabel="Start the VI Challenge"
          quick={false}
        />
      ) : (
        <div className="card vin-practice vin-start">
          <div>
            <h2>Finish the Daily challenge first</h2>
            <p className="muted">The VI Challenge opens once today&apos;s Daily challenge is done.</p>
          </div>
          <form action={startDaily} className="vin-start-btns">
            <SubmitButton className="btn" pendingText="Opening…">{home.daily?.status === 'in_progress' ? 'Continue the Daily challenge' : 'Start the Daily challenge'}</SubmitButton>
          </form>
        </div>
      )}
    </>
  );
}

// Subjects being studied: the "Currently studying" choice, else the subjects practised today.
function studyingSubjects(home: NonNullable<Awaited<ReturnType<typeof getHome>>>, focus: string[]) {
  const slugOf = new Map(home.topics.map((t) => [t.subject_id, t.subject_slug]));
  const byTopic = new Map(home.topics.map((t) => [t.topic_id, t.subject_slug]));
  const chosen = focus.map((id) => slugOf.get(id)).filter((s): s is string => !!s);
  if (chosen.length) return chosen;
  return [...new Set(home.today_topics.map((t) => byTopic.get(t.topic_id)).filter((s): s is string => !!s))];
}
