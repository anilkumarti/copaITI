'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { LANGS, type Lang } from '@/lib/lang';
import { browserClient } from '@/lib/supabase/lazy';

export async function saveLanguage(userId: string, language: Lang) {
  await (await browserClient()).from('profiles').update({ language }).eq('id', userId);
}

// English / हिंदी / Both. Without onChange it saves the choice and reloads the page's text.
export default function LangSwitch({ value, userId, onChange, className = '' }: { value: Lang; userId: string; onChange?: (l: Lang) => void; className?: string }) {
  const router = useRouter();
  const [lang, setLang] = useState(value);
  const choose = async (l: Lang) => {
    if (l === lang) return;
    setLang(l);
    onChange?.(l);
    await saveLanguage(userId, l);
    if (!onChange) router.refresh();
  };
  return (
    <div className={`lang-switch ${className}`} role="group" aria-label="Language of questions and notes">
      {LANGS.map((l) => (
        <button key={l.id} type="button" className={l.id === lang ? 'on' : ''} aria-pressed={l.id === lang} title={l.name} lang={l.id === 'hi' ? 'hi' : undefined} onClick={() => void choose(l.id)}>
          {l.label}
        </button>
      ))}
    </div>
  );
}
