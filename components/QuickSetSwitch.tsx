'use client';

import { useRef } from 'react';

// Saves as soon as it is tapped, so the setting can never be left changed but unsaved.
export default function QuickSetSwitch({ on }: { on: boolean }) {
  const ref = useRef<HTMLInputElement>(null);
  return (
    <label className="qs-switch">
      <input ref={ref} type="checkbox" role="switch" name="on" defaultChecked={on} onChange={() => ref.current?.form?.requestSubmit()} />
      <span className="qs-track" aria-hidden="true"><span /></span>
      Open a quick set by itself when I open the app
    </label>
  );
}
