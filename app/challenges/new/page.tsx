import Link from 'next/link';
import { getTopics } from '@/lib/overview';
import { requireUser } from '@/lib/session';
import { createClient } from '@/lib/supabase/server';
import NewChallengeForm, { type Student } from './NewChallengeForm';
import '../challenges.css';
import '../insights.css';

export const metadata = { title: 'New challenge' };

// Opened from Challenges, from a result page (?kind=subject&test=<subject id>:25), from a test card (?kind=paper&test=<paper id>:<level>) or to play a friend again (?opponent=<student id>).
export default async function NewChallengePage(props: { searchParams: Promise<{ kind?: string; test?: string; opponent?: string; error?: string }> }) {
  const sp = await props.searchParams;
  const user = await requireUser();
  const supabase = createClient();
  const [{ data: papers }, { data: officials }, { data: students }, { data: subjects }, topicRows] = await Promise.all([
    supabase.from('papers').select('id, title, question_count').eq('status', 'published').is('exam_ref', null).gt('question_count', 0).order('title').limit(300),
    supabase.from('papers').select('exam_ref, title, question_count').eq('status', 'published').not('exam_ref', 'is', null).order('exam_ref', { ascending: false }).limit(100),
    user.guest ? Promise.resolve({ data: [] }) : supabase.rpc('challenge_students'),
    supabase.from('subjects').select('id, name_en, slug, track').order('track', { ascending: false }).order('sort_order'),
    user.guest ? Promise.resolve([]) : getTopics(),
  ]);
  const kind = sp.kind === 'paper' || sp.kind === 'official' || sp.kind === 'subject' || sp.kind === 'topic' ? sp.kind : 'full_mock';
  const topics = topicRows.filter((t) => t.available > 0).map((t) => ({ id: t.topic_id, subject: t.subject_id, name: t.name_en, available: t.available }));
  return (
    <>
      <div className="page-head">
        <div>
          <div className="crumbs"><Link href="/practice">Practice</Link> › <Link href="/challenges">Challenges</Link> › New</div>
          <h1>Challenge a friend</h1>
          <div className="sub">You both get exactly the same questions in the same order, with the same time limit. Each of you starts when you are ready.</div>
        </div>
      </div>
      {sp.error && <div className="notice error" role="alert">{sp.error}</div>}
      {user.guest ? (
        <div className="notice info">Challenges need a free account. <Link href="/signup">Create a free account</Link>.</div>
      ) : (
        <NewChallengeForm
          kind={kind}
          test={sp.test ?? ''}
          opponent={(sp.opponent ?? '').slice(0, 40)}
          students={(students ?? []) as Student[]}
          papers={(papers ?? []) as { id: string; title: string; question_count: number }[]}
          officials={((officials ?? []) as { exam_ref: string; title: string; question_count: number }[])}
          topics={topics}
          subjects={((subjects ?? []) as { id: string; name_en: string; slug: string }[]).filter((s) => s.slug !== 'ai-tools')}
        />
      )}
    </>
  );
}
