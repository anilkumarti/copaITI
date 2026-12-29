-- Quick sets, round 4: the number and the picking follow each question's latest answer.
-- * The header number is "mistakes to fix": questions marked wrong whose latest answer is still wrong. It drops as soon
--   as one is answered right. Before, a mistake stayed counted until it was right on two separate days (step 2), so
--   the number hardly moved. The spaced checks (1, 3, 7, 16, 35 days) are unchanged; a fixed mistake still comes back
--   on its day as "check again", but no longer counts in the number.
-- * Picking order in each part: mistakes to fix that are due, then fixed mistakes due a check, then questions that
--   were guessed or unsure and are due, then new questions, then ones seen longest ago. Reviews not due yet are not
--   picked as reviews (answering early changes nothing), and a question answered in the last 12 hours comes last.
-- * Topic accuracy (weakest topics first, the chips, "You get N% right") uses latest answers, as topic_overview does.
-- Safe to run again.

-- ---- 1. Each question's latest marked answer for a student. p_before limits it to answers saved before a moment.
create or replace function public.latest_answers(p_uid uuid, p_before timestamptz default 'infinity')
returns table (question_id uuid, topic_id uuid, is_correct boolean, at timestamptz)
language sql
stable
security definer
set search_path = public
as $$
  select distinct on (qv.question_id) qv.question_id, q.topic_id, aa.is_correct, aa.updated_at
  from attempt_answers aa
  join question_versions qv on qv.id = aa.question_version_id
  join questions q on q.id = qv.question_id
  where aa.user_id = p_uid and aa.selected_key is not null and aa.is_correct is not null and aa.updated_at <= p_before
  order by qv.question_id, aa.updated_at desc;
$$;
revoke all on function public.latest_answers(uuid, timestamptz) from public, anon, authenticated;

-- ---- 2. Open reviews (not finished) of published questions, and whether the latest answer is right.
create or replace function public.quick_reviews(p_uid uuid)
returns table (question_id uuid, topic_id uuid, reason text, step int, due_on date, fixed boolean)
language sql
stable
security definer
set search_path = public
as $$
  select r.item_id, q.topic_id, r.reason, r.step, r.due_on, coalesce(la.is_correct, false)
  from review_items r
  join questions q on q.id = r.item_id and q.status = 'published' and q.current_version_id is not null
  left join latest_answers(p_uid) la on la.question_id = r.item_id
  where r.user_id = p_uid and r.kind = 'question' and r.due_on is not null;
$$;
revoke all on function public.quick_reviews(uuid) from public, anon, authenticated;

-- ---- 3. The header number: mistakes whose latest answer is still wrong.
create or replace function public.quick_badge()
returns int
language sql
stable
security definer
set search_path = public
as $$
  select count(*)::int from quick_reviews(auth.uid()) r where r.reason = 'wrong' and not r.fixed;
$$;

-- With the reviews due today, for the button's tooltip.
create or replace function public.quick_badge_detail()
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select jsonb_build_object(
    'fix', count(*) filter (where r.reason = 'wrong' and not r.fixed),
    'check', count(*) filter (where not (r.reason = 'wrong' and not r.fixed) and r.due_on <= (now() at time zone 'Asia/Kolkata')::date))
  from quick_reviews(auth.uid()) r;
$$;
revoke all on function public.quick_badge_detail() from public, anon;
grant execute on function public.quick_badge(), public.quick_badge_detail() to authenticated;

-- ---- 4. Topics being studied now (as in 0064), with latest-answer accuracy and mistakes to fix.
create or replace function public.quick_current_topics(p_uid uuid)
returns table (topic_id uuid, attempted int, correct int, mistakes int)
language sql
stable
security definer
set search_path = public
as $$
  with recent as (
    select distinct q.topic_id
    from attempt_answers aa
    join question_versions qv on qv.id = aa.question_version_id
    join questions q on q.id = qv.question_id
    where aa.user_id = p_uid and aa.selected_key is not null and aa.updated_at > now() - interval '14 days'
    union
    select ts.topic_id from topic_stats ts join topics t on t.id = ts.topic_id join profiles p on p.id = p_uid
    where ts.user_id = p_uid and ts.attempted > 0 and t.subject_id = any (coalesce(p.focus_subjects, '{}'))
  ), acc as (
    select la.topic_id, count(*)::int as n, count(*) filter (where la.is_correct)::int as c
    from latest_answers(p_uid) la join questions q on q.id = la.question_id and q.status = 'published'
    group by la.topic_id
  ), fix as (
    select r.topic_id, count(*)::int as n from quick_reviews(p_uid) r where r.reason = 'wrong' and not r.fixed group by r.topic_id
  )
  select r.topic_id, coalesce(acc.n, 0), coalesce(acc.c, 0), coalesce(fix.n, 0)
  from recent r left join acc on acc.topic_id = r.topic_id left join fix on fix.topic_id = r.topic_id;
$$;
revoke all on function public.quick_current_topics(uuid) from public, anon, authenticated;

-- ---- 5. Picking. Same shape as 0071 (current topics about 60%, earlier topics about 40%, then new questions in a
-- weak or focus area); what changed is the order inside each part, described at the top.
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
    select la.question_id, la.topic_id, la.at, la.is_correct from latest_answers(p_uid) la
  ), acc as (
    select a.topic_id, count(*)::int as n, count(*) filter (where a.is_correct)::int as c from answered a group by a.topic_id
  ), reviews as (
    -- Due reviews only: 1 a mistake to fix, 2 a fixed mistake to check again, 3 guessed or unsure before.
    select r.question_id, r.due_on, case when r.reason = 'wrong' and not r.fixed then 1 when r.reason = 'wrong' then 2 else 3 end as kind
    from quick_reviews(p_uid) r cross join me where r.due_on <= me.today
  ), to_fix as (
    select r.topic_id, count(*)::int as n from quick_reviews(p_uid) r where r.reason = 'wrong' and not r.fixed group by r.topic_id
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
    select p_topic, coalesce(acc.n, 0), coalesce(acc.c, 0)
    from (select 1) one left join acc on acc.topic_id = p_topic where p_topic is not null
  ), topic_weight as (
    -- Lower is weaker: accuracy in the topic, pulled down by each mistake still to fix.
    select ct.topic_id,
           coalesce(ct.correct::numeric / nullif(ct.attempted, 0), 0.5) - 0.05 * coalesce((select tf.n from to_fix tf where tf.topic_id = ct.topic_id), 0) as w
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
    select acc.topic_id from acc where acc.n >= 10 and acc.c * 100 < 80 * acc.n
  ), pool as (
    select q.id, q.current_version_id as vid, q.topic_id, q.subject_id,
      case
        when tw.topic_id is not null then 'C'
        when et.topic_id is not null then 'E'
        when p_topic is null and a.question_id is null
             and (q.topic_id in (select wa.topic_id from weak_anywhere wa) or q.subject_id = any (me.focus)) then 'F'
      end as bucket,
      -- 1-3 due reviews (see above), 4 new, 5 seen before, 6 answered in the last 12 hours.
      case when rv.kind is not null then rv.kind
           when a.question_id is null then 4
           when a.at > now() - interval '12 hours' then 6
           else 5 end as kind,
      tw.w, rv.due_on, a.at
    from questions q
    join subjects s on s.id = q.subject_id
    cross join me
    left join topic_weight tw on tw.topic_id = q.topic_id
    left join earlier_topics et on et.topic_id = q.topic_id
    left join reviews rv on rv.question_id = q.id
    left join answered a on a.question_id = q.id
    where q.status = 'published' and q.current_version_id is not null
      and (p_topic is null or q.topic_id = p_topic)
      and (s.slug <> 'ai-tools' or q.subject_id = any (me.focus) or q.topic_id = p_topic)
      and not in_open_exam(p_uid, q.current_version_id)
  ), quota as (
    -- The earlier part's share; a set on one topic has none. Reviews fill at most two thirds of the current part.
    select case when p_topic is null then round(p_count * 0.4)::int else 0 end as e_want,
           greatest(ceil(p_count * 2.0 / 3)::int, 1) as review_cap
  ), c_ranked as (
    select p.*, row_number() over (
             order by p.kind,
                      case when p.kind <= 3 then p.due_on end nulls last,
                      p.w nulls last,
                      case when p.kind in (5, 6) then p.at end nulls last,
                      random()) as rk,
           row_number() over (partition by p.kind <= 3 order by p.kind, p.due_on, random()) as review_rk
    from pool p where p.bucket = 'C'
  ), e_by_topic as (
    -- Each earlier topic's own order: reviews, then seen longest ago, then new, so old topics are revised first.
    select p.*, row_number() over (partition by p.topic_id order by case p.kind when 4 then 5 when 5 then 4 else p.kind end,
                                   p.due_on nulls last, p.at nulls last, random()) as trk,
           row_number() over (partition by p.kind <= 3 order by p.kind, p.due_on, random()) as review_rk
    from pool p where p.bucket = 'E'
  ), e_ranked as (
    -- One from each earlier topic in turn, answered-in-the-last-12-hours last.
    select e.*, row_number() over (order by e.kind = 6, e.trk, case e.kind when 4 then 5 when 5 then 4 else e.kind end, random()) as rk
    from e_by_topic e
    where not (e.kind <= 3 and e.review_rk > greatest(ceil((select e_want from quota) / 2.0)::int, 1))
  ), counts as (
    select (select count(*) from e_ranked)::int as e_avail,
           (select count(*) from c_ranked where not (kind <= 3 and review_rk > (select review_cap from quota)))::int as c_avail
  ), takes as (
    -- Current gets its share (or more when earlier has too few); earlier then fills up to the set size.
    select c_take, least(p_count - c_take, cn.e_avail) as e_take
    from counts cn, quota qu,
         lateral (select least(p_count - least(qu.e_want, cn.e_avail), cn.c_avail) as c_take) x
  ), c_pick as (
    select c.* from (
      select c.*, row_number() over (order by c.rk) as n
      from c_ranked c where not (c.kind <= 3 and c.review_rk > (select review_cap from quota))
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
    select e.vid, e.topic_id, e.subject_id, 6 + e.kind from e_pick e
    union all
    select f.vid, f.topic_id, f.subject_id, 13 from f_pick f
  )
  -- tier: 1-6 current (fix, check, unsure, new, seen, just answered), 7-12 earlier (the same), 13 new in a weak or focus area.
  select (row_number() over (order by md5(p.vid::text || clock_timestamp()::text)))::int, p.vid, p.topic_id, p.subject_id, p.tier
  from picked p;
$$;
revoke all on function public.quick_set_questions(uuid, int, uuid) from public, anon, authenticated;

-- ---- 6. A set as the popup shows it (as in 0064). Each question says why it was picked, from the state before the
-- set began: 'mistake' (latest answer wrong), 'check' (a mistake already fixed, back for a check) or 'review'
-- (guessed or unsure before). Topic accuracy uses latest answers.
create or replace function public.quick_set_json(p_uid uuid, p_attempt uuid)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  with a as (select * from attempts where id = p_attempt and user_id = p_uid),
  before as (select la.* from a, latest_answers(p_uid, a.started_at) la),
  acc as (
    select la.topic_id, count(*)::int as n, count(*) filter (where la.is_correct)::int as c
    from latest_answers(p_uid) la join questions q on q.id = la.question_id and q.status = 'published' group by la.topic_id
  )
  select jsonb_build_object(
    'attempt', a.id,
    'size', (select quick_set_size from profiles where id = p_uid),
    'topic', a.topic_id,
    'topic_name', (select name_en from topics where id = a.topic_id),
    'questions', (
      select jsonb_agg(jsonb_build_object(
        'pos', aq.position, 'vid', qv.id, 'stem_en', qv.stem_en, 'stem_hi', qv.stem_hi, 'hi_status', qv.hi_status,
        'options', qv.options, 'topic_id', aq.topic_id, 'topic_en', t.name_en, 'topic_hi', t.name_hi,
        'picked', aq.revealed_key,
        'correct_key', case when aq.revealed_at is not null then qk.correct_key end,
        'explanation_en', case when aq.revealed_at is not null then qk.explanation_en end,
        'explanation_hi', case when aq.revealed_at is not null then qk.explanation_hi end,
        'mistake', coalesce(r.reason = 'wrong' and not coalesce(b.is_correct, false), false),
        'check', coalesce(r.reason = 'wrong' and coalesce(b.is_correct, false), false),
        'review', coalesce(r.reason in ('guessed', 'unsure'), false),
        'seen', b.question_id is not null,
        'topic_pct', (select round(100.0 * acc.c / acc.n)::int from acc where acc.topic_id = aq.topic_id and acc.n > 0)
      ) order by aq.position)
      from attempt_questions aq
      join question_versions qv on qv.id = aq.question_version_id
      join questions q on q.id = qv.question_id
      join topics t on t.id = aq.topic_id
      join question_keys qk on qk.question_version_id = qv.id
      left join before b on b.question_id = q.id
      left join review_items r on r.user_id = p_uid and r.kind = 'question' and r.item_id = q.id and r.created_at < a.started_at
      where aq.attempt_id = a.id),
    'topics', coalesce((
      select jsonb_agg(jsonb_build_object('id', c.topic_id, 'name', t.name_en, 'name_hi', t.name_hi, 'mistakes', c.mistakes,
               'pct', case when c.attempted > 0 then round(100.0 * c.correct / c.attempted)::int end)
             order by c.mistakes desc, (c.correct::numeric / nullif(c.attempted, 0)) nulls last)
      from (select * from quick_current_topics(p_uid) order by mistakes desc, (correct::numeric / nullif(attempted, 0)) nulls last limit 8) c
      join topics t on t.id = c.topic_id), '[]'::jsonb))
  from a;
$$;
revoke all on function public.quick_set_json(uuid, uuid) from public, anon, authenticated;

insert into public.schema_updates (name, ran_at) values ('0077_quick_set_latest', now()) on conflict (name) do nothing;
