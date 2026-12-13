-- A paper can now hold questions from several subjects and topics.
-- Each question names its own topic (topic_id); track, subject and exam come from that topic.
-- papers.track / subject_id / topic_id keep a value only when every question shares it.

alter table papers alter column track drop not null;
alter table papers alter column subject_id drop not null;
alter table papers alter column topic_id drop not null;

drop function if exists public.admin_import_paper(text, uuid, uuid, text, boolean, jsonb);

create or replace function public.admin_import_paper(
  p_title text,
  p_publish boolean,
  p_items jsonb
) returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_paper uuid;
  v_status text := case when p_publish then 'published' else 'draft' end;
  v_item jsonb;
  v_opt jsonb;
  v_n int := 0;
  v_keys text[];
  v_key text;
  v_q uuid;
  v_v uuid;
  v_topic uuid;
  v_subject uuid;
  v_track text;
  v_exam uuid;
begin
  if not public.is_admin() then raise exception 'admin only'; end if;
  if p_title is null or length(btrim(p_title)) = 0 then raise exception 'title is required'; end if;
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) not between 1 and 200 then
    raise exception 'questions must be an array of 1 to 200 items';
  end if;

  insert into papers (title, status, question_count, created_by, published_at)
  values (btrim(p_title), v_status, jsonb_array_length(p_items), auth.uid(), case when p_publish then now() end)
  returning id into v_paper;

  for v_item in select value from jsonb_array_elements(p_items) loop
    v_n := v_n + 1;

    begin
      v_topic := (v_item->>'topic_id')::uuid;
    exception when others then
      raise exception 'question %: topic_id is missing or invalid', v_n;
    end;
    select t.subject_id, s.track, s.exam_id into v_subject, v_track, v_exam
      from topics t join subjects s on s.id = t.subject_id where t.id = v_topic;
    if v_subject is null then raise exception 'question %: topic not found', v_n; end if;

    if coalesce(btrim(v_item->>'stem_en'), '') = '' then raise exception 'question %: stem_en is required', v_n; end if;
    if jsonb_typeof(v_item->'options') <> 'array' or jsonb_array_length(v_item->'options') not between 2 and 6 then
      raise exception 'question %: options must have 2 to 6 items', v_n;
    end if;

    v_keys := array[]::text[];
    for v_opt in select value from jsonb_array_elements(v_item->'options') loop
      v_key := v_opt->>'key';
      if v_key is null or v_key !~ '^[A-F]$' then raise exception 'question %: option key must be A-F', v_n; end if;
      if v_key = any (v_keys) then raise exception 'question %: duplicate option key %', v_n, v_key; end if;
      if coalesce(btrim(v_opt->>'en'), '') = '' then raise exception 'question %: option % has no text', v_n, v_key; end if;
      v_keys := v_keys || v_key;
    end loop;
    if not ((v_item->>'correct') = any (v_keys)) then
      raise exception 'question %: correct answer must be one of the option keys', v_n;
    end if;

    insert into questions (exam_id, track, subject_id, topic_id, status, source, source_year, difficulty, paper_id)
    values (v_exam, v_track, v_subject, v_topic, v_status, btrim(p_title),
            nullif(v_item->>'source_year', '')::int, coalesce(nullif(v_item->>'difficulty', '')::int, 2), v_paper)
    returning id into v_q;

    insert into question_versions (question_id, version, stem_en, stem_hi, options, marks, negative_marks)
    values (v_q, 1, btrim(v_item->>'stem_en'), nullif(btrim(coalesce(v_item->>'stem_hi', '')), ''), v_item->'options',
            coalesce(nullif(v_item->>'marks', '')::numeric, 1), coalesce(nullif(v_item->>'negative_marks', '')::numeric, 0.25))
    returning id into v_v;

    insert into question_keys (question_version_id, correct_key, explanation_en, explanation_hi)
    values (v_v, v_item->>'correct', nullif(btrim(coalesce(v_item->>'explanation_en', '')), ''),
            nullif(btrim(coalesce(v_item->>'explanation_hi', '')), ''));

    update questions set current_version_id = v_v where id = v_q;
  end loop;

  -- Keep a track, subject or topic on the paper only when all its questions agree.
  update papers p set
    track      = (select case when count(distinct q.track) = 1 then min(q.track) end from questions q where q.paper_id = p.id),
    subject_id = (select case when count(distinct q.subject_id) = 1 then min(q.subject_id::text)::uuid end from questions q where q.paper_id = p.id),
    topic_id   = (select case when count(distinct q.topic_id) = 1 then min(q.topic_id::text)::uuid end from questions q where q.paper_id = p.id)
  where p.id = v_paper;

  return v_paper;
end;
$$;

revoke all on function public.admin_import_paper(text, boolean, jsonb) from public, anon;
grant execute on function public.admin_import_paper(text, boolean, jsonb) to authenticated;
