-- "Time taken" on a result counted from opening the test to submitting it, so a quiz left open in another tab
-- showed 95 minutes. Now:
--  * timed tests (exam mode, with a deadline): from the moment the timer started to submission, never past the deadline;
--  * untimed practice: the time the question screen was actually visible, which the test page already records per
--    question (it pauses when the tab is hidden and stops at 10 minutes a question). If nothing was recorded,
--    the old clock is kept but limited to 2 minutes a question.
-- The trigger fills it in whenever an attempt is submitted, so every submit path agrees. Old results are corrected too.

create or replace function public.attempt_time_taken(p_attempt uuid, p_end timestamptz)
returns int
language sql
stable
security definer
set search_path = public
as $$
  select case
    when a.deadline is not null and a.duration_sec is not null then
      greatest(0, least(a.duration_sec,
        extract(epoch from (least(p_end, a.deadline) - (a.deadline - make_interval(secs => a.duration_sec))))::int))
    else coalesce(
      nullif((select (sum(least(greatest(aa.time_spent_ms, 0), 600000)) / 1000)::int
              from attempt_answers aa where aa.attempt_id = a.id), 0),
      least(greatest(0, extract(epoch from (p_end - a.started_at))::int),
            120 * greatest(1, (select count(*)::int from attempt_questions q where q.attempt_id = a.id))))
  end
  from attempts a where a.id = p_attempt;
$$;
revoke all on function public.attempt_time_taken(uuid, timestamptz) from public, anon, authenticated;

create or replace function public.attempts_time_taken()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.status = 'submitted' and old.status is distinct from 'submitted' then
    new.time_taken_sec := public.attempt_time_taken(new.id, coalesce(new.submitted_at, now()));
  end if;
  return new;
end;
$$;
revoke all on function public.attempts_time_taken() from public, anon, authenticated;

drop trigger if exists attempts_time_taken_trg on public.attempts;
create trigger attempts_time_taken_trg before update of status on public.attempts
  for each row execute function public.attempts_time_taken();

-- Correct results already saved.
update public.attempts a
set time_taken_sec = public.attempt_time_taken(a.id, a.submitted_at)
where a.status = 'submitted' and a.submitted_at is not null
  and a.time_taken_sec is distinct from public.attempt_time_taken(a.id, a.submitted_at);

insert into public.schema_updates (name, ran_at) values ('0056_true_time_taken', now()) on conflict (name) do nothing;
