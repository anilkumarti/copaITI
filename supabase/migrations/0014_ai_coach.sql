-- AI coach support. Groq is called only from the server; this migration holds what it needs:
--  * ai_insights: the latest coach report per student (cached, so we only call the AI when something changed)
--  * ai_explanations: "why you got it wrong" text, cached per student so each is generated once
--  * ai_usage + ai_take_call(): per-student and site-wide daily call limits, so the free tier is never drained
--  * my_coach_input(): the compact numbers the coach is given (all analysis is done here in SQL, not by the AI)
-- Days are counted in India time (Asia/Kolkata).

create table if not exists public.ai_insights (
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null,
  answered_at int not null default 0,
  output jsonb not null,
  created_at timestamptz not null default now(),
  primary key (user_id, kind)
);
create table if not exists public.ai_explanations (
  user_id uuid not null references auth.users(id) on delete cascade,
  cache_key text not null,
  body text not null check (char_length(body) between 1 and 1200),
  created_at timestamptz not null default now(),
  primary key (user_id, cache_key)
);
create table if not exists public.ai_usage (
  day date not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null,
  n int not null default 0,
  primary key (day, user_id, kind)
);

alter table public.ai_insights enable row level security;
alter table public.ai_explanations enable row level security;
alter table public.ai_usage enable row level security;

drop policy if exists ai_insights_own on public.ai_insights;
create policy ai_insights_own on public.ai_insights for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists ai_explanations_own on public.ai_explanations;
create policy ai_explanations_own on public.ai_explanations for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
-- ai_usage has no policy: only ai_take_call() touches it.

-- Reserves one AI call if the student and the site are both under today's limits. Guests never get one.
create or replace function public.ai_take_call(p_kind text, p_user_cap int default 3, p_global_cap int default 800)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_day date := (now() at time zone 'Asia/Kolkata')::date;
  v_mine int;
  v_all int;
begin
  if auth.uid() is null or coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false) then return false; end if;
  select coalesce(sum(n), 0) into v_all from ai_usage where day = v_day;
  if v_all >= p_global_cap then return false; end if;
  select coalesce(n, 0) into v_mine from ai_usage where day = v_day and user_id = auth.uid() and kind = p_kind;
  if coalesce(v_mine, 0) >= p_user_cap then return false; end if;
  insert into ai_usage (day, user_id, kind, n) values (v_day, auth.uid(), p_kind, 1)
  on conflict (day, user_id, kind) do update set n = ai_usage.n + 1;
  return true;
end;
$$;

-- Everything the coach is told about the student, already analysed. No names or emails.
create or replace function public.my_coach_input()
returns jsonb
language sql
stable
set search_path = public
as $$
  with me as (select auth.uid() as uid, (now() at time zone 'Asia/Kolkata')::date as today),
  ans as (
    select aa.is_correct, aa.time_spent_ms, q.topic_id, q.difficulty
    from attempt_answers aa
    join attempts a on a.id = aa.attempt_id and a.status = 'submitted'
    join question_versions qv on qv.id = aa.question_version_id
    join questions q on q.id = qv.question_id, me
    where aa.user_id = me.uid and aa.selected_key is not null
  ),
  overall as (
    select count(*)::int as n,
           count(*) filter (where is_correct)::int as c,
           round(avg(nullif(time_spent_ms, 0)) / 1000.0)::int as avg_sec,
           count(*) filter (where not is_correct)::int as wrong,
           count(*) filter (where not is_correct and time_spent_ms between 1 and 8000)::int as fast_wrong
    from ans
  ),
  per_topic as (
    select t.id as topic_id, t.name_en as name, s.name_en as subject,
           count(*)::int as n, count(*) filter (where a.is_correct)::int as c,
           round(avg(nullif(a.time_spent_ms, 0)) / 1000.0)::int as avg_sec,
           count(*) filter (where not a.is_correct and a.time_spent_ms between 1 and 8000)::int as fast_wrong,
           (select jsonb_agg(jsonb_build_object('level', l.d, 'n', l.n, 'c', l.c) order by l.d)
              from (select x.difficulty as d, count(*)::int as n, count(*) filter (where x.is_correct)::int as c
                    from ans x where x.topic_id = t.id group by x.difficulty) l) as levels
    from ans a join topics t on t.id = a.topic_id join subjects s on s.id = t.subject_id
    group by t.id, t.name_en, s.name_en
    having count(*) >= 5
  ),
  weak as (select * from per_topic order by c::numeric / n asc, n desc limit 6),
  strong as (select * from per_topic where c::numeric / n >= 0.8 order by c::numeric / n desc, n desc limit 3),
  trend as (
    select coalesce(jsonb_agg(p order by at), '[]'::jsonb) as j
    from (select round(100 * a.score / nullif(a.max_score, 0))::int as p, a.submitted_at as at
          from attempts a, me where a.user_id = me.uid and a.status = 'submitted' and a.max_score > 0
          order by a.submitted_at desc limit 6) x
  ),
  skipped as (
    select coalesce(sum(a.unattempted), 0)::int as u, coalesce(sum(a.correct + a.incorrect + a.unattempted), 0)::int as total
    from attempts a, me where a.user_id = me.uid and a.status = 'submitted' and a.mode = 'exam'
  ),
  missed as (
    select coalesce(jsonb_agg(left(x.stem, 140)), '[]'::jsonb) as j
    from (select qv.stem_en as stem
          from mistake_questions() m join question_versions qv on qv.id = m.version_id
          where m.topic_id in (select topic_id from weak) limit 6) x
  )
  select jsonb_build_object(
    'answered_total', (select n from overall),
    'accuracy', (select case when n > 0 then round(100.0 * c / n)::int end from overall),
    'avg_sec', (select avg_sec from overall),
    'wrong', (select wrong from overall),
    'fast_wrong', (select fast_wrong from overall),
    'exam_skip_pct', (select case when total > 0 then round(100.0 * u / total)::int end from skipped),
    'trend', (select j from trend),
    'days_to_exam', (select (p.target_date - (select today from me)) from profiles p where p.id = (select uid from me)),
    'streak', (select current_streak from user_streaks where user_id = (select uid from me)),
    'weak', coalesce((select jsonb_agg(to_jsonb(w) order by w.c::numeric / w.n) from weak w), '[]'::jsonb),
    'strong', coalesce((select jsonb_agg(to_jsonb(s)) from strong s), '[]'::jsonb),
    'missed', (select j from missed)
  );
$$;

revoke execute on function public.ai_take_call(text, int, int) from public, anon;
revoke execute on function public.my_coach_input() from public, anon;
grant execute on function public.ai_take_call(text, int, int) to authenticated;
grant execute on function public.my_coach_input() to authenticated;
