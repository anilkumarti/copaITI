'use client';

import { useState } from 'react';
import { quickFix, type QuickFix } from '@/app/result/[attemptId]/quickFixActions';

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
 * "Copy AI Review Prompt", "Copy Weak Topics Prompt" and "Copy Short Answer Prompt". The text is built on the server from the
 * submitted attempt; this only copies it. A long test comes as several parts so nothing is cut off.
 */
export default function AiReviewPrompt({ parts, weak, short, compact = false, attemptId }: { parts: Part[]; weak: string; short?: string; compact?: boolean; attemptId?: string }) {
  const [done, setDone] = useState<string | null>(null);
  const [shown, setShown] = useState<string | null>(null);
  const [fix, setFix] = useState<QuickFix | null>(null);
  const [fixBusy, setFixBusy] = useState(false);
  const [fixError, setFixError] = useState<string | null>(null);

  // The third option: a short fix list made here in the app, no copying needed.
  async function getFix() {
    if (!attemptId || fixBusy) return;
    setFixBusy(true);
    setFixError(null);
    try {
      const r = await quickFix(attemptId);
      if (r.ok) setFix(r.fix); else setFixError(r.error);
    } catch {
      setFixError('Something went wrong. Try again.');
    } finally {
      setFixBusy(false);
    }
  }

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
        <p className="muted ai-prompt-lead">
          {attemptId ? 'Get a short fix list right here, or copy a prompt with your real mistakes.' : 'Copy a prompt with your real mistakes, questions and answers in full.'}
        </p>
      )}
      <div className="ai-prompt-actions">
        {attemptId && !fix && (
          <button type="button" className="btn ai-fix-btn" onClick={() => void getFix()} disabled={fixBusy} aria-busy={fixBusy}>
            {fixBusy ? 'Reading your mistakes…' : '✨ Quick AI fix list'}
          </button>
        )}
        <details className="ai-more" open={!attemptId || undefined}>
          <summary className="btn secondary">Copy a prompt for ChatGPT</summary>
          <div className="ai-more-list">
            {parts.map((p, i) => (
              <button key={i} type="button" className="ai-more-item" onClick={() => go(`p${i}`, p.text)}>
                <b>{done === `p${i}` ? 'Copied ✓' : many ? `Full review · part ${i + 1} of ${parts.length}` : 'Full review'}</b>
                <small>Every wrong, guessed and skipped question in full. The AI writes notes and new practice questions.</small>
              </button>
            ))}
            {short && (
              <button type="button" className="ai-more-item" onClick={() => go('short', short)}>
                <b>{done === 'short' ? 'Copied ✓' : 'Short answers'}</b>
                <small>4 to 6 lines per mistake: the answer, why, a related fact and a tip.</small>
              </button>
            )}
            <button type="button" className="ai-more-item" onClick={() => go('weak', weak)}>
              <b>{done === 'weak' ? 'Copied ✓' : 'Weak topics'}</b>
              <small>Broader notes on the topics where you went wrong.</small>
            </button>
          </div>
        </details>
      </div>
      {fixError && <p className="notice error" role="alert" style={{ marginTop: 10 }}>{fixError}</p>}
      {fix && (
        <div className="ai-fix" aria-live="polite">
          <h3>What to fix from this test</h3>
          <ol>
            {fix.fixes.map((f, i) => <li key={i}><b>{f.topic}</b><span>{f.fix}</span></li>)}
          </ol>
          {fix.next && <p className="ai-fix-next"><b>Next 30 minutes:</b> {fix.next}</p>}
          <p className="muted" style={{ fontSize: '0.8rem', margin: 0 }}>Written by AI from your wrong and skipped answers. Check anything that looks off against the explanations below.</p>
        </div>
      )}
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
