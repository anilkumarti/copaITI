-- Small fixed-window rate limiter used by the sign-in, sign-up, guest and reset actions.
-- Keys are HMAC hashes of the caller's IP built on the server, never raw addresses.
create table if not exists public.rate_limits (
  key text not null check (char_length(key) <= 120),
  bucket bigint not null,
  n int not null default 0,
  at timestamptz not null default now(),
  primary key (key, bucket)
);
alter table public.rate_limits enable row level security;
-- no policies: only rl_hit() touches the table.

-- True when the call is allowed. Counts it. Window is in seconds.
create or replace function public.rl_hit(p_key text, p_max int, p_window_sec int)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_bucket bigint := floor(extract(epoch from now()) / greatest(p_window_sec, 1));
  v_n int;
begin
  if p_key is null or char_length(p_key) > 120 or p_max < 1 or p_window_sec < 1 or p_window_sec > 86400 then return false; end if;
  insert into rate_limits as r (key, bucket, n) values (p_key, v_bucket, 1)
  on conflict (key, bucket) do update set n = r.n + 1, at = now()
  returning n into v_n;
  if random() < 0.02 then delete from rate_limits where at < now() - interval '2 days'; end if;
  return v_n <= p_max;
end;
$$;

revoke all on function public.rl_hit(text, int, int) from public;
grant execute on function public.rl_hit(text, int, int) to anon, authenticated;
