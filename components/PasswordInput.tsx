'use client';

import { useState, type InputHTMLAttributes } from 'react';

// A password box with a Show / Hide button. Drop-in for <input type="password" ... />.
export default function PasswordInput(props: Omit<InputHTMLAttributes<HTMLInputElement>, 'type'>) {
  const [shown, setShown] = useState(false);
  return (
    <span className="pw-wrap">
      <input {...props} type={shown ? 'text' : 'password'} autoCapitalize="none" autoCorrect="off" spellCheck={false} />
      <button
        type="button"
        className="pw-toggle"
        onClick={(e) => {
          e.preventDefault();
          setShown((v) => !v);
        }}
        aria-label={shown ? 'Hide password' : 'Show password'}
        aria-pressed={shown}
      >
        {shown ? 'Hide' : 'Show'}
      </button>
    </span>
  );
}
