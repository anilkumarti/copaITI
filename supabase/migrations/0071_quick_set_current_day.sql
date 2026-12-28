-- Quick sets, round 3b: "current" means the topics of the latest study day, not the whole last 14 days.
-- On the live data an active student had practised all 49 of their topics within 14 days, so 0070 found no
-- earlier topics and every set was current-topic only. Now the current part is the topics answered within a day
-- of the student's latest answer (at most the 6 most recent, always at least one); every other topic they have
-- learnt is "earlier" and gets about 40% of the set. The topic chips in the popup are unchanged. Safe to run again.

create or replace function public.quick_set_questions(p_uid uuid, p_count int, p_topic uuid default null)
returns table (pos int, vid uuid, topic_id uuid, subject_id uuid, tier int)
language sql
stable
security definer
set search_path = public
as $$
  with me as (
    select coalesce(p.focus_subjects, '{}') as focus, (now() at time zone 'Asia/Kolkata')::date as today
    from profiles p where p.id = p_uid
  ), answered as (
    select q.id as question_id, q.topic_id, max(aa.updated_at) as at
    from attempt_answers aa
    join question_versions qv on qv.id = aa.question_version_id
    join questions q on q.id = qv.question_id
    where aa.user_id = p_uid and aa.selected_key is not null
    group by q.id, q.topic_id
  ), mistakes as (
    select r.item_id as question_id, r.topic_id, r.due_on
    from review_items r
    where r.user_id = p_uid and r.kind = 'question' and r.reason = 'wrong' and r.step < 2 and r.due_on is not null
  ), current_topics as (
    -- Current: the topics of the latest study day (answered within a day of the latest answer), at most the 6 most recent.
    select c.topic_id, c.attempted, c.correct
    from (
      select c.*, la.at, max(la.at) over () as latest, row_number() over (order by la.at desc nulls last) as rn
      from quick_current_topics(p_uid) c
      left join (select an.topic_id, max(an.at) as at from answered an group by an.topic_id) la on la.topic_id = c.topic_id
    ) c
    where p_topic is null and (c.rn = 1 or (c.rn <= 6 and c.at > c.latest - interval '1 day'))
    union all
    select p_topic, coalesce(ts.attempted, 0), coalesce(ts.correct, 0)
    from (select 1) one left join topic_stats ts on ts.user_id = p_uid and ts.topic_id = p_topic where p_topic is not null
  ), topic_weight as (
    -- Lower is weaker: accuracy in the topic, pulled down by each open mistake.
    select ct.topic_id,
           coalesce(ct.correct::numeric / nullif(ct.attempted, 0), 0.5)
             - 0.05 * (select count(*) from mistakes m where m.topic_id = ct.topic_id) as w
    from current_topics ct
  ), earlier_topics as (
    -- Learnt before: any topic with answered questions or totals, that is not a current topic.
    select x.topic_id from (
      select ts.topic_id from topic_stats ts where ts.user_id = p_uid and ts.attempted > 0
      union
      select a.topic_id from answered a
    ) x
    where p_topic is null and x.topic_id is not null and x.topic_id not in (select ct.topic_id from current_topics ct)
  ), weak_anywhere as (
    select ts.topic_id from topic_stats ts where ts.user_id = p_uid and ts.attempted >= 10 and ts.correct * 100 < 80 * ts.attempted
  ), pool as (
    select q.id, q.current_version_id as vid, q.topic_id, q.subject_id,
      case
        when tw.topic_id is not null then 'C'
        when et.topic_id is not null then 'E'
        when p_topic is null and a.question_id is null
             and (q.topic_id in (select wa.topic_id from weak_anywhere wa) or q.subject_id = any (me.focus)) then 'F'
      end as bucket,
      case when m.question_id is not null then 1 when a.question_id is null then 2 else 3 end as kind,
      tw.w, m.due_on, a.at
    from questions q
    join subjects s on s.id = q.subject_id
    cross join me
    left join topic_weight tw on tw.topic_id = q.topic_id
    left join earlier_topics et on et.topic_id = q.topic_id
    left join mistakes m on m.question_id = q.id
    left join answered a on a.question_id = q.id
    where q.status = 'published' and q.current_version_id is not null
      and (p_topic is null or q.topic_id = p_topic)
      and (s.slug <> 'ai-tools' or q.subject_id = any (me.focus) or q.topic_id = p_topic)
      and not in_open_exam(p_uid, q.current_version_id)
  ), quota as (
    -- The earlier part's share; a set on one topic has none.
    select case when p_topic is null then round(p_count * 0.4)::int else 0 end as e_want,
           greatest(ceil(p_count * 2.0 / 3)::int, 1) as mistake_cap
  ), c_ranked as (
    select p.*, row_number() over (
             order by p.kind,
                      case when p.kind = 1 then (p.due_on <= (select today from me))::int end desc,
                      p.w nulls last,
                      case when p.kind = 3 then p.at end nulls last,
                      random()) as rk,
           row_number() over (partition by p.kind = 1 order by p.due_on, random()) as mistake_rk
    from pool p where p.bucket = 'C'
  ), e_by_topic as (
    -- Each earlier topic's own order, so the first picks come one from each topic.
    select p.*, row_number() over (partition by p.topic_id order by p.kind = 2, p.kind, p.due_on nulls last, p.at nulls last, random()) as trk,
           row_number() over (partition by p.kind = 1 order by p.due_on, random()) as mistake_rk
    from pool p where p.bucket = 'E'
  ), e_ranked as (
    -- Old mistakes, then questions answered longest ago, then new ones, one topic at a time.
    select e.*, row_number() over (order by e.kind = 2, e.trk, e.kind, random()) as rk
    from e_by_topic e
    where not (e.kind = 1 and e.mistake_rk > greatest(ceil((select e_want from quota) / 2.0)::int, 1))
  ), counts as (
    select (select count(*) from e_ranked)::int as e_avail,
           (select count(*) from c_ranked where not (kind = 1 and mistake_rk > (select mistake_cap from quota)))::int as c_avail
  ), takes as (
    -- Current gets its share (or more when earlier has too few); earlier then fills up to the set size.
    select c_take, least(p_count - c_take, cn.e_avail) as e_take
    from counts cn, quota qu,
         lateral (select least(p_count - least(qu.e_want, cn.e_avail), cn.c_avail) as c_take) x
  ), c_pick as (
    select c.* from (
      select c.*, row_number() over (order by c.rk) as n
      from c_ranked c where not (c.kind = 1 and c.mistake_rk > (select mistake_cap from quota))
    ) c where c.n <= (select c_take from takes)
  ), e_pick as (
    select e.* from e_ranked e where e.rk <= (select e_take from takes)
  ), f_pick as (
    select f.* from (
      select p.*, row_number() over (order by random()) as n from pool p where p.bucket = 'F'
    ) f where f.n <= p_count - (select c_take + e_take from takes)
  ), picked as (
    select c.vid, c.topic_id, c.subject_id, c.kind as tier from c_pick c
    union all
    select e.vid, e.topic_id, e.subject_id, 3 + e.kind from e_pick e
    union all
    select f.vid, f.topic_id, f.subject_id, 7 from f_pick f
  )
  -- tier: 1-3 current (mistake, new, seen), 4-6 earlier (mistake, new, seen), 7 new in a weak or focus area.
  select (row_number() over (order by md5(p.vid::text || clock_timestamp()::text)))::int, p.vid, p.topic_id, p.subject_id, p.tier
  from picked p;
$$;
revoke all on function public.quick_set_questions(uuid, int, uuid) from public, anon, authenticated;

insert into public.schema_updates (name, ran_at) values ('0071_quick_set_current_day', now()) on conflict (name) do nothing;
