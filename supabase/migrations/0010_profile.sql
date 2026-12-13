-- Profile page: optional phone number, and self-service account deletion.

alter table public.profiles
  add column if not exists phone text check (phone is null or phone ~ '^\+?[0-9 ]{7,15}$');

grant update (phone) on public.profiles to authenticated;

-- Deletes the caller's own account and, through the foreign keys, all their results.
-- Admins are refused so the last admin cannot lock the site out by accident.
create or replace function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  if exists (select 1 from profiles where id = auth.uid() and role = 'admin') then
    raise exception 'admin accounts cannot be deleted here';
  end if;
  delete from auth.users where id = auth.uid();
end;
$$;

revoke execute on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
