-- Published question counts per subject and topic, for the practice pages.
-- Runs with the caller's rights, so students only count what they can already read.
create or replace function public.practice_counts()
returns table (subject_id uuid, topic_id uuid, n int)
language sql
stable
set search_path = public
as $$
  select q.subject_id, q.topic_id, count(*)::int
  from questions q
  where q.status = 'published' and q.current_version_id is not null
  group by q.subject_id, q.topic_id;
$$;

revoke execute on function public.practice_counts() from public, anon;
grant execute on function public.practice_counts() to authenticated;
