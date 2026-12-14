import Link from 'next/link';
import { formatDate } from '@/lib/format';
import { createClient } from '@/lib/supabase/server';
import { MIN_RANKED, daysAgo, parseFilters, type LbRow } from '@/lib/leaderboard';

type SP = { range?: string; track?: string; guests?: string; admins?: string; q?: string; quiet?: string };

export default async function LeaderboardPage(props: { searchParams: Promise<SP> }) {
  const searchParams = await props.searchParams;
  const f = parseFilters(searchParams);
  const supabase = createClient();
  const [{ data, error }, { data: everyone }, { data: nonAdmins }] = await Promise.all([
    supabase.rpc('admin_leaderboard', { p_days: f.days, p_track: f.track, p_include_guests: f.guests, p_include_admins: f.admins }),
    supabase.rpc('admin_leaderboard', { p_days: null, p_track: null, p_include_guests: true, p_include_admins: true }),
    supabase.rpc('admin_leaderboard', { p_days: null, p_track: null, p_include_guests: true, p_include_admins: false }),
  ]);
  const adminCount = ((everyone ?? []) as unknown[]).length - ((nonAdmins ?? []) as unknown[]).length;
  const people = (everyone ?? []) as (LbRow & { is_admin?: boolean })[];
  const guestCount = people.filter((r) => r.is_guest).length;
  const guestActive = people.filter((r) => r.is_guest && r.answered > 0).length;
  const all = ((data ?? []) as LbRow[]).filter((r) => !f.q || r.name.toLowerCase().includes(f.q) || r.email.toLowerCase().includes(f.q));
  const ranked = all.filter((r) => r.answered >= MIN_RANKED).sort((a, b) => (b.accuracy ?? 0) - (a.accuracy ?? 0) || b.answered - a.answered);
  const few = all.filter((r) => r.answered > 0 && r.answered < MIN_RANKED).sort((a, b) => b.answered - a.answered);
  const none = all.filter((r) => r.answered === 0);
  // Gone quiet: practised in this view, but not in the last N days.
  const quiet = all.filter((r) => r.answered > 0 && (daysAgo(r.last_active) ?? 999) >= f.quiet).sort((a, b) => (daysAgo(a.last_active) ?? 999) - (daysAgo(b.last_active) ?? 999));
  const qs = (over: Partial<SP>) => {
    const p = new URLSearchParams();
    const m = { range: searchParams.range, track: searchParams.track, guests: searchParams.guests, admins: searchParams.admins, q: searchParams.q, ...over };
    for (const [k, v] of Object.entries(m)) if (v) p.set(k, v);
    const s = p.toString();
    return s ? `?${s}` : '';
  };
  const chip = (label: string, on: boolean, href: string) => (
    <Link href={`/admin/leaderboard${href}`} className={`chip${on ? ' on' : ''}`} aria-current={on ? 'true' : undefined}>{label}</Link>
  );
  const row = (r: LbRow, rank?: number) => (
    <tr key={r.user_id}>
      <td data-label="#">{rank ?? '–'}</td>
      <td data-label="Student"><Link href={`/admin/leaderboard/${r.user_id}`}><b>{r.name}</b></Link><div className="muted" style={{ fontSize: '0.8rem' }}>{r.email || 'Guest'}</div></td>
      <td data-label="Answered">{r.answered}</td>
      <td data-label="Accuracy">{r.accuracy !== null ? <b>{r.accuracy}%</b> : '–'}</td>
      <td data-label="Tests">{r.tests}</td>
      <td data-label="Best">{r.best_pct !== null ? `${r.best_pct}%` : '–'}</td>
      <td data-label="Avg time">{r.avg_sec ? `${r.avg_sec}s` : '–'}</td>
      <td data-label="Streak">{r.streak || '–'}</td>
      <td data-label="Last active">{r.last_active ? formatDate(r.last_active) : '–'}</td>
    </tr>
  );
  const head = (
    <thead><tr><th>#</th><th>Student</th><th>Answered</th><th>Accuracy</th><th>Tests</th><th>Best</th><th>Avg time</th><th>Streak</th><th>Last active</th></tr></thead>
  );
  return (
    <>
      <div className="page-head">
        <div>
          <h1>Students</h1>
          <div className="sub">Leaderboard and performance. Students need {MIN_RANKED}+ answered questions to be ranked, so one lucky answer cannot top the list.</div>
        </div>
        <a className="btn secondary" href={`/admin/leaderboard/export${qs({})}`}>Download CSV</a>
      </div>
      {error && <div className="notice error">Could not load: {error.message}</div>}

      <div className="card">
        <div className="chips" role="group" aria-label="Filters">
          {chip('All time', !f.days, qs({ range: undefined }))}
          {chip('Last 30 days', f.days === 30, qs({ range: '30' }))}
          {chip('Last 7 days', f.days === 7, qs({ range: '7' }))}
          <span className="chip-gap" />
          {chip('Both tracks', !f.track, qs({ track: undefined }))}
          {chip('Trade', f.track === 'trade', qs({ track: 'trade' }))}
          {chip('Non-trade', f.track === 'non_trade', qs({ track: 'non_trade' }))}
          <span className="chip-gap" />
          {chip(f.guests ? 'Guests shown' : `Guests hidden (${guestCount}${guestActive ? `, ${guestActive} active` : ''})`, f.guests, qs({ guests: f.guests ? undefined : '1' }))}
          {chip(f.admins ? 'Admins shown' : `Admins hidden (${adminCount})`, f.admins, qs({ admins: f.admins ? undefined : '1' }))}
        </div>
        <form method="get" className="lb-search">
          <input type="search" name="q" defaultValue={searchParams.q ?? ''} placeholder="Search name or email" aria-label="Search students" />
          {searchParams.range && <input type="hidden" name="range" value={searchParams.range} />}
          {searchParams.track && <input type="hidden" name="track" value={searchParams.track} />}
          {searchParams.guests && <input type="hidden" name="guests" value={searchParams.guests} />}
          {searchParams.admins && <input type="hidden" name="admins" value={searchParams.admins} />}
          <button className="btn secondary" type="submit">Search</button>
        </form>
      </div>

      <div className="card">
        <div className="card-head"><h2>Leaderboard</h2><span className="hint">{ranked.length} ranked · {all.length} students</span></div>
        {ranked.length === 0 ? (
          <div className="empty">No student has answered {MIN_RANKED} questions in this view yet.</div>
        ) : (
          <table>{head}<tbody>{ranked.map((r, i) => row(r, i + 1))}</tbody></table>
        )}
      </div>

      {few.length > 0 && (
        <div className="card">
          <div className="card-head"><h2>Not enough data yet</h2><span className="hint">Under {MIN_RANKED} answered</span></div>
          <table>{head}<tbody>{few.map((r) => row(r))}</tbody></table>
        </div>
      )}

      <div className="card">
        <div className="card-head">
          <h2>Gone quiet</h2>
          <span className="hint">
            Practised before, nothing for {f.quiet}+ days ·{' '}
            {[3, 5, 7, 14].map((n) => <Link key={n} href={`/admin/leaderboard${qs({})}${qs({}) ? '&' : '?'}quiet=${n}`} style={{ marginLeft: 6, fontWeight: n === f.quiet ? 700 : 400 }}>{n}d</Link>)}
          </span>
        </div>
        {quiet.length === 0 ? (
          <div className="empty">Everyone who has practised was active in the last {f.quiet} days.</div>
        ) : (
          <table>{head}<tbody>{quiet.map((r) => row(r))}</tbody></table>
        )}
      </div>

      {all.length === none.length && (
        <div className="notice info">
          Nobody in this view has answered a question yet. Admin accounts{f.admins ? '' : ' (including yours)'} and guest sessions are {f.admins && f.guests ? 'shown' : 'hidden by default'}. Use the <b>Admins hidden</b> or <b>Guests hidden</b> buttons above to include them.
        </div>
      )}
      {none.length > 0 && all.length !== none.length && <div className="muted" style={{ margin: '8px 4px 24px' }}>{none.length} {none.length === 1 ? 'student has' : 'students have'} no answers in this view yet.</div>}
    </>
  );
}
