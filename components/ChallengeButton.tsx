'use client';

import Link from 'next/link';
import { useState, useTransition } from 'react';
import Icon from '@/components/Icon';
import Modal from '@/components/Modal';
import { quickChallenge, quickChallengeInfo } from '@/app/challenges/actions';

type Info = Awaited<ReturnType<typeof quickChallengeInfo>>;
const PICK_KEY = 'copa:quick-challenge';

// Top bar: challenge a friend in one tap. Pick a subject and 10 or 25 questions, then send the invite link on WhatsApp or copy it.
export default function ChallengeButton() {
  const [open, setOpen] = useState(false);
  const [info, setInfo] = useState<Info | null>(null);
  const [subject, setSubject] = useState('');
  const [size, setSize] = useState(10);
  const [link, setLink] = useState<{ url: string; id: string } | null>(null);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [busy, start] = useTransition();

  const show = () => {
    setOpen(true); setLink(null); setError(''); setCopied(false);
    start(async () => {
      const i = await quickChallengeInfo();
      setInfo(i);
      let saved = '';
      try { saved = localStorage.getItem(PICK_KEY) ?? ''; } catch { /* storage blocked */ }
      setSubject(i.subjects.some((s) => s.id === saved) ? saved : i.subjects[0]?.id ?? '');
    });
  };

  const make = (then: (url: string) => void, fail?: () => void) => {
    setError('');
    if (link) { then(link.url); return; }
    // WhatsApp must open in the same tap, so a window is opened first and pointed at it once the link exists.
    start(async () => {
      try { localStorage.setItem(PICK_KEY, subject); } catch { /* storage blocked */ }
      const r = await quickChallenge(subject, size);
      if (!r.ok) { setError(r.error); fail?.(); return; }
      const url = `${window.location.origin}${r.path}`;
      setLink({ url, id: r.id });
      then(url);
    });
  };
  const subjectName = info?.subjects.find((s) => s.id === subject)?.name ?? '';
  const message = (url: string) => `I challenge you to a COPA test: ${size} ${subjectName} questions, same questions and same time limit for both of us. Can you beat me? ${url}`;
  const whatsapp = () => {
    const w = link ? null : window.open('', '_blank');
    make((url) => {
      const href = `https://wa.me/?text=${encodeURIComponent(message(url))}`;
      if (w) w.location.href = href; else window.open(href, '_blank', 'noopener');
    }, () => w?.close());
  };
  const copy = () => make((url) => {
    void navigator.clipboard?.writeText(message(url)).then(() => setCopied(true), () => setCopied(false));
  });

  const label = info?.waiting ? `Challenge a friend. ${info.waiting} waiting for you.` : 'Challenge a friend';
  return (
    <>
      <button type="button" className="streak-badge ch-btn" onClick={show} aria-label={label} title={label}>
        <Icon name="swords" size={16} /><span className="ch-btn-text">Challenge</span>
        {!!info?.waiting && <span className="ch-btn-dot" aria-hidden="true">{info.waiting}</span>}
      </button>
      <Modal open={open} onClose={() => setOpen(false)} title={<><Icon name="swords" size={20} /> Challenge a friend</>} size="sm">
        <div className="ch-quick">
          <p className="muted">You both get the same questions with the same time limit. Whoever scores more wins.</p>
          {!info ? <p className="muted">Loading…</p> : (
            <>
              {info.waiting > 0 && (
                <Link href="/challenges" className="ch-quick-waiting" onClick={() => setOpen(false)}>
                  <Icon name="bolt" size={16} /> {info.waiting} {info.waiting === 1 ? 'challenge is' : 'challenges are'} waiting for you →
                </Link>
              )}
              <label className="ch-quick-field">
                <span>Subject</span>
                <select value={subject} onChange={(e) => { setSubject(e.target.value); setLink(null); }} disabled={!!link}>
                  {info.subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </label>
              <div className="ch-quick-size" role="group" aria-label="Questions">
                {[10, 25].map((n) => (
                  <button key={n} type="button" className={size === n ? 'on' : ''} aria-pressed={size === n} disabled={!!link} onClick={() => setSize(n)}>
                    {n} questions <small>{n === 10 ? '≈ 10 min' : '≈ 25 min'}</small>
                  </button>
                ))}
              </div>
              <div className="ch-quick-send">
                <button type="button" className="btn ch-wa" onClick={whatsapp} disabled={busy || !subject}>
                  <Icon name="megaphone" size={17} /> {busy && !link ? 'Creating…' : 'Send on WhatsApp'}
                </button>
                <button type="button" className="btn secondary" onClick={copy} disabled={busy || !subject}>{copied ? 'Copied ✓' : 'Copy link'}</button>
              </div>
              {error && <p className="notice error" role="alert">{error}</p>}
              {link && (
                <p className="ch-quick-made">
                  Challenge ready. When your friend joins, you get a notification. <Link href={`/challenges/${link.id}`} onClick={() => setOpen(false)}>Open it</Link> to start your turn.
                  <input className="ch-quick-url" readOnly value={link.url} aria-label="Invite link" onFocus={(e) => e.currentTarget.select()} />
                </p>
              )}
              <Link href="/challenges/new" className="ch-quick-more" onClick={() => setOpen(false)}>A full mock, a paper, or a friend from the app →</Link>
            </>
          )}
        </div>
      </Modal>
    </>
  );
}
