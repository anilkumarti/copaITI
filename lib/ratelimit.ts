import { headers } from 'next/headers';
import { hashAddress } from '@/lib/serverKey';
import { createClient } from '@/lib/supabase/server';

// The database accepts only these names (see rl_hit in 0033_speed_safety.sql).
type Action = 'login' | 'signup' | 'forgot' | 'guest' | 'adminlogin';

// Allows `max` calls per `windowSec` seconds for this caller's IP and action. Fails open if the limiter itself is down,
// so a database hiccup never locks everyone out. The IP is hashed with a server secret before it reaches the database.
export async function allow(action: Action, max: number, windowSec: number): Promise<boolean> {
  try {
    const h = await headers();
    const ip = (h.get('x-forwarded-for') ?? '').split(',')[0].trim() || h.get('x-real-ip') || 'unknown';
    const { data, error } = await createClient().rpc('rl_hit', { p_key: `${action}:${hashAddress(ip)}`, p_max: max, p_window_sec: windowSec });
    if (error) return true;
    return data !== false;
  } catch {
    return true;
  }
}
