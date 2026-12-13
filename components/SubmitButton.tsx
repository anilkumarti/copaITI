'use client';

import type { ReactNode } from 'react';
import { useFormStatus } from 'react-dom';

// Disables itself while its form is being sent, so a double click cannot submit twice.
export default function SubmitButton({
  children,
  pendingText = 'Please wait…',
  className = 'btn',
  formAction,
  formNoValidate,
  name,
  value,
}: {
  children: ReactNode;
  pendingText?: string;
  className?: string;
  formAction?: (formData: FormData) => void | Promise<void>;
  formNoValidate?: boolean;
  name?: string;
  value?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button className={className} type="submit" disabled={pending} aria-disabled={pending} formAction={formAction} formNoValidate={formNoValidate} name={name} value={value}>
      {pending ? pendingText : children}
    </button>
  );
}
