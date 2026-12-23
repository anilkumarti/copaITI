'use client';

import { useEffect, useState } from 'react';
import { pushStatus, removePush, savePush, testPush, type PushPrefs } from '@/app/profile/pushActions';
import { VAPID_PUBLIC_KEY } from '@/lib/pushKey';

type State = 'loading' | 'unsupported' | 'ios-install' | 'blocked' | 'off' | 'on';

const keyBytes = (s: string) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (s.length % 4)) % 4)), (c) => c.charCodeAt(0));
const sameKey = (a: ArrayBuffer | null | undefined, b: Uint8Array) => !!a && a.byteLength === b.length && new Uint8Array(a).every((x, i) => x === b[i]);

async function registration() {
  return (await navigator.serviceWorker.getRegistration()) ?? (await navigator.serviceWorker.register('/sw.js'));
}

function detect(): State {
  if (typeof window === 'undefined') return 'loading';
  const standalone = window.matchMedia('(display-mode: standalone)').matches || (navigator as unknown as { standalone?: boolean }).standalone;
  if (/iphone|ipad|ipod/i.test(navigator.userAgent) && !standalone) return 'ios-install';
  if (!('serviceWorker' in navigator) || !('PushManager' in window) || typeof Notification === 'undefined') return 'unsupported';
  if (Notification.permission === 'denied') return 'blocked';
  return 'off';
}

// Phone notifications for challenges and the streak. compact: a one-line prompt for the challenge screens.
export default function PushSettings({ compact = false }: { compact?: boolean }) {
  const [state, setState] = useState<State>('loading');
  const [prefs, setPrefs] = useState<PushPrefs>({ challenges: true, streak: true });
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const s = detect();
    if (s !== 'off') { setState(s); return; }
    (async () => {
      try {
        const sub = await (await navigator.serviceWorker.getRegistration())?.pushManager.getSubscription();
        const saved = sub && Notification.permission === 'granted' ? await pushStatus(sub.endpoint) : null;
        if (saved) { setPrefs(saved); setState('on'); } else setState('off');
      } catch { setState('off'); }
    })();
    try { setHidden(compact && window.localStorage.getItem('copa:push-nudge') === 'no'); } catch { /* ignore */ }
  }, [compact]);

  const turnOn = async (next = prefs) => {
    setBusy(true); setMsg('');
    let step = 'permission';
    try {
      if (Notification.permission !== 'granted' && (await Notification.requestPermission()) !== 'granted') {
        setState(Notification.permission === 'denied' ? 'blocked' : 'off');
        return;
      }
      step = 'app worker';
      await registration();
      // Subscribe through the active worker: a worker that is still installing cannot subscribe.
      const reg = await navigator.serviceWorker.ready;
      step = 'subscribe';
      const key = keyBytes(VAPID_PUBLIC_KEY);
      let sub = await reg.pushManager.getSubscription();
      if (sub && !sameKey(sub.options?.applicationServerKey, key)) { await sub.unsubscribe(); sub = null; }
      try {
        sub ??= await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key });
      } catch {
        // A stale subscription from an older key can block a new one: clear it and try once more.
        await (await reg.pushManager.getSubscription())?.unsubscribe();
        sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key });
      }
      step = 'save';
      const r = await savePush(sub.toJSON(), next);
      if (!r.ok) { setMsg(r.error ?? 'Could not turn notifications on.'); return; }
      setPrefs(next); setState('on');
      setMsg(compact ? 'Done. You will be notified on this device.' : 'Notifications are on for this device.');
    } catch (e) {
      const detail = e instanceof Error ? `${e.name}: ${e.message}`.slice(0, 160) : String(e).slice(0, 160);
      setMsg(`This browser could not turn notifications on (step: ${step}; ${detail}). Try Chrome, or install the app first.`);
    } finally { setBusy(false); }
  };

  const turnOff = async () => {
    setBusy(true); setMsg('');
    try {
      const sub = await (await navigator.serviceWorker.getRegistration())?.pushManager.getSubscription();
      if (sub) { await removePush(sub.endpoint); await sub.unsubscribe(); }
      setState('off'); setMsg('Notifications are off for this device.');
    } catch { setMsg('Could not turn them off. Try again.'); } finally { setBusy(false); }
  };

  const test = async () => {
    setBusy(true); setMsg('');
    const r = await testPush();
    setMsg(r.ok ? 'Test sent. It should appear in a few seconds.' : r.error ?? 'Could not send a test.');
    setBusy(false);
  };

  if (compact) {
    if (hidden || state === 'loading' || state === 'unsupported' || (state === 'on' && !msg)) return null;
    const dismiss = () => { setHidden(true); try { window.localStorage.setItem('copa:push-nudge', 'no'); } catch { /* ignore */ } };
    return (
      <div className="push-nudge" role="region" aria-label="Notifications">
        <span aria-hidden="true">🔔</span>
        <div>
          {state === 'on' ? <b>{msg}</b> : state === 'blocked'
            ? <><b>Notifications are blocked.</b> Allow them for this site in your browser settings to hear when friends challenge you.</>
            : state === 'ios-install'
              ? <><b>Get challenge alerts on iPhone:</b> tap Share, then “Add to Home Screen”, and open the app from there.</>
              : <><b>Know the moment a friend challenges you.</b> Get a notification on this device, even when the app is closed.</>}
          {state !== 'on' && msg && <div className="muted">{msg}</div>}
        </div>
        {state === 'off' && <button type="button" className="btn" disabled={busy} onClick={() => void turnOn()}>{busy ? 'Turning on…' : 'Turn on'}</button>}
        {state !== 'on' && <button type="button" className="btn secondary" onClick={dismiss}>Not now</button>}
      </div>
    );
  }

  const change = (k: keyof PushPrefs, v: boolean) => {
    const next = { ...prefs, [k]: v };
    setPrefs(next);
    if (state === 'on') void turnOn(next);
  };

  return (
    <div className="card" id="notifications">
      <div className="card-head"><h2>Phone notifications</h2></div>
      <div style={{ display: 'grid', gap: 12, maxWidth: 480 }}>
        <p className="muted" style={{ margin: 0 }}>Get a notification on this device even when the app is closed.</p>
        <label style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <input type="checkbox" checked={prefs.challenges} disabled={busy} onChange={(e) => change('challenges', e.target.checked)} />
          When a friend challenges me, accepts my challenge, or a result is ready
        </label>
        <label style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <input type="checkbox" checked={prefs.streak} disabled={busy} onChange={(e) => change('streak', e.target.checked)} />
          At 7:30 pm if my streak is about to end
        </label>
        {state === 'loading' && <div className="muted">Checking this device…</div>}
        {state === 'unsupported' && <div className="notice info" style={{ margin: 0 }}>This browser cannot receive notifications. Try Chrome on Android or a computer.</div>}
        {state === 'ios-install' && <div className="notice info" style={{ margin: 0 }}>On iPhone, notifications work only from the installed app: tap Share, then “Add to Home Screen”, open the app from your Home Screen and come back here.</div>}
        {state === 'blocked' && <div className="notice error" style={{ margin: 0 }}>Notifications are blocked for this site. Allow them in your browser’s site settings, then reload this page.</div>}
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          {state === 'off' && <button type="button" className="btn" disabled={busy} onClick={() => void turnOn()}>{busy ? 'Turning on…' : 'Turn on notifications'}</button>}
          {state === 'on' && <>
            <button type="button" className="btn secondary" disabled={busy} onClick={() => void test()}>Send a test</button>
            <button type="button" className="btn secondary" disabled={busy} onClick={() => void turnOff()}>Turn off on this device</button>
          </>}
        </div>
        {msg && <div className="muted" style={{ fontSize: '0.88rem' }} role="status">{msg}</div>}
      </div>
    </div>
  );
}
