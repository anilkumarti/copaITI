'use client';

import { useState } from 'react';

type Part = { title: string; text: string };

async function copy(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Older phones and some in-app browsers: copy through a hidden text box.
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch { ok = false; }
    ta.remove();
    return ok;
  }
}

/**
 * "Copy AI Review Prompt" and "Copy Weak Topics Prompt". The text is built on the server from the
 * submitted attempt; this only copies it. A long test comes as several parts so nothing is cut off.
 */
export default function AiReviewPrompt({ parts, weak, compact = false }: { parts: Part[]; weak: string; compact?: boolean }) {
  const [done, setDone] = useState<string | null>(null);
  const [shown, setShown] = useState<string | null>(null);

  async function go(id: string, text: string) {
    const ok = await copy(text);
    setDone(ok ? id : null);
    setShown(ok ? null : text);
  }

  const many = parts.length > 1;
  return (
    <div className={compact ? 'ai-prompt compact' : 'card ai-prompt'}>
      {!compact && (
        <div className="card-head">
          <h2>Revision notes from any AI</h2>
          <span className="hint">Paste into ChatGPT, Claude or Gemini</span>
        </div>
      )}
      {!compact && (
        <p className="muted">
          Copies your real result with every wrong, guessed and skipped question in full: the question, all options, your answer, the right answer and the explanation.
          The AI then writes notes on the concepts behind your mistakes and new practice questions.
        </p>
      )}
      <div className="ai-prompt-actions">
        {parts.map((p, i) => (
          <button key={i} type="button" className={`btn ${i === 0 ? '' : 'secondary'}`} onClick={() => go(`p${i}`, p.text)}>
            {done === `p${i}` ? 'Copied ✓' : many ? `Copy AI Review Prompt · part ${i + 1} of ${parts.length}` : 'Copy AI Review Prompt'}
          </button>
        ))}
        <button type="button" className="btn secondary" onClick={() => go('weak', weak)}>
          {done === 'weak' ? 'Copied ✓' : 'Copy Weak Topics Prompt'}
        </button>
      </div>
      {many && (
        <p className="muted" style={{ fontSize: '0.85rem' }}>
          This test has many questions to review, so the prompt is in {parts.length} parts by topic. Paste each part into a new chat:{' '}
          {parts.map((p) => p.title.replace(/^Part \d+ of \d+: /, '')).join(' · ')}
        </p>
      )}
      <p role="status" className="muted" style={{ fontSize: '0.85rem' }} aria-live="polite">
        {done ? 'Copied. Open your AI app, paste it and send.' : ''}
      </p>
      {shown && (
        <label className="qb-field">
          Copying is blocked here. Select all of this text and copy it yourself:
          <textarea className="input" rows={8} readOnly value={shown} onFocus={(e) => e.currentTarget.select()} />
        </label>
      )}
    </div>
  );
}
