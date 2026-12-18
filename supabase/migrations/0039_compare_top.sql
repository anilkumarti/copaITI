-- With few students the "top 10%" is one student's own numbers, so it now waits for 10 students.
-- My numbers next to the average of every registered student who answered in the period. No names, no other single student.
-- The average needs at least 3 students so it never is one other person's numbers; the top 10% needs at least 10.
create or replace function public.my_compare(p_period text default 'week')
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  with st as (select * from public.lb_stats(case when p_period = 'week' then 'week' else 'all' end))
  select case when auth.uid() is null then null else jsonb_build_object(
    'students', (select count(*)::int from st),
    'me', (select jsonb_build_object('answered', answered, 'accuracy', accuracy, 'study_min', study_min, 'per_day', per_day,
                                     'avg_sec', avg_sec, 'days_active', days_active) from st where uid = auth.uid()),
    'avg', (select case when count(*) >= 3 then jsonb_build_object(
                     'answered', round(avg(answered))::int, 'accuracy', round(100.0 * sum(correct) / nullif(sum(answered), 0))::int,
                     'study_min', round(avg(study_min))::int, 'per_day', round(avg(per_day))::int,
                     'avg_sec', round(avg(avg_sec))::int, 'days_active', round(avg(days_active))::int) end from st),
    'top', (select case when count(*) >= 10 then jsonb_build_object(
                     'answered', percentile_disc(0.9) within group (order by answered),
                     'study_min', percentile_disc(0.9) within group (order by study_min)) end from st)
  ) end;
$$;
revoke all on function public.my_compare(text) from public, anon;
grant execute on function public.my_compare(text) to authenticated;

insert into public.schema_updates (name, ran_at) values ('0039_compare_top', now()) on conflict (name) do nothing;
