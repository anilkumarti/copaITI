-- Visulator: a student's marks on visual concepts (Learned, Revise later, Bookmarked).
-- The pictures and text live in the app's code and public folder; only these small marks are stored.
-- One row per concept the student has marked; a row with no mark left is deleted.
create table if not exists public.visual_marks (
  user_id uuid not null references auth.users(id) on delete cascade,
  item text not null check (item ~ '^[a-z0-9-]{1,40}/[a-z0-9-]{1,60}$'),
  learned boolean not null default false,
  revise boolean not null default false,
  starred boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (user_id, item)
);
alter table public.visual_marks enable row level security;

drop policy if exists visual_marks_own_select on public.visual_marks;
create policy visual_marks_own_select on public.visual_marks for select to authenticated using (user_id = auth.uid());
grant select on public.visual_marks to authenticated;

-- Turn one mark on or off. Writes go only through here, so the size limit cannot be skipped.
create or replace function public.set_visual_mark(p_item text, p_mark text, p_on boolean)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null then raise exception 'not signed in'; end if;
  if p_mark not in ('learned', 'revise', 'starred') then raise exception 'bad mark'; end if;
  if p_item is null or p_item !~ '^[a-z0-9-]{1,40}/[a-z0-9-]{1,60}$' then raise exception 'bad item'; end if;
  if p_on and not exists (select 1 from visual_marks where user_id = v_uid and item = p_item)
     and (select count(*) from visual_marks where user_id = v_uid) >= 2000 then
    raise exception 'Too many marks';
  end if;
  insert into visual_marks (user_id, item, learned, revise, starred)
  values (v_uid, p_item, p_mark = 'learned' and p_on, p_mark = 'revise' and p_on, p_mark = 'starred' and p_on)
  on conflict (user_id, item) do update set
    learned = case when p_mark = 'learned' then p_on else visual_marks.learned end,
    revise = case when p_mark = 'revise' then p_on else visual_marks.revise end,
    starred = case when p_mark = 'starred' then p_on else visual_marks.starred end,
    updated_at = now();
  delete from visual_marks where user_id = v_uid and item = p_item and not (learned or revise or starred);
end;
$$;
revoke all on function public.set_visual_mark(text, text, boolean) from public, anon;
grant execute on function public.set_visual_mark(text, text, boolean) to authenticated;
