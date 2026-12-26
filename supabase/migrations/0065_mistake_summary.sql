-- Revise page: open mistakes by topic, what changed this week, and a sheet of every open mistake with its answer.
-- An open mistake is a question answered wrong and not yet right on two different days (as in review_status).
-- Safe to run again.

-- ---- 1. The worst topics, and this week's change.
-- Fixed this week: reached the second right day in the last 7 days (step 2 now, last reviewed this week).
-- Wrong this week: answered wrong in the last 7 days and still open (new, or wrong again).
create or replace function public.mistake_summary()
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  with mine as (
    select r.* from review_items r
    where r.user_id = auth.uid() and r.kind = 'question' and r.reason = 'wrong'
  ), open as (
    select * from mine where step < 2 and due_on is not null
  )
  select jsonb_build_object(
    'total', (select count(*) from open),
    'fixed_week', (select count(*) from mine where step = 2 and reviewed_at > now() - interval '7 days'),
    'wrong_week', (select count(*) from open where step = 0 and reviewed_at > now() - interval '7 days'),
    'topics', coalesce((
      select jsonb_agg(jsonb_build_object('id', x.topic_id, 'name', t.name_en, 'name_hi', t.name_hi, 'subject', s.name_en, 'n', x.n) order by x.n desc, t.name_en)
      from (select topic_id, count(*)::int as n from open group by topic_id order by count(*) desc limit 6) x
      join topics t on t.id = x.topic_id
      join subjects s on s.id = t.subject_id), '[]'::jsonb),
    'topic_count', (select count(distinct topic_id) from open));
$$;

-- ---- 2. Every open mistake with the right answer and why, grouped by topic (most mistakes first).
-- The student has already seen these answers in their results. Questions in a timed test still open are left out.
create or replace function public.weak_points()
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  with open as (
    select r.item_id, r.topic_id, r.lapses
    from review_items r
    where r.user_id = auth.uid() and r.kind = 'question' and r.reason = 'wrong' and r.step < 2 and r.due_on is not null
  ), rows as (
    select o.topic_id, o.lapses, q.id as question_id, qv.stem_en, qv.stem_hi, qv.hi_status,
           qk.correct_key,
           (select opt->>'en' from jsonb_array_elements(qv.options) opt where opt->>'key' = qk.correct_key) as answer_en,
           (select opt->>'hi' from jsonb_array_elements(qv.options) opt where opt->>'key' = qk.correct_key) as answer_hi,
           qk.explanation_en, qk.explanation_hi
    from open o
    join questions q on q.id = o.item_id and q.status = 'published' and q.current_version_id is not null
    join question_versions qv on qv.id = q.current_version_id
    join question_keys qk on qk.question_version_id = qv.id
    where not in_open_exam(auth.uid(), qv.id)
  ), by_topic as (
    select r.topic_id, count(*) as n,
           jsonb_agg(jsonb_build_object(
             'id', r.question_id, 'stem_en', r.stem_en, 'stem_hi', case when r.hi_status = 'approved' then r.stem_hi end,
             'key', r.correct_key, 'answer_en', r.answer_en, 'answer_hi', case when r.hi_status = 'approved' then r.answer_hi end,
             'explanation_en', r.explanation_en, 'explanation_hi', case when r.hi_status = 'approved' then r.explanation_hi end,
             'times', r.lapses) order by r.lapses desc, r.stem_en) as items
    from rows r group by r.topic_id
  )
  select coalesce(jsonb_agg(jsonb_build_object('id', b.topic_id, 'name', t.name_en, 'name_hi', t.name_hi, 'subject', s.name_en, 'items', b.items)
                            order by b.n desc, t.name_en), '[]'::jsonb)
  from by_topic b join topics t on t.id = b.topic_id join subjects s on s.id = t.subject_id;
$$;

revoke all on function public.mistake_summary(), public.weak_points() from public, anon;
grant execute on function public.mistake_summary(), public.weak_points() to authenticated;

insert into public.schema_updates (name, ran_at) values ('0065_mistake_summary', now()) on conflict (name) do nothing;
