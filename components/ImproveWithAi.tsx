'use client';

import { useState } from 'react';
import Icon from '@/components/Icon';
import { chatGptUrl } from '@/lib/aiImprove';

// "Improve with AI": opens ChatGPT with a prompt built from the student's own test.
// A prompt too long for a link is copied in full instead, and ChatGPT opens empty for pasting.
export default function ImproveWithAi({ prompt, sub, label = 'Improve with AI', compact = false }: { prompt: string; sub?: string; label?: string; compact?: boolean }) {
  const [note, setNote] = useState<'copied' | 'manual' | null>(null);
  const url = chatGptUrl(prompt);
  const copyAndOpen = async () => {
    // Start the copy while this page still has focus, then open ChatGPT in the same tap.
    const copying = navigator.clipboard?.writeText(prompt) ?? Promise.reject(new Error('no clipboard'));
    window.open('https://chatgpt.com/', '_blank', 'noopener');
    try {
      await copying;
      setNote('copied');
    } catch {
      setNote('manual');
    }
  };
  return (
    <div className={compact ? 'qs-ai compact' : 'qs-ai'}>
      {url ? (
        <a className="qs-ai-btn" href={url} target="_blank" rel="noopener noreferrer">
          <Icon name="sparkle" size={compact ? 16 : 18} /> {label}
        </a>
      ) : (
        <button type="button" className="qs-ai-btn" onClick={copyAndOpen}>
          <Icon name="sparkle" size={compact ? 16 : 18} /> {label}
        </button>
      )}
      {sub && <p className="qs-ai-sub">{sub}</p>}
      {note === 'copied' && <p className="qs-ai-note" role="status">Your full prompt is copied. In ChatGPT, paste it into the message box (Ctrl+V or Cmd+V, or long-press and Paste on a phone) and send.</p>}
      {note === 'manual' && (
        <div className="qs-ai-note" role="status">
          <p>Copy this prompt and paste it into ChatGPT:</p>
          <textarea readOnly value={prompt} rows={6} onFocus={(e) => e.currentTarget.select()} />
        </div>
      )}
    </div>
  );
}
