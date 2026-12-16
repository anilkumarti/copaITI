'use client';

import { useState, useTransition } from 'react';
import { reportQuestion } from '@/app/actions';
import { REPORT_REASONS } from '@/lib/reports';

// "Something wrong with this question?": sends a report to the admins.
export default function ReportQuestion({ attemptId, position }: { attemptId: string; position: number }) {
  const [open, setOpen] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  if (done) return <span className="muted" role="status" style={{ fontSize: '0.85rem' }}>Thanks. We will check this question.</span>;
  if (!open) return <button type="button" className="star-btn" onClick={() => setOpen(true)}>Report a problem</button>;
  return (
    <form
      className="report-form"
      onSubmit={(e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        start(async () => {
          const res = await reportQuestion(attemptId, position, String(f.get('reason')), String(f.get('note') ?? ''));
          if (res.ok) setDone(true);
          else setError(res.error ?? 'Could not send the report. Try again.');
        });
      }}
    >
      <label className="field">
        What is wrong?
        <select name="reason" defaultValue="wrong_answer">
          {Object.entries(REPORT_REASONS).map(([k, label]) => <option key={k} value={k}>{label}</option>)}
        </select>
      </label>
      <label className="field">
        Details (optional)
        <input name="note" maxLength={300} placeholder="For example: the answer should be C" />
      </label>
      <div className="form-row">
        <button className="btn" disabled={pending}>{pending ? 'Sending…' : 'Send report'}</button>
        <button type="button" className="btn secondary" onClick={() => setOpen(false)}>Cancel</button>
      </div>
      {error && <p className="error" role="alert">{error}</p>}
    </form>
  );
}
