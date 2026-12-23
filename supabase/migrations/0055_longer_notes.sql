-- Fuller exam notes: a topic note may now be up to 20,000 characters (it was 8,000), and its Hindi text up to 40,000.
alter table public.notes drop constraint if exists notes_body_check;
alter table public.notes add constraint notes_body_check check (char_length(body) between 20 and 20000);
alter table public.notes drop constraint if exists notes_body_hi_check;
alter table public.notes add constraint notes_body_hi_check check (char_length(body_hi) <= 40000);

insert into public.schema_updates (name, ran_at) values ('0055_longer_notes', now()) on conflict (name) do nothing;
