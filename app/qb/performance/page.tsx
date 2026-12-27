import Link from 'next/link';
import { allRows, itemKey, paperLabel } from '@/lib/qb';
import { IMPORTANCE_LABEL, type Importance } from '@/lib/qbCore';
import { requireUser } from '@/lib/session';
import { createClient } from '@/lib/supabase/server';
import { StartForm } from '../QbClient';

export const metadata = { title: 'PYQ performance' };

type Tally = { right: number; tried: number };
const acc = (t: Tally) => (t.tried ? Math.round((t.right / t.tried) * 100) : 0);

// Only the PYQ Bank's own answers. The main dashboard, progress page and rankings never read these tables.
export default async function QbPerformancePage() {
  await requireUser();
  const supabase = createClient();
  const [{ data: ans }, { data: items }, { data: srcs }, { data: atts }, { count: bmCount }, { data: subs }, { data: tops }] = await Promise.all([
    allRows<{ source_id: string; qno: number; choice: string | null; is_correct: boolean | null }>((f, t) => supabase.from('qb_answers').select('source_id, qno, choice, is_correct')
      .not('choice', 'is', null).order('attempt_id').order('source_id').order('qno').range(f, t)).then((data) => ({ data })),
    allRows<{ source_id: string; qno: number; subject: string | null; topic: string | null; importance: string | null }>((f, t) => supabase.from('qb_items')
      .select('source_id, qno, subject, topic, importance').order('source_id').order('qno').range(f, t)).then((data) => ({ data })),
    supabase.from('qb_sources').select('id, title, exam_date, shift'),
    supabase.from('qb_attempts').select('id, title, status, score, correct, wrong, skipped, submitted_at').eq('status', 'submitted').order('submitted_at', { ascending: false }).limit(10),
    supabase.from('qb_bookmarks').select('qno', { count: 'exact', head: true }),
    supabase.from('subjects').select('slug, name_en'),
    supabase.from('topics').select('slug, name_en, subjects(slug)'),
  ]);
  const meta = new Map((items ?? []).map((i) => [itemKey(i.source_id, i.qno), i]));
  const src = new Map((srcs ?? []).map((s) => [s.id as string, s]));
  const subjName = new Map((subs ?? []).map((s) => [s.slug as string, s.name_en as string]));
  const topicName = new Map((tops ?? []).map((t) => [`${(t.subjects as unknown as { slug: string } | null)?.slug}/${t.slug}`, t.name_en as string]));

  const total: Tally = { right: 0, tried: 0 };
  const by = { subject: new Map<string, Tally>(), topic: new Map<string, Tally>(), paper: new Map<string, Tally>(), importance: new Map<string, Tally>() };
  const add = (m: Map<string, Tally>, k: string | null | undefined, right: boolean) => {
    if (!k) return;
    const t = m.get(k) ?? { right: 0, tried: 0 };
    t.tried++; if (right) t.right++;
    m.set(k, t);
  };
  for (const a of ans ?? []) {
    const right = !!a.is_correct;
    total.tried++; if (right) total.right++;
    const m = meta.get(itemKey(a.source_id, a.qno));
    add(by.subject, m?.subject, right);
    add(by.topic, m?.subject && m?.topic ? `${m.subject}/${m.topic}` : null, right);
    add(by.paper, a.source_id, right);
    add(by.importance, m?.importance, right);
  }
  const weak = [...by.topic.entries()].filter(([, t]) => t.tried >= 3 && acc(t) < 60).sort((a, b) => acc(a[1]) - acc(b[1])).slice(0, 6);

  const table = (title: string, m: Map<string, Tally>, label: (k: string) => string) => (
    <div className="card">
      <h2>{title}</h2>
      {m.size === 0 ? <p className="muted">Nothing yet.</p> : (
        <ul className="qb-perf">
          {[...m.entries()].sort((a, b) => b[1].tried - a[1].tried).map(([k, t]) => (
            <li key={k}>
              <span>{label(k)}</span>
              <span className="bar" aria-hidden="true"><span style={{ width: `${acc(t)}%` }} /></span>
              <small>{acc(t)}% of {t.tried}</small>
            </li>
          ))}
        </ul>
      )}
    </div>
  );

  return (
    <>
      <div className="page-head">
        <div><h1>PYQ performance</h1><div className="sub">Your results in the PYQ &amp; Question Bank only. Your other practice, Home figures and rankings are counted separately.</div></div>
        <Link className="btn ghost" href="/qb">Back to PYQ Bank</Link>
      </div>
      <div className="card qb-summary">
        <div><b>{total.tried}</b><span>attempted</span></div>
        <div><b>{total.right}</b><span>correct</span></div>
        <div><b>{total.tried - total.right}</b><span>wrong</span></div>
        <div><b>{acc(total)}%</b><span>accuracy</span></div>
        <div><b>{bmCount ?? 0}</b><span>bookmarked</span></div>
      </div>
      {weak.length > 0 && (
        <div className="card">
          <h2>Weak topics</h2>
          <p className="muted">Topics with at least 3 answers and under 60% right.</p>
          {weak.map(([k, t]) => (
            <div key={k} className="qb-row">
              <div><b>{topicName.get(k) ?? k}</b><small>{acc(t)}% of {t.tried}</small></div>
              <StartForm fields={{ subject: k.split('/')[0], topic: k.split('/')[1] }} label="Practise" />
            </div>
          ))}
        </div>
      )}
      <div className="qb-two">
        {table('By subject', by.subject, (k) => subjName.get(k) ?? k)}
        {table('By topic', by.topic, (k) => topicName.get(k) ?? k)}
        {table('By paper', by.paper, (k) => { const s = src.get(k); return s ? paperLabel(s) : k; })}
        {table('By importance', by.importance, (k) => IMPORTANCE_LABEL[k as Importance] ?? k)}
      </div>
      <div className="card">
        <h2>Recent tests</h2>
        {(atts ?? []).length === 0 ? <p className="muted">No tests yet.</p> : (
          <ul className="qb-recent">
            {(atts ?? []).map((a) => (
              <li key={a.id}><Link href={`/qb/test/${a.id}`}>{a.title}</Link> <small>score {Number(a.score)} · {a.correct} right, {a.wrong} wrong, {a.skipped} skipped · {a.submitted_at ? new Date(a.submitted_at).toLocaleDateString('en-IN') : ''}</small></li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
