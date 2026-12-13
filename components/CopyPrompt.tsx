'use client';

import { useState } from 'react';

// Shows a ready-made AI prompt and copies it with one click.
export default function CopyPrompt({ prompt, label = 'Copy AI prompt' }: { prompt: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  const [open, setOpen] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(prompt);
    } catch {
      const area = document.createElement('textarea');
      area.value = prompt;
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      document.execCommand('copy');
      area.remove();
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2500);
  }

  return (
    <div className="prompt-box">
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <button type="button" className="btn" onClick={copy}>{copied ? 'Copied ✓' : label}</button>
        <button type="button" className="btn secondary" onClick={() => setOpen((o) => !o)} aria-expanded={open}>{open ? 'Hide prompt' : 'Preview prompt'}</button>
      </div>
      <p className="muted" style={{ margin: '8px 0 0', fontSize: '0.85rem' }}>
        Paste it into ChatGPT, Claude or Gemini, then paste the answer back here as a note.
      </p>
      {open && <pre className="prompt-pre">{prompt}</pre>}
    </div>
  );
}
