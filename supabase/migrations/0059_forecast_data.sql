-- Score forecast: what the student knows now, per topic (lib/forecast.ts).
-- Only the first answer to each question counts, so a question practised again after seeing its answer does not inflate accuracy.
-- Each first answer is weighted by how recent it is (half-life 30 days), so last week counts more than two months ago.
-- The *_wk columns are the same figures as they stood 7 days ago, for "change since last week".
create or replace function public.forecast_data()
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  with firsts as (
    select distinct on (qv.question_id) q.topic_id, aa.is_correct, a.submitted_at as at
    from attempt_answers aa
    join attempts a on a.id = aa.attempt_id and a.status = 'submitted'
    join question_versions qv on qv.id = aa.question_version_id
    join questions q on q.id = qv.question_id
    where aa.user_id = auth.uid() and aa.selected_key is not null
    order by qv.question_id, a.submitted_at
  ), aged as (
    select topic_id, coalesce(is_correct, false) as ok, extract(epoch from now() - at) / 86400 as days from firsts
  )
  select coalesce(jsonb_agg(jsonb_build_object(
    'topic_id', x.topic_id, 'n', x.n, 'c', x.c, 'w', round(x.w, 3), 'wc', round(x.wc, 3),
    'n_wk', x.n_wk, 'w_wk', round(x.w_wk, 3), 'wc_wk', round(x.wc_wk, 3))), '[]'::jsonb)
  from (
    select topic_id,
           count(*)::int as n,
           count(*) filter (where ok)::int as c,
           sum(power(0.5, days / 30))::numeric as w,
           coalesce(sum(power(0.5, days / 30)) filter (where ok), 0)::numeric as wc,
           count(*) filter (where days >= 7)::int as n_wk,
           coalesce(sum(power(0.5, (days - 7) / 30)) filter (where days >= 7), 0)::numeric as w_wk,
           coalesce(sum(power(0.5, (days - 7) / 30)) filter (where days >= 7 and ok), 0)::numeric as wc_wk
    from aged group by topic_id
  ) x;
$$;
revoke all on function public.forecast_data() from public, anon;
grant execute on function public.forecast_data() to authenticated;
