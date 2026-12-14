-- AI-found exam notices (Groq web search). Per-user rows so a student can only ever write their own list;
-- there is no shared write path that could be abused to show fake notices to everyone.
create table if not exists public.notices_state (
  user_id uuid primary key references auth.users(id) on delete cascade,
  last_checked timestamptz not null default 'epoch',
  last_status text
);
create table if not exists public.exam_notices (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(title) between 5 and 200),
  summary text check (char_length(summary) <= 400),
  url text not null check (url ~* '^https://' and char_length(url) <= 500),
  source text check (char_length(source) <= 80),
  news_date date,
  found_at timestamptz not null default now(),
  is_read boolean not null default false,
  unique (user_id, url)
);
create index if not exists exam_notices_user_idx on public.exam_notices (user_id, found_at desc);

alter table public.notices_state enable row level security;
alter table public.exam_notices enable row level security;
drop policy if exists notices_state_none on public.notices_state;
drop policy if exists exam_notices_read on public.exam_notices;
create policy exam_notices_read on public.exam_notices for select to authenticated using (user_id = auth.uid());
-- no insert/update/delete policies: every write goes through the functions below.

-- True when this student is due a fresh search (at most once per p_hours). Claims the slot so parallel tabs do not double-call.
create or replace function public.notices_begin(p_hours int default 3)
returns boolean language plpgsql security definer set search_path = public as $$
declare v_ok boolean;
begin
  if auth.uid() is null then return false; end if;
  insert into notices_state (user_id) values (auth.uid()) on conflict do nothing;
  update notices_state set last_checked = now()
   where user_id = auth.uid() and last_checked < now() - make_interval(hours => greatest(p_hours, 1))
  returning true into v_ok;
  return coalesce(v_ok, false);
end $$;

create or replace function public.notices_save(p_items jsonb, p_status text default 'ok')
returns int language plpgsql security definer set search_path = public as $$
declare v_item jsonb; v_n int := 0; v_rows int; v_date date;
begin
  if auth.uid() is null then return 0; end if;
  update notices_state set last_status = left(coalesce(p_status, 'ok'), 120) where user_id = auth.uid();
  if jsonb_typeof(p_items) <> 'array' then return 0; end if;
  for v_item in select value from jsonb_array_elements(p_items) limit 8 loop
    v_date := null;
    begin v_date := nullif(v_item->>'date', '')::date; exception when others then v_date := null; end;
    begin
      insert into exam_notices (user_id, title, summary, url, source, news_date)
      values (auth.uid(), left(v_item->>'title', 200), left(v_item->>'summary', 400), v_item->>'url', left(v_item->>'source', 80),
              v_date)
      on conflict (user_id, url) do nothing;
      get diagnostics v_rows = row_count; v_n := v_n + v_rows;
    exception when others then null; -- skip one bad item, keep the rest
    end;
  end loop;
  delete from exam_notices where user_id = auth.uid() and id not in (
    select id from exam_notices where user_id = auth.uid() order by found_at desc, news_date desc nulls last limit 30);
  return v_n;
end $$;

create or replace function public.notices_mark_read()
returns void language sql security definer set search_path = public as $$
  update exam_notices set is_read = true where user_id = auth.uid() and not is_read;
$$;

revoke all on function public.notices_begin(int), public.notices_save(jsonb, text), public.notices_mark_read() from public, anon;
grant execute on function public.notices_begin(int), public.notices_save(jsonb, text), public.notices_mark_read() to authenticated;
