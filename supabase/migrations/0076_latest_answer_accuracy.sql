-- Accuracy on the Learn, Practice, Progress and Performance pages counts each question once,
-- by the student's latest answer. Before, it added up every answer ever given (topic_stats), so a
-- mistake answered right later still counted as wrong once and the percentage hardly moved.
-- Same columns as before; only "attempted" (questions answered) and "correct" (of those, right now) change.
-- topic_stats itself is unchanged.

create or replace function public.topic_overview()
returns table (topic_id uuid, topic_slug text, name_en text, name_hi text, subject_id uuid, subject_slug text, subject_en text, subject_hi text,
  track text, subject_order int, topic_order int, available int, attempted int, correct int, seen int, subtopics int, subtopics_done int, cards int, note_id uuid)
language sql
stable
security definer
set search_path = public
as $$
  with me as (select auth.uid() as uid),
  avail as (
    select q.topic_id as tid, count(*)::int as n from questions q where q.status = 'published' and q.current_version_id is not null group by q.topic_id
  ), latest as (
    -- Each question counts once, by the student's most recent answer: a mistake answered right later counts as right.
    select distinct on (q.id) q.topic_id as tid, aa.is_correct
    from attempt_answers aa
    join me on me.uid = aa.user_id
    join attempts a on a.id = aa.attempt_id and a.status = 'submitted'
    join question_versions qv on qv.id = aa.question_version_id
    join questions q on q.id = qv.question_id and q.status = 'published'
    where aa.selected_key is not null and aa.is_correct is not null
    order by q.id, a.submitted_at desc, aa.attempt_id desc
  ), acc as (
    select tid, count(*)::int as attempted, count(*) filter (where is_correct)::int as correct from latest group by tid
  ), seen as (
    select q.topic_id as tid, count(distinct q.id)::int as n
    from attempt_answers aa
    join me on me.uid = aa.user_id
    join attempts a on a.id = aa.attempt_id and a.status = 'submitted'
    join question_versions qv on qv.id = aa.question_version_id
    join questions q on q.id = qv.question_id and q.status = 'published'
    where aa.selected_key is not null
    group by q.topic_id
  ), subs as (
    select st.topic_id as tid, count(*)::int as n, count(p.subtopic_id) filter (where p.status = 'done')::int as done
    from syllabus_subtopics st cross join me left join syllabus_progress p on p.subtopic_id = st.id and p.user_id = me.uid
    group by st.topic_id
  ), deck as (
    select f.topic_id as tid, count(*)::int as n from flashcards f where f.status = 'published' group by f.topic_id
  ), note as (
    select distinct on (n.topic_id) n.topic_id as tid, n.id
    from notes n where n.official and n.status = 'published'
    order by n.topic_id, (n.title like '%: exam notes') desc, n.created_at
  )
  select t.id, t.slug, t.name_en, t.name_hi, s.id, s.slug, s.name_en, s.name_hi, s.track, s.sort_order, t.sort_order,
         coalesce(avail.n, 0), coalesce(acc.attempted, 0), coalesce(acc.correct, 0), coalesce(seen.n, 0),
         coalesce(subs.n, 0), coalesce(subs.done, 0), coalesce(deck.n, 0), note.id
  from topics t
  join subjects s on s.id = t.subject_id
  cross join me
  left join avail on avail.tid = t.id
  left join acc on acc.tid = t.id
  left join seen on seen.tid = t.id
  left join subs on subs.tid = t.id
  left join deck on deck.tid = t.id
  left join note on note.tid = t.id
  where me.uid is not null
  order by (s.track = 'trade') desc, s.sort_order, t.sort_order;
$$;
revoke all on function public.topic_overview() from public, anon;
grant execute on function public.topic_overview() to authenticated;
