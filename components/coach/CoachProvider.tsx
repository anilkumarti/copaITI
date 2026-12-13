'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { generateCoach, loadCoach, type CoachPayload } from '@/app/coach/actions';
import Modal from '../Modal';
import CoachReport from './CoachReport';

type CoachApi = { open: () => void; close: () => void; isOpen: boolean };
const CoachContext = createContext<CoachApi | null>(null);

// Anywhere inside the provider: const { open } = useCoach(); or just render <CoachButton />.
export function useCoach(): CoachApi {
  const ctx = useContext(CoachContext);
  if (!ctx) throw new Error('useCoach must be used inside <CoachProvider>');
  return ctx;
}

const AUTO_KEY = 'copa:coach:auto';
const STALE_MS = 5 * 60 * 1000;
// Pages where the coach must not pop up by itself.
const NO_AUTO = ['/test/', '/admin', '/login', '/signup', '/forgot-password', '/reset-password', '/auth/'];

export function CoachProvider({ enabled, children }: { enabled: boolean; children: ReactNode }) {
  const pathname = usePathname();
  const [isOpen, setOpen] = useState(false);
  const [data, setData] = useState<CoachPayload | null>(null);
  const [loading, setLoading] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [failed, setFailed] = useState(false);
  const [aiNote, setAiNote] = useState<string | null>(null);
  const fetchedAt = useRef(0);
  const refreshTried = useRef(false);

  const fetchData = useCallback(async (): Promise<CoachPayload | null> => {
    try {
      // Do not leave the window loading forever if the server is slow or the network drops.
      const payload = await Promise.race([
        loadCoach(),
        new Promise<never>((_, reject) => window.setTimeout(() => reject(new Error('timeout')), 12000)),
      ]);
      fetchedAt.current = Date.now();
      setData(payload);
      setFailed(false);
      return payload;
    } catch {
      setFailed(true);
      return null;
    }
  }, []);

  const open = useCallback(() => {
    if (!enabled) return;
    setOpen(true);
    if (Date.now() - fetchedAt.current < STALE_MS && data) return;
    setLoading(true);
    void fetchData().then(async (payload) => {
      setLoading(false);
      // Ask for a fresher AI report in the background, once per page load.
      if (payload?.shouldRefresh && !refreshTried.current) {
        refreshTried.current = true;
        setUpdating(true);
        const res = await generateCoach().catch(() => null);
        if (res?.status === 'updated') await fetchData();
        else if (res?.status === 'unavailable' && res.reason) setAiNote(res.reason);
        setUpdating(false);
      }
    });
  }, [enabled, data, fetchData]);

  const retry = useCallback(() => {
    setFailed(false);
    setLoading(true);
    void fetchData().then(() => setLoading(false));
  }, [fetchData]);

  const close = useCallback(() => setOpen(false), []);

  // Open once per browser session, a moment after the site loads, if the student has enough practice for a report.
  useEffect(() => {
    if (!enabled || NO_AUTO.some((p) => pathname.startsWith(p))) return;
    if (window.sessionStorage.getItem(AUTO_KEY)) return;
    window.sessionStorage.setItem(AUTO_KEY, '1');
    let cancelled = false;
    const t = window.setTimeout(async () => {
      const payload = await fetchData();
      if (cancelled || !payload || payload.status !== 'ready') return;
      setOpen(true);
      if (payload.shouldRefresh && !refreshTried.current) {
        refreshTried.current = true;
        setUpdating(true);
        const res = await generateCoach().catch(() => null);
        if (res?.status === 'updated') await fetchData();
        else if (res?.status === 'unavailable' && res.reason) setAiNote(res.reason);
        setUpdating(false);
      }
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
          title={<>{data?.source === 'ai' ? '✨ AI coach' : 'Your coach'}{data?.updatedLabel && <span className="coach-updated"> · updated {data.updatedLabel}</span>}</>}
          footer={<button type="button" className="btn secondary" onClick={close}>Close</button>}
        >
          {loading || (!data && !failed) ? (
            <div className="coach-skeleton" aria-busy="true"><span style={{ width: '90%' }} /><span style={{ width: '75%' }} /><span style={{ width: '82%' }} /><span style={{ width: '60%' }} /></div>
          ) : failed || !data ? (
            <div>
              <p className="muted" style={{ marginTop: 0 }}>Could not load your coach right now.</p>
              <button type="button" className="btn" onClick={retry}>Try again</button>
            </div>
          ) : data.status === 'locked' ? (
            <div>
              <p style={{ marginTop: 0 }}><b>Your coach unlocks after 10 answered questions.</b></p>
              <p className="muted">You have answered {data.answered} so far. It then spots your weak topics, how you are pacing and guessing, and gives you a plan for the day.</p>
              <Link href="/practice" className="btn" onClick={close}>Start practising</Link>
            </div>
          ) : (
            <>
              {updating && <div className="muted" style={{ fontSize: '0.85rem', marginBottom: 10 }}>Updating your report…</div>}
              {!updating && aiNote && <div className="muted" style={{ fontSize: '0.78rem', marginBottom: 10 }}>AI update unavailable right now ({aiNote.slice(0, 120)}). Showing the standard report.</div>}
              {data.report && <CoachReport report={data.report} view={data.view} guest={data.guest} paperByTopic={data.paperByTopic} topicName={data.topicName} onNavigate={close} />}
            </>
          )}
        </Modal>
      )}
    </CoachContext.Provider>
  );
}

// A ready-made button to open the coach. Drop it anywhere (navbar, dashboard, result page).
export function CoachButton({ className = 'coach-pill', label = 'Coach' }: { className?: string; label?: string }) {
  const { open } = useCoach();
  return (
    <button type="button" className={className} onClick={open} aria-haspopup="dialog" aria-label={label}>
      <span aria-hidden="true">✨</span>
      <span className="coach-label">{label}</span>
    </button>
  );
}
