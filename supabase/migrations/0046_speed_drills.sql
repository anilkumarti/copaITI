-- Trainers: a 60-second "Speed drill" on commands, shortcuts, ports and more (kind 'speed'),
-- and each trainer's best number right in one run ('top'), which is what a timed drill is judged by.
alter table public.drill_results drop constraint if exists drill_results_kind_check;
alter table public.drill_results add constraint drill_results_kind_check
  check (kind in ('typing', 'excel', 'dos', 'shortcuts', 'menus', 'keys', 'fullforms', 'pairs', 'speed'));

create or replace function public.my_drills()
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select jsonb_build_object(
    'best', coalesce((select jsonb_object_agg(kind, b) from (
        select kind, jsonb_build_object('wpm', max(wpm), 'pct', max(round(100.0 * score / total)), 'top', max(score), 'runs', count(*)) as b
        from drill_results where user_id = auth.uid() group by kind) x), '{}'::jsonb),
    'recent', coalesce((select jsonb_agg(r order by r.at desc) from (
        select kind, score, total, wpm, accuracy, secs, at from drill_results where user_id = auth.uid() order by at desc limit 12) r), '[]'::jsonb));
$$;
revoke all on function public.my_drills() from public, anon;
grant execute on function public.my_drills() to authenticated;

insert into public.schema_updates (name, ran_at) values ('0046_speed_drills', now()) on conflict (name) do nothing;
