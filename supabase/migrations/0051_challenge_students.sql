-- Challenges: pick an opponent from the list of students instead of typing a username.
-- The list shows the same names the leaderboard already shows to every student (0044).

-- Signed-up students other than the caller, most recently active first. Guests are left out.
create or replace function public.challenge_students()
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_uid uuid := challenge_signed_in();
begin
  return coalesce((
    select jsonb_agg(x.person || jsonb_build_object('active', x.active) order by x.active desc nulls last, x.person->>'name')
    from (
      select challenge_person(p.id) as person,
             (select max(a.started_at) from attempts a where a.user_id = p.id) as active
      from profiles p join auth.users u on u.id = p.id
      where p.id <> v_uid and not coalesce(u.is_anonymous, false)
      order by 2 desc nulls last
      limit 1000
    ) x
  ), '[]'::jsonb);
end;
$$;

-- A challenge against a student chosen from that list.
create or replace function public.create_challenge_vs(
  p_kind text, p_opponent uuid, p_paper uuid default null, p_batch int default 0,
  p_ref text default null, p_negative boolean default false
) returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := challenge_signed_in();
begin
  if p_opponent is null or not exists (
    select 1 from profiles p join auth.users u on u.id = p.id where p.id = p_opponent and not coalesce(u.is_anonymous, false)
  ) then
    raise exception 'Choose a student from the list';
  end if;
  if p_opponent = v_uid then raise exception 'You cannot challenge yourself'; end if;
  return challenge_create_core(v_uid, p_opponent, p_kind, p_paper, p_batch, p_ref, p_negative, null);
end;
$$;

revoke all on function public.challenge_students() from public, anon;
revoke all on function public.create_challenge_vs(text, uuid, uuid, int, text, boolean) from public, anon;
grant execute on function public.challenge_students() to authenticated;
grant execute on function public.create_challenge_vs(text, uuid, uuid, int, text, boolean) to authenticated;

insert into public.schema_updates (name, ran_at) values ('0051_challenge_students', now()) on conflict (name) do nothing;
