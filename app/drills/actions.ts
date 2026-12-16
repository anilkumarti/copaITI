'use server';

import { createClient } from '@/lib/supabase/server';
import type { Kind } from './DrillsClient';

type Res = { ok: true } | { ok: false; error: string };

export async function saveDrill(input: { kind: Kind; score: number; total: number; wpm: number | null; accuracy: number | null; secs: number }): Promise<Res> {
  const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, Number.isFinite(n) ? n : lo));
  const total = Math.round(clamp(input.total, 1, 200));
  const { error } = await createClient().rpc('save_drill', {
    p_kind: input.kind,
    p_score: Math.round(clamp(input.score, 0, total)),
    p_total: total,
    p_wpm: input.wpm === null ? null : Math.round(clamp(input.wpm, 0, 250) * 10) / 10,
    p_acc: input.accuracy === null ? null : Math.round(clamp(input.accuracy, 0, 100) * 10) / 10,
    p_secs: Math.round(clamp(input.secs, 1, 3600)),
  });
  return error ? { ok: false, error: error.message } : { ok: true };
}
