import { createHmac } from 'node:crypto';
import { headers } from 'next/headers';
import { createClient } from '@/lib/supabase/server';

// Allows `max` calls per `windowSec` seconds for this caller's IP and action. Fails open if the limiter itself is down,
// so a database hiccup never locks everyone out. The IP is hashed with a server secret before it reaches the database.
export async function allow(action: string, max: number, windowSec: number): Promise<boolean> {
  try {
    const h = await headers();
    const ip = (h.get('x-forwarded-for') ?? '').split(',')[0].trim() || h.get('x-real-ip') || 'unknown';
    const secret = process.env.RATE_LIMIT_SECRET || process.env.GROQ_API_KEY || 'copa-iti';
    const key = `${action}:${createHmac('sha256', secret).update(ip).digest('hex').slice(0, 32)}`;
    const { data, error } = await createClient().rpc('rl_hit', { p_key: key, p_max: max, p_window_sec: windowSec });
    if (error) return true;
    return data !== false;
  } catch {
    return true;
  }
}
