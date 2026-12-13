-- Lets an admin set a new password for any user, from the admin panel.
-- The password is hashed inside the database (bcrypt, the same as Supabase Auth) and is never stored or logged in plain text.
create extension if not exists pgcrypto with schema extensions;

create table if not exists public.admin_password_changes (
  id uuid primary key default gen_random_uuid(),
  admin_id uuid not null,
  target_id uuid not null,
  target_email text not null,
  changed_at timestamptz not null default now()
);
alter table public.admin_password_changes enable row level security;
drop policy if exists admin_password_changes_read on public.admin_password_changes;
create policy admin_password_changes_read on public.admin_password_changes for select to authenticated using (public.is_admin());
revoke all on public.admin_password_changes from anon;
revoke insert, update, delete on public.admin_password_changes from authenticated;

create or replace function public.admin_set_user_password(p_email text, p_password text)
returns text
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_id uuid;
  v_email text;
begin
  if not public.is_admin() then raise exception 'admin only'; end if;
  if length(p_password) < 8 or p_password !~ '[A-Za-z]' or p_password !~ '[0-9]' then
    raise exception 'Password needs at least 8 characters, with a letter and a number';
  end if;
  select id, email into v_id, v_email from auth.users where lower(email) = lower(btrim(p_email)) limit 1;
  if v_id is null then raise exception 'No account with that email'; end if;

  update auth.users
     set encrypted_password = crypt(p_password, gen_salt('bf')), updated_at = now()
   where id = v_id;
  -- Sign the user out everywhere so the old password stops working at once.
  delete from auth.sessions where user_id = v_id;

  insert into public.admin_password_changes (admin_id, target_id, target_email) values (auth.uid(), v_id, v_email);
  return v_email;
end;
$$;

revoke execute on function public.admin_set_user_password(text, text) from public, anon;
grant execute on function public.admin_set_user_password(text, text) to authenticated;
