'use client';

import { useState } from 'react';

export default function CopyRows({ rows, label }: { rows: string; label: string }) {
  const [state, setState] = useState<'' | 'ok' | 'bad'>('');
  return (
    <button type="button" className="btn secondary" aria-label={label} onClick={() => navigator.clipboard.writeText(rows).then(() => setState('ok'), () => setState('bad'))}>
      {state === 'ok' ? 'Copied ✓' : state === 'bad' ? 'Copy failed' : 'Copy rows to fill'}
    </button>
  );
}
