'use client';

import { useFormState, useFormStatus } from 'react-dom';
import { NOTE_LEVELS } from '@/lib/notes';
import type { FormState } from './actions';

function Submit({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return <button type="submit" className="btn" disabled={pending}>{pending ? 'Saving…' : label}</button>;
}

export default function NoteForm({
  action,
  topicId,
  noteId,
  initial,
  submitLabel,
  authorName,
}: {
  action: (prev: FormState, formData: FormData) => Promise<FormState>;
  topicId: string;
  noteId?: string;
  initial?: { title: string; body: string; difficulty: number };
  submitLabel: string;
  authorName: string;
}) {
  const [state, formAction] = useFormState(action, {} as FormState);
  return (
    <form action={formAction} style={{ display: 'grid', gap: 14, maxWidth: 760 }}>
      <input type="hidden" name="topic_id" value={topicId} />
      {noteId && <input type="hidden" name="id" value={noteId} />}
      <label className="field">
        Title
        <input name="title" required minLength={3} maxLength={120} defaultValue={initial?.title} placeholder="e.g. IP addressing: classes and ranges" />
      </label>
      <label className="field">
        Difficulty of this topic
        <select name="difficulty" defaultValue={initial?.difficulty ?? 2}>
          {NOTE_LEVELS.map((l) => <option key={l.value} value={l.value}>{l.label}</option>)}
        </select>
      </label>
      <label className="field">
        Notes
        <textarea name="body" required minLength={20} maxLength={20000} rows={16} defaultValue={initial?.body} placeholder={'## Key points\n- **Term**: short definition\n\n| Item | Detail |\n| --- | --- |\n| A | B |'} />
      </label>
      <div className="muted" style={{ fontSize: '0.84rem' }}>
        Formatting: <code>## Heading</code>, <code>- bullet</code>, <code>1. numbered</code>, <code>**bold**</code> and simple <code>| tables |</code>. Plain text only; HTML is not shown.
        Your name, <b>{authorName}</b>, appears on this note.
      </div>
      {state.error && <div className="notice error" style={{ margin: 0 }}>{state.error}</div>}
      <div><Submit label={submitLabel} /></div>
    </form>
  );
}
