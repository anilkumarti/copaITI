-- Lets an admin make another account an admin (or back to a normal user) from the admin panel.
create table if not exists public.admin_role_changes (
  id uuid primary key default gen_random_uuid(),
  admin_id uuid not null,
  target_id uuid not null,
  target_email text not null,
  new_role text not null,
  changed_at timestamptz not null default now()
);
alter table public.admin_role_changes enable row level security;
drop policy if exists admin_role_changes_read on public.admin_role_changes;
create policy admin_role_changes_read on public.admin_role_changes for select to authenticated using (public.is_admin());
revoke all on public.admin_role_changes from anon;
revoke insert, update, delete on public.admin_role_changes from authenticated;

create or replace function public.admin_set_user_role(p_email text, p_role text)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id uuid;
  v_email text;
begin
  if not public.is_admin() then raise exception 'admin only'; end if;
  if p_role not in ('admin', 'user') then raise exception 'role must be admin or user'; end if;
  select id, email into v_id, v_email from auth.users where lower(email) = lower(btrim(p_email)) limit 1;
  if v_id is null then raise exception 'No account with that email'; end if;
  if (select coalesce(is_anonymous, false) from auth.users where id = v_id) then raise exception 'Guest accounts cannot be admins'; end if;
  -- Nobody can remove their own admin role, so the site is never left without a way in.
  if v_id = auth.uid() and p_role <> 'admin' then raise exception 'You cannot remove your own admin access'; end if;

  update profiles set role = p_role where id = v_id;
  if not found then raise exception 'That account has no profile yet'; end if;
  insert into public.admin_role_changes (admin_id, target_id, target_email, new_role) values (auth.uid(), v_id, v_email, p_role);
  return v_email;
end;
$$;

create or replace function public.admin_list_admins()
returns table (id uuid, email text, name text)
language sql
stable
security definer
set search_path = public
as $$
  select p.id, u.email::text, p.display_name
  from profiles p join auth.users u on u.id = p.id
  where p.role = 'admin' and public.is_admin()
  order by u.email;
$$;

revoke execute on function public.admin_set_user_role(text, text) from public, anon;
revoke execute on function public.admin_list_admins() from public, anon;
grant execute on function public.admin_set_user_role(text, text) to authenticated;
grant execute on function public.admin_list_admins() to authenticated;
