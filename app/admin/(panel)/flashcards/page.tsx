import Link from 'next/link';
import SubmitButton from '@/components/SubmitButton';
import { createClient } from '@/lib/supabase/server';
import { draftCards, publishDrafts, saveCard } from '../../contentActions';

export const metadata = { title: 'Flashcards' };

type Card = { id: string; front_en: string; back_en: string; front_hi: string | null; back_hi: string | null; hi_status: string; status: string };

// One shared set of cards per topic. Students see published cards only.
export default async function AdminFlashcardsPage(props: { searchParams: Promise<{ topic?: string; ok?: string; error?: string }> }) {
  const sp = await props.searchParams;
  const supabase = createClient();
  const [{ data: subjects }, { data: topics }] = await Promise.all([
    supabase.from('subjects').select('id, name_en').order('track', { ascending: false }).order('sort_order'),
    supabase.from('topics').select('id, subject_id, name_en').order('sort_order'),
  ]);
  const topic = (topics ?? []).find((t) => t.id === sp.topic) ?? (topics ?? []).find((t) => t.subject_id === subjects?.[0]?.id);
  const { data } = topic
    ? await supabase.from('flashcards').select('id, front_en, back_en, front_hi, back_hi, hi_status, status').eq('topic_id', topic.id).order('sort_order').order('created_at')
    : { data: [] };
  const all = (data ?? []) as Card[];
  const cards = [...all].sort((a, b) => Number(b.status === 'draft') - Number(a.status === 'draft'));
  const drafts = cards.filter((c) => c.status === 'draft').length;
  if (!topic) return <div className="card empty">Add topics first.</div>;

  return (
    <>
      <div className="page-head"><div><h1>Flashcards</h1><div className="sub">The same cards for every student. Correct one here and everyone gets the fix.</div></div></div>
      {sp.ok && <div className="notice ok">{sp.ok}</div>}
      {sp.error && <div className="notice error">{sp.error}</div>}
      <form action="/admin/flashcards" className="form-row" style={{ marginBottom: 14 }}>
        <select name="topic" defaultValue={topic.id} aria-label="Topic">
          {(subjects ?? []).map((s) => <optgroup key={s.id} label={s.name_en}>{(topics ?? []).filter((t) => t.subject_id === s.id).map((t) => <option key={t.id} value={t.id}>{t.name_en}</option>)}</optgroup>)}
        </select>
        <button className="btn secondary">Open</button>
      </form>

      <div className="card">
        <div className="card-head"><h2>{topic.name_en}</h2><span className="hint">{cards.length - drafts} published, {drafts} drafts · <Link href={`/flashcards/${topic.id}`}>See as a student</Link></span></div>
        <div className="form-row">
          <form action={draftCards}><input type="hidden" name="topic" value={topic.id} /><SubmitButton className="btn secondary" pendingText="Writing…">Draft more from the note with AI</SubmitButton></form>
          {drafts > 0 && <form action={publishDrafts}><input type="hidden" name="topic" value={topic.id} /><SubmitButton className="btn" pendingText="Publishing…">Publish {drafts} {drafts === 1 ? 'draft' : 'drafts'}</SubmitButton></form>}
        </div>
      </div>
      <details className="card"><summary><b>Add a card</b></summary><CardForm topic={topic.id} /></details>
      {cards.map((c) => (
        <details key={c.id} className="card" style={{ marginBottom: 8 }}>
          <summary><b>{c.front_en}</b> <span className="muted">{c.back_en}</span> {c.status === 'draft' && <span className="badge open">Draft</span>}</summary>
          <CardForm topic={topic.id} card={c} />
        </details>
      ))}
    </>
  );
}

function CardForm({ topic, card }: { topic: string; card?: Card }) {
  return (
    <form action={saveCard} className="hi-edit" style={{ marginTop: 12 }}>
      <input type="hidden" name="topic" value={topic} />
      {card && <input type="hidden" name="id" value={card.id} />}
      <label className="field">Front<input name="front" required minLength={2} maxLength={300} defaultValue={card?.front_en} /></label>
      <label className="field">Back<textarea name="back" required maxLength={500} rows={2} defaultValue={card?.back_en} /></label>
      <label className="field">Front in Hindi<input name="front_hi" lang="hi" maxLength={300} defaultValue={card?.front_hi ?? ''} /></label>
      <label className="field">Back in Hindi<textarea name="back_hi" lang="hi" maxLength={500} rows={2} defaultValue={card?.back_hi ?? ''} /></label>
      <label className="check"><input type="checkbox" name="hi_ok" defaultChecked={card?.hi_status === 'approved'} /> I checked the Hindi</label>
      <label className="check"><input type="checkbox" name="publish" defaultChecked={card ? card.status === 'published' : true} /> Show to students</label>
      <div><SubmitButton className="btn" pendingText="Saving…">Save card</SubmitButton></div>
    </form>
  );
}
