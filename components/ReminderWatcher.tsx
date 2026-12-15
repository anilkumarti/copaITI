'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export const REMINDER_KEY = 'copa:reminder'; // {"on":true,"time":"19:30"}
const FIRED_KEY = 'copa:reminder:fired';
const STUDIED_KEY = 'copa:studied';

type Setting = { on: boolean; time: string };
const today = () => new Date().toLocaleDateString('en-CA');

export function readReminder(): Setting {
  try {
    const v = JSON.parse(window.localStorage.getItem(REMINDER_KEY) ?? 'null') as Setting | null;
    if (v && typeof v.on === 'boolean' && /^\d\d:\d\d$/.test(v.time)) return v;
  } catch { /* ignore */ }
  return { on: false, time: '19:00' };
}

export async function showStudyNotification(body: string) {
  if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return false;
  try {
    const reg = await navigator.serviceWorker?.getRegistration();
    const opts = { body, icon: '/icons/icon-192.png', badge: '/icons/icon-192.png', tag: 'copa-reminder', data: { url: '/dashboard' } };
    if (reg) await reg.showNotification('Time to study', opts);
    else new Notification('Time to study', opts);
    return true;
  } catch { return false; }
}

// Fires the daily study reminder while the app is open (or installed and running). Skips it on days the student has already finished a test.
export default function ReminderWatcher() {
  const pathname = usePathname();
  const [show, setShow] = useState(false);

  useEffect(() => {
    try { if (pathname.startsWith('/result')) window.localStorage.setItem(STUDIED_KEY, today()); } catch { /* ignore */ }
  }, [pathname]);

  useEffect(() => {
    const check = () => {
      try {
        const s = readReminder();
        if (!s.on) return;
        const now = new Date();
        const [h, m] = s.time.split(':').map(Number);
        if (now.getHours() * 60 + now.getMinutes() < h * 60 + m) return;
        if (window.localStorage.getItem(FIRED_KEY) === today()) return;
        window.localStorage.setItem(FIRED_KEY, today());
        if (window.localStorage.getItem(STUDIED_KEY) === today()) return;
        void showStudyNotification('Do your daily challenge and keep your streak going.');
        setShow(true);
      } catch { /* ignore */ }
    };
    check();
    const t = window.setInterval(check, 30_000);
    const onVis = () => { if (document.visibilityState === 'visible') check(); };
    document.addEventListener('visibilitychange', onVis);
    return () => { window.clearInterval(t); document.removeEventListener('visibilitychange', onVis); };
  }, []);

  if (!show) return null;
  return (
    <div className="reminder-toast" role="status">
      <span><b>Time to study.</b> Do your daily challenge and keep your streak going.</span>
      <Link href="/dashboard" className="btn" onClick={() => setShow(false)}>Start</Link>
      <button type="button" className="btn secondary" onClick={() => setShow(false)}>Later</button>
    </div>
  );
}
