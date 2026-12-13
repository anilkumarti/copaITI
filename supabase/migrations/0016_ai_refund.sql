-- Gives back one reserved AI call when the AI provider failed, so a student's daily tries are not wasted.
create or replace function public.ai_refund_call(p_kind text)
returns void
language sql
security definer
set search_path = public
as $$
  update ai_usage set n = greatest(n - 1, 0)
  where day = (now() at time zone 'Asia/Kolkata')::date and user_id = auth.uid() and kind = p_kind;
$$;

revoke execute on function public.ai_refund_call(text) from public, anon;
grant execute on function public.ai_refund_call(text) to authenticated;
