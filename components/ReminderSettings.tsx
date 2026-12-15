'use client';

import { useEffect, useState } from 'react';
import { REMINDER_KEY, readReminder, showStudyNotification } from '@/components/ReminderWatcher';

// Profile card: choose a daily reminder time. Stored on this device only.
export default function ReminderSettings() {
  const [on, setOn] = useState(false);
  const [time, setTime] = useState('19:00');
  const [perm, setPerm] = useState<NotificationPermission | 'unsupported'>('default');
  const [msg, setMsg] = useState('');

  useEffect(() => {
    const s = readReminder();
    setOn(s.on); setTime(s.time);
    setPerm(typeof Notification === 'undefined' ? 'unsupported' : Notification.permission);
  }, []);

  const save = (next: { on: boolean; time: string }) => {
    try { window.localStorage.setItem(REMINDER_KEY, JSON.stringify(next)); window.localStorage.removeItem('copa:reminder:fired'); } catch { /* ignore */ }
  };
  const toggle = async (checked: boolean) => {
    setMsg('');
    if (checked && typeof Notification !== 'undefined' && Notification.permission === 'default') {
      const p = await Notification.requestPermission();
      setPerm(p);
    }
    setOn(checked);
    save({ on: checked, time });
    if (checked) setMsg(`Reminder set for ${time} every day.`);
  };
  const test = async () => {
    const ok = await showStudyNotification('This is how your daily reminder looks.');
    setMsg(ok ? 'Test notification sent.' : 'Notifications are blocked. Allow them in your browser settings for this site.');
  };

  return (
    <div className="card" id="reminder">
      <div className="card-head"><h2>Daily study reminder</h2></div>
      <div style={{ display: 'grid', gap: 12, maxWidth: 460 }}>
        <label style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <input type="checkbox" checked={on} onChange={(e) => void toggle(e.target.checked)} /> Remind me every day
        </label>
        <label className="field">
          Time
          <input type="time" value={time} onChange={(e) => { setTime(e.target.value); save({ on, time: e.target.value }); }} />
        </label>
        {perm === 'denied' && <div className="notice error" style={{ margin: 0 }}>Notifications are blocked for this site. You will still see a reminder inside the app, but allow notifications in your browser settings to get one on your phone.</div>}
        {perm === 'unsupported' && <div className="notice info" style={{ margin: 0 }}>This browser cannot show notifications. You will see the reminder inside the app.</div>}
        <div><button type="button" className="btn secondary" onClick={() => void test()} disabled={perm === 'unsupported'}>Send a test</button></div>
        {msg && <div className="muted" style={{ fontSize: '0.88rem' }}>{msg}</div>}
        <p className="muted" style={{ margin: 0, fontSize: '0.85rem' }}>
          The reminder appears when the app is open or installed on your home screen and running. It does not wake a closed phone, and it is saved on this device only. It is skipped on days you have already finished a test.
        </p>
      </div>
    </div>
  );
}
