'use client';

import { useState, type ReactNode } from 'react';

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Older phones and in-app browsers: copy through a hidden text box.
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

// The two prompts are built on the server from the student's whole history in this subject; this only copies them.
export default function CopyPrompts({ full, weak, subject, lead }: { full: string; weak: string; subject: string; lead?: ReactNode }) {
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [shown, setShown] = useState<'full' | 'weak' | null>(null);

  async function copy(kind: 'full' | 'weak') {
    const ok = await copyText(kind === 'full' ? full : weak);
    setMsg(ok
      ? { ok, text: `${kind === 'full' ? 'AI improvement prompt' : 'Weak topics prompt'} copied. Paste it into ChatGPT, Claude or Gemini.` }
      : { ok, text: 'Could not copy. Use "Preview" and copy the text by hand.' });
    window.setTimeout(() => setMsg(null), 4000);
  }

  return (
    <div className="pf-ai">
      <div className="pf-ai-buttons">
        {lead}
        <button type="button" className="btn" onClick={() => copy('full')}>Copy AI Improvement Prompt</button>
        <button type="button" className="btn secondary" onClick={() => copy('weak')}>Copy Weak Topics Only</button>
        <button type="button" className="pf-link" onClick={() => setShown(shown ? null : 'full')} aria-expanded={shown !== null}>{shown ? 'Hide preview' : 'Preview'}</button>
      </div>
      <p className="muted pf-small">
        The copy buttons give a prompt for ChatGPT, Claude or Gemini, built from all your {subject} answers (about {Math.round(full.length / 1000)}k characters).
      </p>
      <div aria-live="polite">{msg && <p className={`pf-toast${msg.ok ? '' : ' bad'}`}>{msg.ok ? '✓ ' : ''}{msg.text}</p>}</div>
      {shown && (
        <>
          <div className="chips" role="group" aria-label="Which prompt">
            <button type="button" className={`chip${shown === 'full' ? ' on' : ''}`} onClick={() => setShown('full')}>Full prompt</button>
            <button type="button" className={`chip${shown === 'weak' ? ' on' : ''}`} onClick={() => setShown('weak')}>Weak topics only</button>
          </div>
          <pre className="prompt-pre">{shown === 'full' ? full : weak}</pre>
        </>
      )}
    </div>
  );
}
