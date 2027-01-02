'use client';

import { useState, type ReactNode } from 'react';
import { chatGptUrl } from '@/lib/aiImprove';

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

  // Opens ChatGPT with the full prompt, which ChatGPT sends at once (a 35k-character prompt arrived whole in a
  // Dec 2026 check). Only a prompt too long for a link (very rare) is copied instead, and ChatGPT opens empty.
  const url = chatGptUrl(full);
  function openChatGpt() {
    const copying = copyText(full); // start while this page still has focus
    window.open('https://chatgpt.com/', '_blank', 'noopener');
    copying.then((ok) => {
      setMsg(ok
        ? { ok, text: 'Prompt copied and ChatGPT opened. Paste it into the message box (Ctrl+V or Cmd+V, or long-press and Paste on a phone) and send.' }
        : { ok, text: 'ChatGPT opened, but the prompt could not be copied. Use "Preview" and copy the text by hand.' });
      window.setTimeout(() => setMsg(null), 9000);
    });
  }

  return (
    <div className="pf-ai">
      <div className="pf-ai-buttons">
        {lead}
        {url
          ? <a className="btn pf-gpt" href={url} target="_blank" rel="noopener noreferrer">Open in ChatGPT ↗</a>
          : <button type="button" className="btn pf-gpt" onClick={openChatGpt}>Open in ChatGPT ↗</button>}
        <details className="ai-more">
          <summary className="btn secondary">Copy prompt</summary>
          <div className="ai-more-list">
            <button type="button" className="ai-more-item" onClick={() => copy('full')}><b>Full improvement prompt</b><small>All your {subject} answers and mistakes, about {Math.round(full.length / 1000)}k characters.</small></button>
            <button type="button" className="ai-more-item" onClick={() => copy('weak')}><b>Weak topics only</b><small>Shorter: just your weakest topics and the questions you keep missing.</small></button>
            <button type="button" className="ai-more-item" onClick={() => setShown(shown ? null : 'full')} aria-expanded={shown !== null}><b>{shown ? 'Hide preview' : 'Preview the prompt'}</b><small>See exactly what is sent.</small></button>
          </div>
        </details>
      </div>
      <p className="muted pf-small">Works with ChatGPT, Claude or Gemini.</p>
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
