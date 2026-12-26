'use client';

// Browser side of phone notifications, shared by the Profile setting and the one-time ask.
import { pushStatus, savePush, type PushPrefs } from '@/app/profile/pushActions';
import { VAPID_PUBLIC_KEY } from '@/lib/pushKey';

export type PushState = 'loading' | 'unsupported' | 'ios-install' | 'blocked' | 'off' | 'on';

// Set when the student turns notifications off on this device, so nothing turns them back on by itself.
export const PUSH_OFF_KEY = 'copa:push-off';

const keyBytes = (s: string) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (s.length % 4)) % 4)), (c) => c.charCodeAt(0));
const sameKey = (a: ArrayBuffer | null | undefined, b: Uint8Array) => !!a && a.byteLength === b.length && new Uint8Array(a).every((x, i) => x === b[i]);

async function registration() {
  return (await navigator.serviceWorker.getRegistration()) ?? (await navigator.serviceWorker.register('/sw.js'));
}

export function detectPush(): PushState {
  if (typeof window === 'undefined') return 'loading';
  const standalone = window.matchMedia('(display-mode: standalone)').matches || (navigator as unknown as { standalone?: boolean }).standalone;
  if (/iphone|ipad|ipod/i.test(navigator.userAgent) && !standalone) return 'ios-install';
  if (!('serviceWorker' in navigator) || !('PushManager' in window) || typeof Notification === 'undefined') return 'unsupported';
  if (Notification.permission === 'denied') return 'blocked';
  return 'off';
}

// The saved choices when this device is already signed up with the current key, else null.
export async function savedPush(): Promise<PushPrefs | null> {
  const sub = await (await navigator.serviceWorker.getRegistration())?.pushManager.getSubscription();
  if (!sub || Notification.permission !== 'granted' || !sameKey(sub.options?.applicationServerKey, keyBytes(VAPID_PUBLIC_KEY))) return null;
  return pushStatus(sub.endpoint);
}

// Asks for permission when needed (only from a tap), signs this device up and saves it.
export async function turnOnPush(prefs: PushPrefs): Promise<{ ok: true } | { ok: false; state?: PushState; error?: string }> {
  let step = 'permission';
  try {
    if (Notification.permission !== 'granted' && (await Notification.requestPermission()) !== 'granted') {
      return { ok: false, state: Notification.permission === 'denied' ? 'blocked' : 'off' };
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
    const r = await savePush(sub.toJSON(), prefs);
    if (!r.ok) return { ok: false, error: r.error ?? 'Could not turn notifications on.' };
    try { window.localStorage.removeItem(PUSH_OFF_KEY); } catch { /* ignore */ }
    return { ok: true };
  } catch (e) {
    const detail = e instanceof Error ? `${e.name}: ${e.message}`.slice(0, 160) : String(e).slice(0, 160);
    return { ok: false, error: `This browser could not turn notifications on (step: ${step}; ${detail}). Try Chrome, or install the app first.` };
  }
}
