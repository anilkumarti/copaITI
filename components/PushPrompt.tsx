'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import Modal from '@/components/Modal';
import { afterNotNow, ASK_KEY, parseAsk, quietPage, shouldAsk } from '@/lib/pushAsk';
import { detectPush, PUSH_OFF_KEY, savedPush, turnOnPush } from '@/lib/pushClient';

const DEFAULTS = { challenges: true, streak: true };
const read = (k: string) => { try { return window.localStorage.getItem(k); } catch { return null; } };
const write = (k: string, v: string) => { try { window.localStorage.setItem(k, v); } catch { /* ignore */ } };
const otherPopupOpen = () => !!document.querySelector('[role="dialog"]');

// Turns phone notifications on with as little effort as the browser allows:
// - where this site may already notify (permission given before), it signs the device up without asking;
// - otherwise it asks once, a few seconds after the app opens and only when no other popup is showing;
// - on iPhone in Safari it explains Add to Home Screen, the only way iPhones allow website notifications.
export default function PushPrompt() {
  const path = usePathname();
  const [show, setShow] = useState<null | 'ask' | 'ios'>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (quietPage(path) || read(PUSH_OFF_KEY)) return;
    let stop = false;
    let timer: ReturnType<typeof setTimeout>;
    const check = async (tries: number) => {
      if (stop) return;
      const state = detectPush();
      if (state === 'off') {
        try { if (await savedPush()) return; } catch { /* treat as not signed up */ }
        // Permission was given before (or on another visit): sign up quietly, nothing to ask.
        if (Notification.permission === 'granted') { await turnOnPush(DEFAULTS); return; }
      } else if (state !== 'ios-install') return;
      if (!shouldAsk(parseAsk(read(ASK_KEY)), Date.now())) return;
      if (otherPopupOpen()) { if (tries < 24) timer = setTimeout(() => void check(tries + 1), 5000); return; }
      if (!stop) setShow(state === 'ios-install' ? 'ios' : 'ask');
    };
    timer = setTimeout(() => void check(0), 4000);
    return () => { stop = true; clearTimeout(timer); };
  }, [path]);

  if (!show) return null;
  const notNow = () => { write(ASK_KEY, JSON.stringify(afterNotNow(parseAsk(read(ASK_KEY)), Date.now()))); setShow(null); };
  const turnOn = async () => {
    setBusy(true); setMsg('');
    const r = await turnOnPush(DEFAULTS);
    setBusy(false);
    if (r.ok) { setDone(true); write(ASK_KEY, JSON.stringify({ n: 99, next: 0 })); setTimeout(() => setShow(null), 2200); return; }
    if (r.state === 'blocked') { setMsg('Notifications are blocked for this site. You can allow them later in your phone or browser settings.'); write(ASK_KEY, JSON.stringify({ n: 99, next: 0 })); return; }
    if (r.state === 'off') { notNow(); return; } // the browser's box was closed without a choice
    setMsg(r.error ?? 'Could not turn notifications on.');
  };

  return (
    <Modal open onClose={done ? () => setShow(null) : notNow} title={show === 'ios' ? 'Get notifications on iPhone' : 'Turn on notifications'} size="sm">
      <div className="push-ask">
        <div className="push-ask-bell" aria-hidden="true">🔔</div>
        {done ? (
          <p role="status"><b>Done.</b> You will be notified on this device.</p>
        ) : show === 'ios' ? (
          <>
            <p>Know the moment a friend challenges you, and when your streak is about to end. iPhones allow this only from the app on your Home Screen:</p>
            <ol>
              <li>In <b>Safari</b>, tap <b>Share</b> (the square with an arrow).</li>
              <li>Tap <b>Add to Home Screen</b>. If you see <b>Open as Web App</b>, keep it switched on. Tap <b>Add</b>.</li>
              <li>Open <b>COPA Prep</b> from your Home Screen. It will ask you to turn on notifications.</li>
            </ol>
          </>
        ) : (
          <p>Know the moment a friend challenges you, when a challenge result is ready, and when your streak is about to end. Your phone will ask you to <b>Allow</b>.</p>
        )}
        {msg && <p className="muted" role="status">{msg}</p>}
        {!done && (
          <div className="push-ask-actions">
            {show === 'ask' && !msg.startsWith('Notifications are blocked') && (
              <button type="button" className="btn" disabled={busy} onClick={() => void turnOn()}>{busy ? 'Turning on…' : 'Turn on'}</button>
            )}
            <button type="button" className="btn secondary" onClick={notNow}>{show === 'ios' ? 'Got it' : 'Not now'}</button>
          </div>
        )}
      </div>
    </Modal>
  );
}
