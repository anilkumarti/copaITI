'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { loadRevision, type Revision } from '@/app/coach/revision';
import { LoaderBlock } from '../Loader';
import Modal from '../Modal';
import Icon from '@/components/Icon';
import ReadAloud from '../ReadAloud';

type CoachApi = { open: () => void; close: () => void; isOpen: boolean };
const CoachContext = createContext<CoachApi | null>(null);

// Anywhere inside the provider: const { open } = useCoach(); or just render <CoachButton />.
export function useCoach(): CoachApi {
  const ctx = useContext(CoachContext);
  if (!ctx) throw new Error('useCoach must be used inside <CoachProvider>');
  return ctx;
}

const AUTO_KEY = 'copa:coach:auto';
// Pages where the window must not pop up by itself.
const NO_AUTO = ['/test/', '/admin', '/login', '/signup', '/forgot-password', '/reset-password', '/auth/'];

// The quick revision window: 5 exam-oriented lines about the topic the student is studying today.
export function CoachProvider({ enabled, children }: { enabled: boolean; children: ReactNode }) {
  const pathname = usePathname();
  const [isOpen, setOpen] = useState(false);
  const [data, setData] = useState<Revision | null>(null);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const loadedDay = useRef('');

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const r = await Promise.race([loadRevision(), new Promise<never>((_, rej) => window.setTimeout(() => rej(new Error('timeout')), 25000))]);
      setData(r);
      setFailed(false);
      loadedDay.current = new Date().toDateString();
      return r;
    } catch {
      setFailed(true);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const open = useCallback(() => {
    if (!enabled) return;
    setOpen(true);
    if (data && loadedDay.current === new Date().toDateString()) return;
    void fetchData();
  }, [enabled, data, fetchData]);

  const close = useCallback(() => setOpen(false), []);

  // Open once per browser session, a moment after the site loads.
  useEffect(() => {
    if (!enabled || NO_AUTO.some((p) => pathname.startsWith(p))) return;
    if (window.sessionStorage.getItem(AUTO_KEY)) return;
    window.sessionStorage.setItem(AUTO_KEY, '1');
    let cancelled = false;
    const t = window.setTimeout(async () => {
      if (cancelled) return;
      setOpen(true);
      await fetchData();
    }, 900);
    return () => {
      cancelled = true;
      window.clearTimeout(t);
    };
    // Only the first allowed page of a session may trigger this.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, pathname]);

  const api = useMemo(() => ({ open, close, isOpen }), [open, close, isOpen]);

  return (
    <CoachContext.Provider value={api}>
      {children}
      {enabled && (
        <Modal
          open={isOpen}
          onClose={close}
          size="lg"
          title={<><Icon name="bulb" size={18} /> Quick revision</>}
          footer={<button type="button" className="btn secondary" onClick={close}>Close</button>}
        >
          {loading || (!data && !failed) ? (
            <LoaderBlock text="Picking today's revision points…" minHeight={180} />
          ) : failed ? (
            <div>
              <p className="muted" style={{ marginTop: 0 }}>Could not load your revision points right now.</p>
              <button type="button" className="btn" onClick={() => void fetchData()}>Try again</button>
            </div>
          ) : !data ? (
            <div>
              <p style={{ marginTop: 0 }}><b>No revision points yet.</b></p>
              <p className="muted">Pick what you are studying on your profile, or start a practice paper.</p>
              <Link href="/practice" className="btn" onClick={close}>Start practising</Link>
            </div>
          ) : (
            <div className="rev" id="rev-reader">
              <ReadAloud segments={[`${data.subject}. ${data.topic}.`, ...data.lines]} containerId="rev-reader" sticky={false} />
              <div className="rev-head" data-ra="0">
                <span className="rev-subject">{data.subject}</span>
                <b className="rev-topic">{data.topic}</b>
              </div>
              <ul className="rev-list">
                {data.lines.map((l, i) => <li key={i} data-ra={i + 1}>{l}</li>)}
              </ul>
              <div className="rev-actions">
                <Link href={`/flashcards/${data.topicId}`} className="btn secondary" onClick={close}>Flashcards</Link>
                <Link href={`/notes/topic/${data.topicId}`} className="btn secondary" onClick={close}>Read notes</Link>
                <Link href="/practice" className="btn" onClick={close}>Practise this</Link>
              </div>
              <p className="muted rev-note">{data.source === 'ai' ? 'Written by AI for today. Check against your notes if unsure.' : 'From your topic notes.'}</p>
            </div>
          )}
        </Modal>
      )}
    </CoachContext.Provider>
  );
}

// A ready-made button to open the revision window. Drop it anywhere (navbar, dashboard, result page).
export function CoachButton({ className = 'coach-pill', label = 'Revise' }: { className?: string; label?: string }) {
  const { open } = useCoach();
  return (
    <button type="button" className={className} onClick={open} aria-haspopup="dialog" aria-label={label}>
      <Icon name="bulb" size={16} />
      <span className="coach-label">{label}</span>
    </button>
  );
}
