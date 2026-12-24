import Link from 'next/link';
import { isOptional } from '@/lib/examWeights';
import { asLang, biText } from '@/lib/lang';
import { getTopics } from '@/lib/overview';
import { getProfile, requireUser } from '@/lib/session';
import { evidenceMap, subjectExpected } from '@/lib/subjectExpected';
import { hubRows, hubSummary, HUB_FEW, type HubRow } from '@/lib/subjectsHub';
import { createClient } from '@/lib/supabase/server';
import { Meter } from './[subject]/charts';
import './performance.css';

export const metadata = { title: 'Performance by subject' };

const STATUS: Record<HubRow['status'], { label: string; tone: string }> = {
  strong: { label: 'Strong', tone: 'good' }, average: { label: 'Average', tone: 'mid' }, weak: { label: 'Weak', tone: 'bad' }, new: { label: 'Too few answers', tone: '' },
};

export default async function PerformanceHub() {
  await requireUser();
  const [topics, profile, { data: evidence }] = await Promise.all([getTopics(), getProfile(), createClient().rpc('forecast_data')]);
  const language = asLang(profile?.language);
  const ev = evidenceMap(evidence);

  const bySubject = new Map<string, { id: string; slug: string; name_en: string; topics: { id: string; slug: string; name_en: string }[] }>();
  for (const t of topics) {
    const s = bySubject.get(t.subject_slug) ?? { id: t.subject_id, slug: t.subject_slug, name_en: t.subject_en, topics: [] };
    s.topics.push({ id: t.topic_id, slug: t.topic_slug, name_en: t.name_en });
    bySubject.set(t.subject_slug, s);
  }
  const rows = hubRows(topics, (slug) => {
    const s = bySubject.get(slug);
    return s ? subjectExpected(s, s.topics, ev) : null;
  }, isOptional);
  const sum = hubSummary(rows);
  const name = (r: HubRow) => biText(r.name_en, r.name_hi, language);

  return (
    <div className="pf">
      <div className="page-head">
        <div>
          <div className="crumbs"><Link href="/progress">Progress</Link> › Performance</div>
          <h1>Performance by subject</h1>
          <div className="sub">Every subject in one place. Open one to see its topics, weak areas, mistakes to fix and an AI study plan.</div>
        </div>
      </div>

      <div className="grid pf-grid">
        <div className="card stat"><div className="label">Question bank covered</div><div className="value">{sum.coverage}%</div><Meter value={sum.coverage} /><div className="stat-sub">{sum.seen} of {sum.available} questions answered at least once · {sum.never} never attempted</div></div>
        <div className="card stat"><div className="label">Subjects practised</div><div className="value">{sum.practised} <small className="muted">of {sum.subjects}</small></div><div className="stat-sub">{sum.subjects - sum.practised > 0 ? `${sum.subjects - sum.practised} not started yet` : 'Every subject started'}</div></div>
        <div className="card stat"><div className="label">Most marks to win</div><div className="value pf-stat-name">{sum.gain && sum.gain.toGain >= 0.5 ? name(sum.gain) : '–'}</div><div className="stat-sub">{sum.gain && sum.gain.toGain >= 0.5 ? `About ${sum.gain.toGain} more marks possible here` : 'Practise more to see this'}</div></div>
        <div className="card stat"><div className="label">Weakest subject</div><div className="value pf-stat-name">{sum.weakest ? name(sum.weakest) : '–'}</div><div className="stat-sub">{sum.weakest ? `${sum.weakest.accuracy}% right over ${sum.weakest.answered} answers` : `Needs ${HUB_FEW}+ answers in a subject`}</div></div>
      </div>

      {(['trade', 'non_trade'] as const).map((track) => {
        const list = rows.filter((r) => r.track === track);
        if (list.length === 0) return null;
        return (
          <section className="card" key={track} aria-labelledby={`hub-${track}`}>
            <div className="card-head"><h2 id={`hub-${track}`}>{track === 'trade' ? 'Trade (75 questions)' : 'General (25 questions)'}</h2><span className="hint">Most marks still to win first</span></div>
            <div className="pf-table pf-hub"><table>
              <thead>
                <tr><th>Subject</th><th>Expected in exam</th><th>Accuracy</th><th>Bank covered</th><th className="n">Weak topics</th><th>Status</th></tr>
              </thead>
              <tbody>
                {list.map((r) => (
                  <tr key={r.id}>
                    <td data-label="" className="pf-name"><Link href={`/performance/${r.slug}`}><b>{name(r)}</b></Link>{r.untouched > 0 && <small className="muted pf-hub-sub">{r.untouched} of {r.topics} topics not started</small>}</td>
                    <td data-label="Expected">{r.expected ? <span><b>≈{r.expected.got}</b> <span className="muted">of ≈{r.expected.max}</span></span> : <span className="muted">–</span>}</td>
                    <td data-label="Accuracy" className="pf-acc">{r.accuracy === null ? <span className="muted">–</span> : <><Meter value={r.accuracy} tone={STATUS[r.status].tone} /> {r.accuracy}%</>}</td>
                    <td data-label="Covered">{r.coverage === null ? '–' : <span title={`${r.seen} of ${r.available} questions answered`}>{r.seen}/{r.available} <span className="muted">({r.coverage}%)</span></span>}</td>
                    <td data-label="Weak topics" className="n">{r.weak || '–'}</td>
                    <td data-label="Status"><span className={`chip ${STATUS[r.status].tone}`}>{STATUS[r.status].label}</span></td>
                  </tr>
                ))}
              </tbody>
            </table></div>
          </section>
        );
      })}

      <p className="muted pf-small">
        Expected marks use the same method as the Score forecast on <Link href="/dashboard">Home</Link>, worked out for each subject on its own, from practice only.
        Accuracy counts every answer, repeats included. A topic is weak below 60% right with 10 or more answers.
      </p>
    </div>
  );
}
