import Link from 'next/link';
import { notFound } from 'next/navigation';
import { formatDate, formatDateTime } from '@/lib/format';
import { createClient } from '@/lib/supabase/server';
import { mins } from '@/lib/leaderboard';

type Detail = {
  profile: { name: string; email: string | null; guest: boolean; joined: string; last_sign_in: string | null; target_date: string | null; daily_goal: number | null } | null;
  streak: { current: number; best: number } | null;
  totals: { answered: number; correct: number };
  tests: number;
  time_sec: number;
  topics: { subject: string; track: string; topic: string; attempted: number; correct: number; seen: number; available: number }[];
  recent: { mode: string; track: string; score: number | null; max: number | null; accuracy: number | null; at: string; title: string; correct: number | null; incorrect: number | null; skipped: number | null; secs: number | null }[];
  days: string[];
  syllabus: { done: number; total: number; minutes: number };
};

const WEAK = 80;
const MIN = 10;
const pct = (c: number, n: number) => (n > 0 ? Math.round((100 * c) / n) : null);

export default async function StudentDetailPage(props: { params: Promise<{ userId: string }> }) {
  const params = await props.params;
  if (!/^[0-9a-f-]{36}$/i.test(params.userId)) notFound();
  const { data, error } = await createClient().rpc('admin_student_detail', { p_user: params.userId });
  if (error) return <div className="notice error">Could not load: {error.message}</div>;
  const d = data as Detail | null;
  if (!d?.profile) notFound();
  const overall = pct(d.totals.correct, d.totals.answered);
  const weak = d.topics.filter((t) => t.attempted >= MIN && (pct(t.correct, t.attempted) ?? 100) < WEAK);
  const bySubject = new Map<string, Detail['topics']>();
  for (const t of d.topics) bySubject.set(t.subject, [...(bySubject.get(t.subject) ?? []), t]);
  const daySet = new Set(d.days);
  const last60 = Array.from({ length: 60 }, (_, i) => {
    const dt = new Date(Date.now() - (59 - i) * 864e5);
    return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(dt);
  });
  return (
    <>
      <div className="page-head">
        <div>
          <div className="muted" style={{ fontSize: '0.85rem', marginBottom: 4 }}><Link href="/admin/leaderboard">Students</Link> / {d.profile.name}</div>
          <h1>{d.profile.name}</h1>
          <div className="sub">{d.profile.email ?? 'Guest session'} · joined {formatDate(d.profile.joined)}{d.profile.last_sign_in ? ` · last sign-in ${formatDateTime(d.profile.last_sign_in)}` : ''}{d.profile.target_date ? ` · exam on ${formatDate(d.profile.target_date)}` : ''}</div>
        </div>
      </div>

      <div className="grid">
        <div className="card stat"><div className="label">Questions answered</div><div className="value">{d.totals.answered}</div></div>
        <div className="card stat success"><div className="label">Accuracy</div><div className="value">{overall !== null ? `${overall}%` : '–'}</div></div>
        <div className="card stat"><div className="label">Tests submitted</div><div className="value">{d.tests}</div></div>
        <div className="card stat"><div className="label">Time practised</div><div className="value">{d.time_sec ? mins(d.time_sec) : '–'}</div></div>
        <div className="card stat warn"><div className="label">Streak</div><div className="value">{d.streak?.current ?? 0}<span className="muted" style={{ fontSize: '1rem' }}> best {d.streak?.best ?? 0}</span></div></div>
        <div className="card stat"><div className="label">Active days (60d)</div><div className="value">{d.days.length}</div></div>
        <div className="card stat"><div className="label">Syllabus done</div><div className="value">{d.syllabus.done}<span className="muted" style={{ fontSize: '1rem' }}> / {d.syllabus.total}</span></div></div>
        <div className="card stat"><div className="label">Study time logged</div><div className="value">{d.syllabus.minutes ? mins(d.syllabus.minutes * 60) : '–'}</div></div>
      </div>

      <div className="card">
        <div className="card-head"><h2>Activity, last 60 days</h2><span className="hint">{d.days.length} days practised</span></div>
        <div className="lb-days" role="img" aria-label={`${d.days.length} days practised in the last 60`}>
          {last60.map((day) => <span key={day} title={day} className={daySet.has(day) ? 'on' : ''} />)}
        </div>
      </div>

      {weak.length > 0 && (
        <div className="card">
          <div className="card-head"><h2>Weak topics</h2><span className="hint">Under {WEAK}% with {MIN}+ answered</span></div>
          <ul className="lb-weak">{weak.map((t) => <li key={t.topic}><b>{t.topic}</b> <span className="muted">· {t.subject} · {pct(t.correct, t.attempted)}% over {t.attempted}</span></li>)}</ul>
        </div>
      )}

      <div className="card">
        <div className="card-head"><h2>Subjects and topics</h2><span className="hint">Only topics they have attempted</span></div>
        {d.topics.length === 0 ? <div className="empty">Nothing attempted yet.</div> : (
          <table>
            <thead><tr><th>Subject</th><th>Topic</th><th>Attempted</th><th>Correct</th><th>Accuracy</th><th>Seen</th></tr></thead>
            <tbody>
              {[...bySubject.entries()].flatMap(([subject, ts]) => ts.map((t, i) => {
                const p = pct(t.correct, t.attempted);
                return (
                  <tr key={`${subject}-${t.topic}`}>
                    <td data-label="Subject">{i === 0 ? <b>{subject}</b> : ''}</td>
                    <td data-label="Topic">{t.topic}</td>
                    <td data-label="Attempted">{t.attempted}</td>
                    <td data-label="Correct">{t.correct}</td>
                    <td data-label="Accuracy">{p}%{t.attempted < MIN ? <span className="muted"> (few)</span> : ''}</td>
                    <td data-label="Seen">{t.seen} / {t.available}</td>
                  </tr>
                );
              }))}
            </tbody>
          </table>
        )}
      </div>

      <div className="card">
        <div className="card-head"><h2>Recent tests</h2><span className="hint">Last 20</span></div>
        {d.recent.length === 0 ? <div className="empty">No submitted tests.</div> : (
          <table>
            <thead><tr><th>Date</th><th>Test</th><th>Mode</th><th>Score</th><th>Right / wrong / skipped</th><th>Time</th></tr></thead>
            <tbody>
              {d.recent.map((r, i) => (
                <tr key={i}>
                  <td data-label="Date">{formatDateTime(r.at)}</td>
                  <td data-label="Test">{r.title}</td>
                  <td data-label="Mode"><span className={`badge ${r.mode === 'exam' ? 'exam' : 'practice'}`}>{r.mode === 'exam' ? 'Exam' : 'Practice'}</span></td>
                  <td data-label="Score"><b>{r.score}</b> / {r.max}{r.accuracy !== null ? ` · ${r.accuracy}%` : ''}</td>
                  <td data-label="Breakdown">{r.correct ?? 0} / {r.incorrect ?? 0} / {r.skipped ?? 0}</td>
                  <td data-label="Time">{r.secs ? mins(r.secs) : '–'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
