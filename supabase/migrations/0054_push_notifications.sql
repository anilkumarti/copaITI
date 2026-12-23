-- Phone notifications (Web Push) for challenges and streaks.
--  * Each device a student turns notifications on for is one row in push_subscriptions. Students manage only their own rows.
--  * Database triggers put messages in push_queue when a challenge is received, accepted or decided. The website sends them
--    straight after the action that caused them, and a daily job sends anything left plus the evening streak reminder.
--  * Reading the queue or other students' devices needs the website's server key (server_key_ok, from 0033), never a login.

create table if not exists public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  endpoint text not null unique check (endpoint ~ '^https://' and length(endpoint) <= 1000),
  p256dh text not null check (length(p256dh) between 40 and 200),
  auth text not null check (length(auth) between 10 and 60),
  challenges boolean not null default true,
  streak boolean not null default true,
  created_at timestamptz not null default now(),
  last_sent_at timestamptz
);
create index if not exists push_subscriptions_user_idx on public.push_subscriptions (user_id);
alter table public.push_subscriptions enable row level security;
revoke all on public.push_subscriptions from anon, authenticated;

create table if not exists public.push_queue (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('challenge', 'streak', 'test')),
  title text not null,
  body text not null,
  url text not null,
  tag text not null,
  created_at timestamptz not null default now(),
  sent_at timestamptz
);
create index if not exists push_queue_unsent_idx on public.push_queue (created_at) where sent_at is null;
alter table public.push_queue enable row level security;
revoke all on public.push_queue from anon, authenticated;

-- 1 Students: save, change and remove this device ------------------------------------------------
create or replace function public.push_save(p_endpoint text, p_p256dh text, p_auth text, p_challenges boolean, p_streak boolean)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare v_uid uuid := public.challenge_signed_in();
begin
  if (select count(*) from push_subscriptions where user_id = v_uid and endpoint <> p_endpoint) >= 5 then
    delete from push_subscriptions where id = (select id from push_subscriptions where user_id = v_uid order by created_at limit 1);
  end if;
  insert into push_subscriptions (user_id, endpoint, p256dh, auth, challenges, streak)
  values (v_uid, p_endpoint, p_p256dh, p_auth, coalesce(p_challenges, true), coalesce(p_streak, true))
  on conflict (endpoint) do update
    set user_id = excluded.user_id, p256dh = excluded.p256dh, auth = excluded.auth,
        challenges = excluded.challenges, streak = excluded.streak;
end;
$$;

create or replace function public.push_remove(p_endpoint text)
returns void
language sql
security definer
set search_path = public
as $$
  delete from push_subscriptions where endpoint = p_endpoint and user_id = auth.uid();
$$;

-- What this device is set to (null when it is not signed up).
create or replace function public.push_status(p_endpoint text)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select jsonb_build_object('challenges', challenges, 'streak', streak)
  from push_subscriptions where endpoint = p_endpoint and user_id = auth.uid();
$$;

-- 2 Messages from challenge changes ------------------------------------------------------------
create or replace function public.push_add(p_user uuid, p_kind text, p_title text, p_body text, p_url text, p_tag text)
returns void
language sql
security definer
set search_path = public
as $$
  insert into push_queue (user_id, kind, title, body, url, tag)
  select p_user, p_kind, left(p_title, 80), left(p_body, 180), p_url, p_tag
  where p_user is not null and exists (select 1 from push_subscriptions s where s.user_id = p_user and (p_kind <> 'challenge' or s.challenges));
$$;
revoke all on function public.push_add(uuid, text, text, text, text, text) from public, anon, authenticated;

create or replace function public.challenges_push()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_from text;
  v_url text := '/challenges/' || new.id;
  v_target text;
begin
  -- Received: a direct challenge, or an invite link someone just accepted (then the creator hears it was accepted).
  if tg_op = 'INSERT' and new.opponent_id is not null and new.status = 'pending' then
    v_from := challenge_person(new.created_by) ->> 'name';
    select s.score || '/' || s.max_score into v_target from attempts s where s.id = new.source_attempt_id;
    perform push_add(new.opponent_id, 'challenge', v_from || ' challenged you',
      case when v_target is not null then 'Beat ' || v_target || ' on ' || new.title || ' (same ' || new.question_count || ' questions).'
           else new.title || ': ' || new.question_count || ' questions, ' || round(new.duration_sec / 60.0) || ' min.' end
      || ' Tap to accept.', v_url, 'ch-' || new.id);
    return new;
  end if;

  if tg_op = 'UPDATE' and new.status is distinct from old.status then
    if new.status = 'accepted' and old.status = 'pending' then
      perform push_add(new.created_by, 'challenge', (challenge_person(new.opponent_id) ->> 'name') || ' accepted your challenge',
        new.title || '. You will see who won when you have both finished.', v_url, 'ch-' || new.id);
    elsif new.status = 'completed' then
      perform push_add(u, 'challenge', 'Challenge result is ready',
        case when new.decided_by = 'draw' then 'It is a draw'
             when new.winner_id = u then 'You won'
             else 'You lost' end
        || ' against ' || (challenge_person(case when u = new.created_by then new.opponent_id else new.created_by end) ->> 'name')
        || ' on ' || new.title || '. Tap to compare answers.', v_url, 'ch-' || new.id)
      from unnest(array[new.created_by, new.opponent_id]) u where u is not null;
    end if;
  end if;
  return new;
end;
$$;
revoke all on function public.challenges_push() from public, anon, authenticated;

drop trigger if exists challenges_push_trg on public.challenges;
create trigger challenges_push_trg after insert or update of status on public.challenges
  for each row execute function public.challenges_push();

-- A test message to the student's own devices, at most one a minute.
create or replace function public.push_test()
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare v_uid uuid := public.challenge_signed_in();
begin
  if not exists (select 1 from push_subscriptions where user_id = v_uid) then return false; end if;
  if exists (select 1 from push_queue where user_id = v_uid and tag = 'test' and created_at > now() - interval '1 minute') then return true; end if;
  insert into push_queue (user_id, kind, title, body, url, tag)
  values (v_uid, 'test', 'Notifications are on', 'You will hear here when a friend challenges you and when your streak is about to end.', '/challenges', 'test');
  return true;
end;
$$;

-- 3 Evening streak reminder (the daily job calls this once) ------------------------------------
-- Students who studied yesterday but not yet today, with a streak worth keeping, get one reminder a day.
create or replace function public.push_queue_streaks(p_key text)
returns int
language plpgsql
security definer
set search_path = public
as $$
declare
  v_today date := (now() at time zone 'Asia/Kolkata')::date;
  v_n int;
begin
  if not public.server_key_ok(p_key) then raise exception 'not allowed'; end if;
  insert into push_queue (user_id, kind, title, body, url, tag)
  select st.user_id, 'streak',
    'Your ' || st.current_streak || '-day streak ends at midnight',
    case when exists (select 1 from challenges c where c.opponent_id = st.user_id and c.status = 'pending' and c.accept_by > now())
         then 'A friend''s challenge is also waiting. Open the app to keep your streak.'
         else 'Do 10 quick questions now to keep it going.' end,
    '/dashboard', 'streak'
  from user_streaks st
  where st.current_streak >= 2 and st.last_day = v_today - 1
    and exists (select 1 from push_subscriptions s where s.user_id = st.user_id and s.streak)
    and not exists (select 1 from push_queue q where q.user_id = st.user_id and q.kind = 'streak' and q.created_at > now() - interval '20 hours');
  get diagnostics v_n = row_count;
  return v_n;
end;
$$;

-- 4 Sending (website only) ---------------------------------------------------------------------
-- Unsent messages from the last 2 days with every device they go to. Older ones are dropped as stale.
create or replace function public.push_take(p_key text, p_user uuid default null)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare v jsonb;
begin
  if not public.server_key_ok(p_key) then raise exception 'not allowed'; end if;
  delete from push_queue where (sent_at is not null and sent_at < now() - interval '14 days')
    or (sent_at is null and created_at < now() - interval '2 days');
  with taken as (
    update push_queue q set sent_at = now()
    where q.id in (select id from push_queue where sent_at is null and (p_user is null or user_id = p_user)
                   order by created_at limit 200 for update skip locked)
    returning q.*
  )
  select coalesce(jsonb_agg(jsonb_build_object(
      'title', t.title, 'body', t.body, 'url', t.url, 'tag', t.tag,
      'endpoint', s.endpoint, 'p256dh', s.p256dh, 'auth', s.auth)), '[]'::jsonb)
    into v
  from taken t join push_subscriptions s on s.user_id = t.user_id
   and (t.kind = 'test' or (t.kind = 'challenge' and s.challenges) or (t.kind = 'streak' and s.streak));
  return v;
end;
$$;

-- Devices the push service says are gone (unsubscribed or uninstalled).
create or replace function public.push_forget(p_key text, p_endpoints text[])
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.server_key_ok(p_key) then raise exception 'not allowed'; end if;
  delete from push_subscriptions where endpoint = any(p_endpoints);
end;
$$;

revoke all on function public.push_save(text, text, text, boolean, boolean) from public, anon;
revoke all on function public.push_remove(text) from public, anon;
revoke all on function public.push_status(text) from public, anon;
revoke all on function public.push_test() from public, anon;
revoke all on function public.push_queue_streaks(text) from public;
revoke all on function public.push_take(text, uuid) from public;
revoke all on function public.push_forget(text, text[]) from public;
grant execute on function public.push_save(text, text, text, boolean, boolean) to authenticated;
grant execute on function public.push_remove(text) to authenticated;
grant execute on function public.push_status(text) to authenticated;
grant execute on function public.push_test() to authenticated;
grant execute on function public.push_queue_streaks(text) to anon, authenticated;
grant execute on function public.push_take(text, uuid) to anon, authenticated;
grant execute on function public.push_forget(text, text[]) to anon, authenticated;

insert into public.schema_updates (name, ran_at) values ('0054_push_notifications', now()) on conflict (name) do nothing;
