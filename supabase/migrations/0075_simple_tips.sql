-- "In simple words" tips on note headings: on for everyone, and each student can switch them off in the profile.
-- Safe to run again.

alter table public.profiles add column if not exists simple_tips boolean not null default true;
grant update (simple_tips) on public.profiles to authenticated;

insert into public.schema_updates (name, ran_at) values ('0075_simple_tips', now()) on conflict (name) do nothing;
