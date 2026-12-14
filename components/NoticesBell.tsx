'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

type Notice = { id: string; title: string; summary: string | null; url: string; source: string | null; news_date: string | null; found_at: string; is_read: boolean };

const fmt = (d: string) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

// Bell in the top bar. Every time the app is opened it asks the server to look for new exam news
// (the server limits real searches to one per few hours per student).
export default function NoticesBell() {
  const [items, setItems] = useState<Notice[]>([]);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [checked, setChecked] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  const refresh = useCallback(async (force = false) => {
    setBusy(true);
    try {
      const r = await fetch(`/api/notices${force ? '?force=1' : ''}`, { method: 'POST' });
      if (r.ok) setItems(((await r.json()) as { items: Notice[] }).items);
    } catch {
      /* offline: keep what we have */
    } finally {
      setBusy(false);
      setChecked(true);
    }
  }, []);

  useEffect(() => {
    let live = true;
    fetch('/api/notices')
      .then((r) => (r.ok ? r.json() : { items: [] }))
      .then((d: { items: Notice[] }) => live && setItems(d.items))
      .catch(() => {});
    void refresh();
    return () => {
      live = false;
    };
  }, [refresh]);

  useEffect(() => {
    if (!open) return;
    const away = (e: MouseEvent) => !box.current?.contains(e.target as Node) && setOpen(false);
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', away);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('mousedown', away);
      document.removeEventListener('keydown', esc);
    };
  }, [open]);

  const unread = items.filter((n) => !n.is_read).length;
  const toggle = () => {
    const next = !open;
    setOpen(next);
    if (next && unread > 0) {
      void fetch('/api/notices', { method: 'PUT' });
      setTimeout(() => setItems((l) => l.map((n) => ({ ...n, is_read: true }))), 1500);
    }
  };

  return (
    <div className="notices" ref={box}>
      <button type="button" className="notices-btn" onClick={toggle} aria-haspopup="dialog" aria-expanded={open} aria-label={unread ? `Exam notices, ${unread} new` : 'Exam notices'}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M6 9a6 6 0 0112 0c0 6 2.5 7.5 2.5 7.5h-17S6 15 6 9z" /><path d="M10 20a2 2 0 004 0" />
        </svg>
        {unread > 0 && <span className="notices-dot">{unread > 9 ? '9+' : unread}</span>}
      </button>
      {open && (
        <div className="notices-panel" role="dialog" aria-label="Exam notices">
          <div className="notices-head">
            <b>Exam notices</b>
            <button type="button" className="notices-refresh" onClick={() => refresh(true)} disabled={busy}>{busy ? 'Checking…' : 'Check again'}</button>
          </div>
          <div className="notices-note">Found by AI searching the web. Always confirm on the official site, esb.mp.gov.in.</div>
          {items.length === 0 ? (
            <div className="notices-empty">{busy || !checked ? 'Looking for the latest news…' : 'No new notices found right now. We check every time you open the app.'}</div>
          ) : (
            <ul className="notices-list">
              {items.map((n) => (
                <li key={n.id} className={n.is_read ? '' : 'unread'}>
                  <a href={n.url} target="_blank" rel="noopener noreferrer nofollow">{n.title}</a>
                  {n.summary && <p>{n.summary}</p>}
                  <small>{n.source ?? 'Web'}{n.news_date ? ` · ${fmt(n.news_date)}` : ` · found ${fmt(n.found_at)}`}</small>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
