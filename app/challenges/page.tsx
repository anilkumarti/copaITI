import Link from 'next/link';
import SubmitButton from '@/components/SubmitButton';
import { isOpen, outcome, record, STATUS_TEXT, testName, timeLeft, type ChallengeRow } from '@/lib/challenges';
import { requireUser } from '@/lib/session';
import { createClient } from '@/lib/supabase/server';
import { rematch } from './actions';
import UsernameForm from './UsernameForm';
import './challenges.css';

export const metadata = { title: 'Challenges' };

const TABS = [
  { id: 'received', label: 'Received' },
  { id: 'sent', label: 'Sent' },
  { id: 'history', label: 'History' },
] as const;

export default async function ChallengesPage(props: { searchParams: Promise<{ tab?: string; error?: string }> }) {
  const { tab, error } = await props.searchParams;
  const user = await requireUser();
  if (user.guest) {
    return (
      <>
        <Head />
        <div className="notice info">Challenges need a free account, so your opponent knows who they are playing. <Link href="/signup">Create a free account</Link>.</div>
      </>
    );
  }
  const supabase = createClient();
  const [{ data: prof }, { data }] = await Promise.all([
    supabase.from('profiles').select('username').eq('id', user.id).maybeSingle(),
    supabase.rpc('my_challenges'),
  ]);
  const rows = (data ?? []) as ChallengeRow[];
  const rec = record(rows);
  const lists = {
    received: rows.filter((r) => r.role === 'received' && isOpen(r)),
    sent: rows.filter((r) => r.role === 'sent' && isOpen(r)),
    history: rows.filter((r) => !isOpen(r)),
  };
  const current = TABS.find((t) => t.id === tab)?.id ?? (lists.received.length ? 'received' : lists.sent.length ? 'sent' : 'history');
  const username = (prof as { username: string | null } | null)?.username ?? null;

  return (
    <>
      <Head />
      {error && <div className="notice error" role="alert">{error}</div>}

      <div className="card ch-me">
        <UsernameForm current={username} />
        <Link href="/challenges/new" className="btn">New challenge</Link>
      </div>

      <div className="grid ch-stats">
        <div className="card stat"><div className="label">Challenges</div><div className="value">{rec.total}</div></div>
        <div className="card stat success"><div className="label">Won</div><div className="value">{rec.won}</div></div>
        <div className="card stat danger"><div className="label">Lost</div><div className="value">{rec.lost}</div></div>
        <div className="card stat"><div className="label">Draws</div><div className="value">{rec.draw}</div></div>
        <div className="card stat warn"><div className="label">Waiting for you</div><div className="value">{rec.waiting}</div></div>
        <div className="card stat"><div className="label">Win rate</div><div className="value">{rec.winPct === null ? '–' : `${rec.winPct}%`}</div><div className="stat-sub">of finished challenges</div></div>
      </div>

      <div className="chips" role="tablist" aria-label="Challenges" style={{ margin: '18px 0 12px' }}>
        {TABS.map((t) => (
          <Link key={t.id} href={`/challenges?tab=${t.id}`} role="tab" aria-selected={current === t.id} className={`chip${current === t.id ? ' on' : ''}`}>
            {t.label}{lists[t.id].length ? ` (${lists[t.id].length})` : ''}
          </Link>
        ))}
      </div>

      {lists[current].length === 0 ? (
        <div className="card empty">
          {current === 'received' ? 'No invitations waiting. When a friend challenges you, it shows here.'
            : current === 'sent' ? 'You have no open challenges. Start one and send it to a friend.'
              : 'No finished challenges yet.'}
        </div>
      ) : (
        <ul className="ch-list">
          {lists[current].map((r) => <Item key={r.id} r={r} />)}
        </ul>
      )}

      {rec.opponents.length > 0 && (
        <div className="card" style={{ marginTop: 18 }}>
          <div className="card-head"><h2>Recent opponents</h2></div>
          <ul className="ch-opps">
            {rec.opponents.map((o) => (
              <li key={o.person.id}>
                <div><b>{o.person.name}</b>{o.person.username && <small className="muted"> @{o.person.username}</small>}
                  <div className="muted small">You {o.won} · {o.person.name.split(' ')[0]} {o.lost}{o.draw ? ` · ${o.draw} drawn` : ''}</div></div>
                {o.person.username
                  ? <Link className="btn light" href={`/challenges/new?username=${encodeURIComponent(o.person.username)}`}>Challenge again</Link>
                  : <form action={rematch}><input type="hidden" name="id" value={o.lastId} /><SubmitButton className="btn light">Rematch</SubmitButton></form>}
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
}

function Head() {
  return (
    <div className="page-head">
      <div>
        <div className="crumbs"><Link href="/practice">Practice</Link> › Challenges</div>
        <h1>Challenges</h1>
        <div className="sub">Take the same test as a friend, each in your own time, then compare every answer.</div>
      </div>
    </div>
  );
}

function Item({ r }: { r: ChallengeRow }) {
  const out = outcome(r);
  const who = r.opponent ? r.opponent.name : 'Anyone with your invite link';
  let note: string;
  if (r.status === 'pending') note = r.role === 'received' ? `Reply within ${timeLeft(r.accept_by).replace(' left', '')}` : `Waiting for a reply · ${timeLeft(r.accept_by)}`;
  else if (r.status === 'accepted' || r.status === 'in_progress') {
    const mine = r.me?.state === 'finished' ? 'You have finished' : r.me ? 'You have started' : 'You have not started';
    const theirs = r.them?.state === 'finished' ? 'they have finished' : r.them?.state === 'started' ? 'they have started' : 'they have not started';
    note = `${mine}; ${theirs} · ${timeLeft(r.finish_by)}`;
  } else if (r.status === 'completed') note = r.me?.score !== null && r.me?.score !== undefined && r.them?.score !== null && r.them?.score !== undefined ? `${r.me.score} – ${r.them.score}` : r.decided_by === 'walkover' ? 'Not finished by both' : '';
  else note = STATUS_TEXT[r.status];
  return (
    <li className="card ch-item">
      <Link href={`/challenges/${r.id}`}>
        <div className="ch-item-main">
          <b>{testName(r)}</b>
          <span className="muted">{r.role === 'sent' ? 'You challenged ' : 'From '}{who}</span>
          <small className="muted">{note}</small>
        </div>
        <span className={`badge ${out === 'Won' ? 'ok' : out === 'Lost' ? 'bad' : r.status === 'pending' && r.role === 'received' ? 'open' : 'neutral'}`}>
          {out ?? (r.status === 'pending' && r.role === 'received' ? 'New' : STATUS_TEXT[r.status])}
        </span>
      </Link>
    </li>
  );
}
