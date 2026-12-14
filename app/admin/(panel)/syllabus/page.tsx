import SubmitButton from '@/components/SubmitButton';
import { createClient } from '@/lib/supabase/server';
import { addSyllabusItem, deleteSyllabusItem, moveSyllabusItem, updateSyllabusItem } from '../../syllabusActions';

type Imp = 'high' | 'medium' | 'low';
const ImpSelect = ({ value }: { value: Imp }) => (
  <select name="importance" defaultValue={value} aria-label="Importance">
    <option value="high">High</option><option value="medium">Medium</option><option value="low">Low</option>
  </select>
);
const Move = ({ kind, id }: { kind: string; id: string }) => (
  <span className="adm-move">
    {(['up', 'down'] as const).map((d) => (
      <form action={moveSyllabusItem} key={d}>
        <input type="hidden" name="kind" value={kind} /><input type="hidden" name="id" value={id} /><input type="hidden" name="dir" value={d} />
        <button type="submit" className="btn secondary" aria-label={`Move ${d}`}>{d === 'up' ? '↑' : '↓'}</button>
      </form>
    ))}
  </span>
);
const Del = ({ kind, id }: { kind: string; id: string }) => (
  <form action={deleteSyllabusItem}>
    <input type="hidden" name="kind" value={kind} /><input type="hidden" name="id" value={id} />
    <button type="submit" className="btn danger">Delete</button>
  </form>
);
const AddForm = ({ kind, parent, label, track, withMinutes }: { kind: string; parent?: string; label: string; track?: string; withMinutes?: boolean }) => (
  <form action={addSyllabusItem} className="adm-row">
    <input type="hidden" name="kind" value={kind} />
    {parent && <input type="hidden" name="parent" value={parent} />}
    {track && <input type="hidden" name="track" value={track} />}
    <input name="name" placeholder={label} required minLength={2} maxLength={160} style={{ flex: 1, minWidth: 160 }} />
    {withMinutes && <input name="minutes" type="number" min={0} max={2400} defaultValue={60} aria-label="Minutes" style={{ width: 90 }} />}
    <SubmitButton pendingText="Adding…">Add</SubmitButton>
  </form>
);

function Item({ kind, id, name, importance, source, minutes }: { kind: string; id: string; name: string; importance: Imp; source: string; minutes?: number }) {
  return (
    <div className="adm-item">
      <form action={updateSyllabusItem} className="adm-row">
        <input type="hidden" name="kind" value={kind} /><input type="hidden" name="id" value={id} />
        <input name="name" defaultValue={name} required minLength={2} maxLength={160} style={{ flex: 1, minWidth: 160 }} aria-label="Name" />
        <ImpSelect value={importance} />
        {minutes !== undefined && <input name="minutes" type="number" min={0} max={2400} defaultValue={minutes} aria-label="Estimated minutes" style={{ width: 90 }} />}
        <select name="source" defaultValue={source} aria-label="Source"><option value="estimated">Estimated by us</option><option value="official">Official</option></select>
        <SubmitButton pendingText="Saving…">Save</SubmitButton>
      </form>
      <div className="adm-row"><Move kind={kind} id={id} /><Del kind={kind} id={id} /></div>
    </div>
  );
}

export default async function AdminSyllabusPage(props: { searchParams: Promise<{ error?: string }> }) {
  const searchParams = await props.searchParams;
  const supabase = createClient();
  const [{ data: subjects }, { data: topics }, { data: subs }] = await Promise.all([
    supabase.from('subjects').select('id, track, name_en, importance, source, sort_order').order('sort_order'),
    supabase.from('topics').select('id, subject_id, name_en, importance, source, sort_order').order('sort_order'),
    supabase.from('syllabus_subtopics').select('id, topic_id, name_en, importance, est_minutes, source, sort_order').order('sort_order'),
  ]);
  const groups = [['trade', 'Trade (COPA)'], ['non_trade', 'Non-trade']] as const;
  return (
    <>
      <div className="page-head">
        <div>
          <h1>Syllabus</h1>
          <div className="sub">Edit what students see on the Syllabus page. Set <b>Source</b> to Official only for items taken from the official notification; everything else shows as &quot;Estimated by us – not official&quot;. Deleting a subject or topic that still has questions is blocked.</div>
        </div>
      </div>
      {searchParams.error && <div className="notice error">{searchParams.error}</div>}
      {groups.map(([track, label]) => (
        <div key={track}>
          <h2 style={{ margin: '18px 0 10px' }}>{label}</h2>
          {(subjects ?? []).filter((s) => s.track === track).map((s) => (
            <details className="card" key={s.id} style={{ marginBottom: 10 }}>
              <summary><b>{s.name_en}</b> <span className="muted">· {(topics ?? []).filter((t) => t.subject_id === s.id).length} topics</span></summary>
              <div style={{ marginTop: 12, display: 'grid', gap: 10 }}>
                <Item kind="subject" id={s.id} name={s.name_en} importance={s.importance as Imp} source={s.source} />
                {(topics ?? []).filter((t) => t.subject_id === s.id).map((t) => (
                  <details key={t.id} className="adm-topic">
                    <summary><b>{t.name_en}</b> <span className="muted">· {(subs ?? []).filter((x) => x.topic_id === t.id).length} subtopics</span></summary>
                    <div style={{ display: 'grid', gap: 10, marginTop: 10 }}>
                      <Item kind="topic" id={t.id} name={t.name_en} importance={t.importance as Imp} source={t.source} />
                      {(subs ?? []).filter((x) => x.topic_id === t.id).map((x) => (
                        <Item key={x.id} kind="subtopic" id={x.id} name={x.name_en} importance={x.importance as Imp} source={x.source} minutes={x.est_minutes} />
                      ))}
                      <AddForm kind="subtopic" parent={t.id} label="New subtopic" withMinutes />
                    </div>
                  </details>
                ))}
                <AddForm kind="topic" parent={s.id} label="New topic in this subject" />
              </div>
            </details>
          ))}
          <div className="card"><AddForm kind="subject" track={track} label={`New ${label} subject`} /></div>
        </div>
      ))}
    </>
  );
}
