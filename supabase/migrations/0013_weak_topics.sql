-- Weak topics: a topic is weak after 10 answered questions below 80% accuracy.
--  * my_weak_topics(): for each weak topic, accuracy, per-difficulty accuracy, recently missed questions,
--    how many mistakes can be retried, and the topic's paper.
--  * start_mistakes_attempt now takes an optional topic, to retry only that topic's mistakes.

create or replace function public.my_weak_topics(p_below int default 80, p_min int default 10)
returns jsonb
language sql
stable
set search_path = public
as $$
  with weak as (
    select s.topic_id, s.attempted, s.correct
    from topic_stats s
    where s.user_id = auth.uid() and s.attempted >= p_min and s.correct * 100 < p_below * s.attempted
  ), rows as (
    select
      jsonb_build_object(
        'topic_id', w.topic_id,
        'name', t.name_en,
        'subject_id', sb.id,
        'subject', sb.name_en,
        'attempted', w.attempted,
        'correct', w.correct,
        'paper_id', (select p.id from papers p where p.status = 'published' and p.topic_id = w.topic_id order by p.title limit 1),
        'mistakes', (select count(*)::int from mistake_questions() m where m.topic_id = w.topic_id),
        'missed', coalesce((
          select jsonb_agg(x.stem)
          from (
            select qv.stem_en as stem
            from mistake_questions() m join question_versions qv on qv.id = m.version_id
            where m.topic_id = w.topic_id limit 3
          ) x
        ), '[]'::jsonb),
        'levels', coalesce((
          select jsonb_agg(jsonb_build_object('level', l.difficulty, 'answered', l.n, 'correct', l.c) order by l.difficulty)
          from (
            select q.difficulty, count(*)::int as n, count(*) filter (where aa.is_correct)::int as c
            from attempt_answers aa
            join attempts a on a.id = aa.attempt_id and a.status = 'submitted'
            join question_versions qv on qv.id = aa.question_version_id
            join questions q on q.id = qv.question_id
            where aa.user_id = auth.uid() and aa.selected_key is not null and q.topic_id = w.topic_id
            group by q.difficulty
          ) l
        ), '[]'::jsonb)
      ) as j,
      w.correct::numeric / w.attempted as pct,
      w.attempted
    from weak w
    join topics t on t.id = w.topic_id
    join subjects sb on sb.id = t.subject_id
  )
  select coalesce(jsonb_agg(j order by pct asc, attempted desc), '[]'::jsonb) from rows;
$$;

drop function if exists public.start_mistakes_attempt(int);
create or replace function public.start_mistakes_attempt(p_count int default 20, p_topic uuid default null)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_attempt uuid;
  v_track text;
  v_found int;
  v_open int;
begin
  if v_uid is null then raise exception 'not signed in'; end if;
  p_count := least(greatest(coalesce(p_count, 20), 5), 50);

  select count(*) into v_open from attempts where user_id = v_uid and status = 'in_progress';
  if v_open >= 30 then
    raise exception 'You have too many unfinished tests. Open the archive and submit some first.';
  end if;

  select m.track into v_track from mistake_questions() m where p_topic is null or m.topic_id = p_topic limit 1;
  if v_track is null then raise exception 'You have no mistakes to retry yet'; end if;

  insert into attempts (user_id, mode, track, topic_id, negative_marks, batch)
  values (v_uid, 'practice', v_track, p_topic, false, null)
  returning id into v_attempt;

  with picked as (
    select m.version_id, m.topic_id, m.subject_id
    from mistake_questions() m
    where p_topic is null or m.topic_id = p_topic
    order by random() limit p_count
  ), ins as (
    insert into attempt_questions (attempt_id, position, question_version_id, topic_id, subject_id)
    select v_attempt, row_number() over (order by random()), version_id, topic_id, subject_id from picked
    returning 1
  )
  select count(*) into v_found from ins;
  return v_attempt;
end;
$$;

revoke execute on function public.my_weak_topics(int, int) from public, anon;
revoke execute on function public.start_mistakes_attempt(int, uuid) from public, anon;
grant execute on function public.my_weak_topics(int, int) to authenticated;
grant execute on function public.start_mistakes_attempt(int, uuid) to authenticated;
