'use client';

import { useState } from 'react';
import { browserClient } from '@/lib/supabase/lazy';

// Saves as soon as it is tapped. Turns the "In simple words" cards on note headings on or off.
export default function SimpleTipSwitch({ on, userId }: { on: boolean; userId: string }) {
  const [value, setValue] = useState(on);
  const [state, setState] = useState<'' | 'saving' | 'saved' | 'failed'>('');
  const change = async (next: boolean) => {
    setValue(next);
    setState('saving');
    const { error } = await (await browserClient()).from('profiles').update({ simple_tips: next }).eq('id', userId);
    if (error) { setValue(!next); setState('failed'); } else setState('saved');
  };
  return (
    <div style={{ display: 'grid', gap: 6 }}>
      <label className="qs-switch">
        <input type="checkbox" role="switch" checked={value} disabled={state === 'saving'} onChange={(e) => void change(e.target.checked)} />
        <span className="qs-track" aria-hidden="true"><span /></span>
        Show “In simple words” tips on note headings
      </label>
      <span className="muted" role="status" style={{ fontSize: '0.85rem', minHeight: '1.2em' }}>
        {state === 'saved' ? (value ? 'Tips are on.' : 'Tips are off.') : state === 'failed' ? 'Could not save. Check your connection and try again.' : ''}
      </span>
    </div>
  );
}
