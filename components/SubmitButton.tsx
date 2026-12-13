'use client';

import type { ReactNode } from 'react';
import { useFormStatus } from 'react-dom';

// Disables itself while its form is being sent, so a double click cannot submit twice.
export default function SubmitButton({
  children,
  pendingText = 'Please wait…',
  className = 'btn',
}: {
  children: ReactNode;
  pendingText?: string;
  className?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button className={className} type="submit" disabled={pending} aria-disabled={pending}>
      {pending ? pendingText : children}
    </button>
  );
}
