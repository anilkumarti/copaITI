-- Question papers and admin import.
-- A paper is a titled batch of questions for one topic. Admins import it as JSON through
-- admin_import_paper(), which validates and stores every question atomically.
-- Students only ever see questions whose paper is published.

create table if not exists papers (
  id uuid primary key default gen_random_uuid(),
  title text not null check (length(btrim(title)) between 1 and 160),
  track text not null check (track in ('trade', 'non_trade')),
  subject_id uuid not null references subjects(id) on delete cascade,
  topic_id uuid not null references topics(id) on delete cascade,
  status text not null default 'draft' check (status in ('draft', 'published', 'retired')),
  question_count int not null default 0,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  published_at timestamptz
);

alter table questions add column if not exists paper_id uuid references papers(id) on delete set null;
create index if not exists questions_paper_idx on questions (paper_id);

alter table papers enable row level security;
drop policy if exists papers_admin on papers;
create policy papers_admin on papers for all to authenticated using (public.is_admin()) with check (public.is_admin());
grant select, insert, update, delete on papers to authenticated;
revoke all on papers from anon;

-- Import one paper. p_items is the "questions" array of the JSON format (copa-iti-questions/v1).
create or replace function public.admin_import_paper(
  p_track text,
  p_subject_id uuid,
  p_topic_id uuid,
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
  v_exam uuid;
  v_status text := case when p_publish then 'published' else 'draft' end;
  v_item jsonb;
  v_opt jsonb;
  v_n int := 0;
  v_keys text[];
  v_key text;
  v_q uuid;
  v_v uuid;
begin
  if not public.is_admin() then raise exception 'admin only'; end if;
  if p_track not in ('trade', 'non_trade') then raise exception 'bad track'; end if;
  if p_title is null or length(btrim(p_title)) = 0 then raise exception 'title is required'; end if;
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) not between 1 and 200 then
    raise exception 'questions must be an array of 1 to 200 items';
  end if;

  select s.exam_id into v_exam from subjects s where s.id = p_subject_id and s.track = p_track;
  if v_exam is null then raise exception 'subject does not belong to this category'; end if;
  perform 1 from topics t where t.id = p_topic_id and t.subject_id = p_subject_id;
  if not found then raise exception 'topic does not belong to this subject'; end if;

  insert into papers (title, track, subject_id, topic_id, status, question_count, created_by, published_at)
  values (btrim(p_title), p_track, p_subject_id, p_topic_id, v_status, jsonb_array_length(p_items), auth.uid(),
          case when p_publish then now() end)
  returning id into v_paper;

  for v_item in select value from jsonb_array_elements(p_items) loop
    v_n := v_n + 1;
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
    values (v_exam, p_track, p_subject_id, p_topic_id, v_status, btrim(p_title),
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

  return v_paper;
end;
$$;

-- Publish, unpublish (retire) or move a paper back to draft. Questions follow the paper.
create or replace function public.admin_set_paper_status(p_paper uuid, p_status text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then raise exception 'admin only'; end if;
  if p_status not in ('draft', 'published', 'retired') then raise exception 'bad status'; end if;
  update papers
    set status = p_status,
        published_at = case when p_status = 'published' then coalesce(published_at, now()) else published_at end
    where id = p_paper;
  if not found then raise exception 'paper not found'; end if;
  update questions set status = p_status where paper_id = p_paper;
end;
$$;

revoke all on function public.admin_import_paper(text, uuid, uuid, text, boolean, jsonb) from public, anon;
revoke all on function public.admin_set_paper_status(uuid, text) from public, anon;
grant execute on function public.admin_import_paper(text, uuid, uuid, text, boolean, jsonb) to authenticated;
grant execute on function public.admin_set_paper_status(uuid, text) to authenticated;
