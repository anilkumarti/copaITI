import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import SubmitButton from '@/components/SubmitButton';
import { STATUS_TEXT, testName, timeLeft, type ChallengeStatus, type Person } from '@/lib/challenges';
import { getSessionUser } from '@/lib/session';
import { createClient } from '@/lib/supabase/server';
import { acceptInvite } from '../../actions';
import '../../challenges.css';

export const metadata = { title: 'Challenge invite' };

type Preview = { id: string; title: string; kind: 'full_mock' | 'paper' | 'official' | 'subject' | 'topic'; batch: number | null; questions: number; duration_sec: number;
  status: ChallengeStatus; accept_by: string; from: Person; mine: boolean; taken: boolean; is_opponent: boolean };

export default async function JoinPage(props: { params: Promise<{ code: string }>; searchParams: Promise<{ error?: string }> }) {
  const { code } = await props.params;
  const { error } = await props.searchParams;
  if (!/^[0-9a-f]{12}$/.test(code)) notFound();
  const user = await getSessionUser();
  if (!user) redirect('/login');
  const head = (
    <div className="page-head"><div>
      <div className="crumbs"><Link href="/challenges">Challenges</Link> › Invite</div>
      <h1>You have been challenged</h1>
    </div></div>
  );
  if (user.guest) {
    return <>{head}<div className="notice info">Challenges need a free account, so your opponent knows who they are playing. <Link href="/signup">Create a free account</Link>, then open the link again.</div></>;
  }
  const { data } = await createClient().rpc('invite_preview', { p_code: code });
  const p = data as Preview | null;
  if (!p) notFound();
  if (p.mine || p.is_opponent) redirect(`/challenges/${p.id}`);

  const usable = p.status === 'pending' && !p.taken;
  return (
    <>
      {head}
      {error && <div className="notice error" role="alert">{error}</div>}
      <div className="card ch-invite">
        <p style={{ marginTop: 0 }}><b>{p.from.name}</b>{p.from.username && <span className="muted"> @{p.from.username}</span>} challenges you to:</p>
        <h2 style={{ margin: '4px 0' }}>{testName(p)}</h2>
        <p className="muted">{p.questions} questions · {Math.round(p.duration_sec / 60)} minutes · the same questions in the same order for both of you.</p>
        <p className="muted small">You each start when you are ready, within 7 days. Neither of you sees the other&apos;s answers until you have both finished.</p>
        {usable ? (
          <form action={acceptInvite}>
            <input type="hidden" name="code" value={code} />
            <SubmitButton className="btn">Accept the challenge</SubmitButton>
            <span className="muted small" style={{ marginLeft: 10 }}>{timeLeft(p.accept_by)} to accept</span>
          </form>
        ) : (
          <div className="notice info">{p.taken ? 'Someone else has already accepted this challenge.' : `This challenge is ${STATUS_TEXT[p.status].toLowerCase()}.`} <Link href="/challenges/new">Start your own challenge</Link>.</div>
        )}
      </div>
    </>
  );
}
