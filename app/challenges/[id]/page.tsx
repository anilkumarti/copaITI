import Link from 'next/link';
import { notFound } from 'next/navigation';
import SubmitButton from '@/components/SubmitButton';
import { decidedText, minutes, outcome, STATUS_TEXT, testName, timeLeft, type ChallengeView, type Totals } from '@/lib/challenges';
import { requireUser } from '@/lib/session';
import { createClient } from '@/lib/supabase/server';
import { cancelChallenge, rematch, respondChallenge, startChallenge } from '../actions';
import Comparison from './Comparison';
import CopyLink from './CopyLink';
import '../challenges.css';

export const metadata = { title: 'Challenge' };
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function ChallengePage(props: { params: Promise<{ id: string }>; searchParams: Promise<{ sent?: string; error?: string }> }) {
  const { id } = await props.params;
  const { sent, error } = await props.searchParams;
  if (!UUID.test(id)) notFound();
  await requireUser();
  const { data } = await createClient().rpc('challenge_view', { p_challenge: id });
  const c = data as ChallengeView | null;
  if (!c) notFound();

  const out = outcome(c);
  const open = c.status === 'accepted' || c.status === 'in_progress';
  const myState = c.me?.state ?? null;
  const oppName = c.opponent?.name ?? 'your opponent';
  const res = c.result;
  const hidden = <input type="hidden" name="id" value={c.id} />;

  return (
    <>
      <div className="page-head">
        <div>
          <div className="crumbs"><Link href="/practice">Practice</Link> › <Link href="/challenges">Challenges</Link></div>
          <h1>{testName(c)}</h1>
          <div className="sub">
            {c.opponent ? <>You vs <b>{c.opponent.name}</b>{c.opponent.username && <span className="muted"> @{c.opponent.username}</span>}</> : 'Invite link, not accepted yet'}
            {' · '}{c.questions} questions · {Math.round(c.duration_sec / 60)} min{c.negative_marks ? ' · −¼ for a wrong answer' : ' · no negative marking'}
          </div>
        </div>
        <span className={`badge ${out === 'Won' ? 'ok' : out === 'Lost' ? 'bad' : 'neutral'}`}>{out ?? STATUS_TEXT[c.status]}</span>
      </div>

      {error && <div className="notice error" role="alert">{error}</div>}
      {sent && c.opponent && c.status === 'pending' && <div className="notice ok" role="status">Challenge sent to {c.opponent.name}. They have 48 hours to accept.</div>}

      {c.invite_code && c.status === 'pending' && (
        <div className="card">
          <div className="card-head"><h2>Send this link to a friend</h2><span className="hint">{timeLeft(c.accept_by)}</span></div>
          <p className="muted" style={{ marginTop: 0 }}>The first student who opens it and accepts becomes your opponent.</p>
          <CopyLink path={`/challenges/join/${c.invite_code}`} />
        </div>
      )}

      {c.status === 'pending' && c.role === 'received' && (
        <div className="card ch-invite">
          <p style={{ marginTop: 0 }}><b>{oppName}</b> has challenged you{c.target ? <> to beat <b>{c.target.score}/{c.target.max}</b> on the same questions they took</> : ''}. Reply within {timeLeft(c.accept_by).replace(' left', '')}.</p>
          <p className="muted small">{c.target ? 'You see their answers once you have finished.' : 'Neither of you sees the other\'s answers or score until you have both finished.'}</p>
          <div className="ch-actions">
            <form action={respondChallenge}>{hidden}<input type="hidden" name="accept" value="1" /><SubmitButton className="btn">Accept</SubmitButton></form>
            <form action={respondChallenge}>{hidden}<input type="hidden" name="accept" value="0" /><SubmitButton className="btn light">Decline</SubmitButton></form>
          </div>
        </div>
      )}

      {c.status === 'pending' && c.role === 'sent' && (
        <div className="card">
          <p style={{ marginTop: 0 }}>{c.opponent ? `Waiting for ${oppName} to accept` : 'Waiting for someone to accept'} · {timeLeft(c.accept_by)}.</p>
          <form action={cancelChallenge}>{hidden}<SubmitButton className="btn light">Cancel challenge</SubmitButton></form>
        </div>
      )}

      {open && (
        <div className="card">
          <div className="card-head"><h2>Progress</h2><span className="hint">Closes in {timeLeft(c.finish_by).replace(' left', '')}</span></div>
          <div className="ch-progress">
            <div><span className="muted">You</span><b>{myState === 'finished' ? 'Finished' : myState === 'started' ? 'Started' : 'Not started'}</b></div>
            <div><span className="muted">{oppName}</span><b>{c.them?.state === 'finished' ? 'Finished' : c.them?.state === 'started' ? 'Started' : 'Not started'}</b></div>
          </div>
          {myState !== 'finished' ? (
            <form action={startChallenge} style={{ marginTop: 12 }}>{hidden}
              <SubmitButton className="btn" pendingText="Opening…">{myState ? 'Continue my test' : 'Start my test'}</SubmitButton>
              {!myState && <span className="muted small" style={{ marginLeft: 10 }}>The timer starts when you press “I am ready to begin”.</span>}
            </form>
          ) : (
            <p className="muted" style={{ marginBottom: 0 }}>You have finished. The comparison opens when {oppName} finishes, or when the challenge closes.</p>
          )}
          {c.role === 'sent' && c.status === 'accepted' && !myState && c.them?.state !== 'started' && (
            <form action={cancelChallenge} style={{ marginTop: 10 }}>{hidden}<SubmitButton className="btn ghost">Cancel challenge</SubmitButton></form>
          )}
        </div>
      )}

      {c.status === 'completed' && !c.result && (
        <div className="card">
          <p style={{ marginTop: 0 }}>{decidedText(c, null, null)} Answers are shown only to students who finished their test.</p>
        </div>
      )}

      {(c.status === 'declined' || c.status === 'expired' || c.status === 'cancelled') && (
        <div className="card"><p style={{ marginTop: 0 }}>
          {c.status === 'declined' ? `${c.role === 'sent' ? oppName : 'You'} declined this challenge.`
            : c.status === 'cancelled' ? 'This challenge was cancelled.'
              : 'This challenge expired before it was finished.'}
        </p></div>
      )}

      {res && (
        <>
          <div className={`card ch-verdict ${out === 'Won' ? 'win' : out === 'Lost' ? 'loss' : ''}`}>
            <h2>{out === 'Won' ? 'You won this challenge' : out === 'Lost' ? `${oppName} won this time` : 'It is a draw'}</h2>
            <p className="muted">{decidedText(c, res.me, res.them)}{out === 'Lost' ? ' The questions only they got right below are the quickest marks to win back.' : ''}</p>
          </div>
          <div className="card ch-h2h">
            <table>
              <thead><tr><th scope="col"></th><th scope="col">You</th><th scope="col">{oppName}</th></tr></thead>
              <tbody>
                {([
                  ['Marks', (t) => `${t.score} / ${t.max}`],
                  ['Correct', (t) => t.correct],
                  ['Wrong', (t) => t.incorrect],
                  ['Skipped', (t) => t.skipped],
                  ['Accuracy', (t) => (t.accuracy === null ? '–' : `${Math.round(t.accuracy)}%`)],
                  ['Time taken', (t) => minutes(t.time)],
                ] as [string, (t: Totals) => string | number][]).map(([label, f]) => (
                  <tr key={label}><th scope="row">{label}</th><td>{f(res.me)}</td><td>{res.them ? f(res.them) : 'Did not finish'}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
          <Comparison questions={res.questions} opponent={oppName} hasThem={!!res.them} />
        </>
      )}

      {!open && c.status !== 'pending' && c.opponent && c.kind !== 'result' && (
        <form action={rematch} style={{ marginTop: 16 }}>{hidden}
          <SubmitButton className="btn" pendingText="Preparing…">Rematch {c.opponent.name.split(' ')[0]}</SubmitButton>
          <span className="muted small" style={{ marginLeft: 10 }}>{c.kind === 'full_mock' ? 'A new full mock with new questions.' : c.kind === 'subject' ? 'New questions from the same subject.' : c.kind === 'topic' ? 'New questions from the same topics.' : 'The same paper again.'}</span>
        </form>
      )}
    </>
  );
}
