-- Syllabus tracker.
--  * subjects/topics (existing) gain importance and a source flag; new syllabus_subtopics hold the detail.
--  * The structure is admin-editable. Everything starts as source = 'estimated' (drafted by us, NOT official).
--  * Per-student progress, notes and time are private (RLS select-own; all writes go through the functions below).
--  * "Done" is only ever what the student reports. Practice verification is read from topic_stats and never writes here.

alter table public.subjects add column if not exists importance text not null default 'medium' check (importance in ('high', 'medium', 'low'));
alter table public.subjects add column if not exists source text not null default 'estimated' check (source in ('estimated', 'official'));
alter table public.topics add column if not exists importance text not null default 'medium' check (importance in ('high', 'medium', 'low'));
alter table public.topics add column if not exists source text not null default 'estimated' check (source in ('estimated', 'official'));

create table if not exists public.syllabus_subtopics (
  id uuid primary key default gen_random_uuid(),
  topic_id uuid not null references public.topics(id) on delete cascade,
  name_en text not null check (char_length(btrim(name_en)) between 2 and 160),
  importance text not null default 'medium' check (importance in ('high', 'medium', 'low')),
  est_minutes int not null default 60 check (est_minutes between 0 and 2400),
  sort_order int not null default 0,
  source text not null default 'estimated' check (source in ('estimated', 'official')),
  created_at timestamptz not null default now()
);
create index if not exists syllabus_subtopics_topic_idx on public.syllabus_subtopics (topic_id, sort_order);

-- Only subtopics the student has touched have a row: no row = not started.
create table if not exists public.syllabus_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  subtopic_id uuid not null references public.syllabus_subtopics(id) on delete cascade,
  status text not null check (status in ('in_progress', 'done')),
  done_at timestamptz,
  updated_at timestamptz not null default now(),
  primary key (user_id, subtopic_id)
);

create table if not exists public.syllabus_topic_state (
  user_id uuid not null references auth.users(id) on delete cascade,
  topic_id uuid not null references public.topics(id) on delete cascade,
  note text not null default '' check (char_length(note) <= 500),
  minutes_logged int not null default 0 check (minutes_logged >= 0),
  timer_started_at timestamptz,
  revise_count int not null default 0,
  next_revise_at timestamptz,
  updated_at timestamptz not null default now(),
  primary key (user_id, topic_id)
);

alter table public.syllabus_subtopics enable row level security;
alter table public.syllabus_progress enable row level security;
alter table public.syllabus_topic_state enable row level security;

drop policy if exists syllabus_subtopics_read on public.syllabus_subtopics;
create policy syllabus_subtopics_read on public.syllabus_subtopics for select to authenticated using (true);
drop policy if exists syllabus_subtopics_admin on public.syllabus_subtopics;
create policy syllabus_subtopics_admin on public.syllabus_subtopics for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists syllabus_progress_own on public.syllabus_progress;
create policy syllabus_progress_own on public.syllabus_progress for select to authenticated using (user_id = auth.uid());
drop policy if exists syllabus_topic_state_own on public.syllabus_topic_state;
create policy syllabus_topic_state_own on public.syllabus_topic_state for select to authenticated using (user_id = auth.uid());
-- No insert/update/delete policies on the two student tables: writes only through the functions.

create or replace function public.syllabus_member()
returns uuid
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if auth.uid() is null or coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false) then
    raise exception 'Sign up for a free account to track your syllabus';
  end if;
  return auth.uid();
end;
$$;

-- Starts a 3-day revision clock the first time every subtopic of a topic is done.
create or replace function public.syllabus_after_change(p_uid uuid, p_topic uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare v_total int; v_done int;
begin
  select count(*), count(*) filter (where p.status = 'done') into v_total, v_done
  from syllabus_subtopics s left join syllabus_progress p on p.subtopic_id = s.id and p.user_id = p_uid
  where s.topic_id = p_topic;
  if v_total > 0 and v_done = v_total then
    insert into syllabus_topic_state (user_id, topic_id, next_revise_at) values (p_uid, p_topic, now() + interval '3 days')
    on conflict (user_id, topic_id) do update
      set next_revise_at = coalesce(syllabus_topic_state.next_revise_at, case when syllabus_topic_state.revise_count = 0 then now() + interval '3 days' end),
          updated_at = now();
  end if;
end;
$$;

create or replace function public.syllabus_set_status(p_subtopic uuid, p_status text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare v_uid uuid := public.syllabus_member(); v_topic uuid;
begin
  if p_status not in ('not_started', 'in_progress', 'done') then raise exception 'bad status'; end if;
  select topic_id into v_topic from syllabus_subtopics where id = p_subtopic;
  if v_topic is null then raise exception 'unknown subtopic'; end if;
  if p_status = 'not_started' then
    delete from syllabus_progress where user_id = v_uid and subtopic_id = p_subtopic;
  else
    insert into syllabus_progress (user_id, subtopic_id, status, done_at)
    values (v_uid, p_subtopic, p_status, case when p_status = 'done' then now() end)
    on conflict (user_id, subtopic_id) do update
      set status = excluded.status, done_at = excluded.done_at, updated_at = now();
  end if;
  perform syllabus_after_change(v_uid, v_topic);
end;
$$;

-- Sets every subtopic of a topic at once. 'in_progress' leaves finished subtopics as they are.
create or replace function public.syllabus_set_topic_status(p_topic uuid, p_status text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare v_uid uuid := public.syllabus_member();
begin
  if p_status not in ('not_started', 'in_progress', 'done') then raise exception 'bad status'; end if;
  perform 1 from topics where id = p_topic;
  if not found then raise exception 'unknown topic'; end if;
  if p_status = 'not_started' then
    delete from syllabus_progress where user_id = v_uid and subtopic_id in (select id from syllabus_subtopics where topic_id = p_topic);
  else
    insert into syllabus_progress (user_id, subtopic_id, status, done_at)
    select v_uid, s.id, p_status, case when p_status = 'done' then now() end from syllabus_subtopics s where s.topic_id = p_topic
    on conflict (user_id, subtopic_id) do update
      set status = excluded.status, done_at = excluded.done_at, updated_at = now()
      where syllabus_progress.status <> 'done' or excluded.status = 'done';
  end if;
  perform syllabus_after_change(v_uid, p_topic);
end;
$$;

create or replace function public.syllabus_save_note(p_topic uuid, p_note text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare v_uid uuid := public.syllabus_member();
begin
  perform 1 from topics where id = p_topic;
  if not found then raise exception 'unknown topic'; end if;
  insert into syllabus_topic_state (user_id, topic_id, note) values (v_uid, p_topic, left(coalesce(p_note, ''), 500))
  on conflict (user_id, topic_id) do update set note = excluded.note, updated_at = now();
end;
$$;

create or replace function public.syllabus_add_minutes(p_topic uuid, p_minutes int)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare v_uid uuid := public.syllabus_member();
begin
  if p_minutes is null or p_minutes < 1 or p_minutes > 600 then raise exception 'minutes must be 1 to 600'; end if;
  perform 1 from topics where id = p_topic;
  if not found then raise exception 'unknown topic'; end if;
  insert into syllabus_topic_state (user_id, topic_id, minutes_logged) values (v_uid, p_topic, p_minutes)
  on conflict (user_id, topic_id) do update set minutes_logged = syllabus_topic_state.minutes_logged + p_minutes, updated_at = now();
end;
$$;

-- One timer at a time: starting a topic's timer first stops (and banks) any other running one.
create or replace function public.syllabus_timer(p_topic uuid, p_action text)
returns int
language plpgsql
security definer
set search_path = public
as $$
declare v_uid uuid := public.syllabus_member(); r record; v_min int; v_added int := 0;
begin
  if p_action not in ('start', 'stop') then raise exception 'bad action'; end if;
  perform 1 from topics where id = p_topic;
  if not found then raise exception 'unknown topic'; end if;
  for r in select topic_id, timer_started_at from syllabus_topic_state where user_id = v_uid and timer_started_at is not null loop
    v_min := least(480, greatest(0, round(extract(epoch from (now() - r.timer_started_at)) / 60)::int));
    update syllabus_topic_state set minutes_logged = minutes_logged + v_min, timer_started_at = null, updated_at = now()
      where user_id = v_uid and topic_id = r.topic_id;
    if r.topic_id = p_topic then v_added := v_min; end if;
  end loop;
  if p_action = 'start' then
    insert into syllabus_topic_state (user_id, topic_id, timer_started_at) values (v_uid, p_topic, now())
    on conflict (user_id, topic_id) do update set timer_started_at = now(), updated_at = now();
  end if;
  return v_added;
end;
$$;

-- Revision done: next reminder after 7 days, then 21, then none.
create or replace function public.syllabus_mark_revised(p_topic uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare v_uid uuid := public.syllabus_member();
begin
  update syllabus_topic_state
    set revise_count = revise_count + 1,
        next_revise_at = case revise_count + 1 when 1 then now() + interval '7 days' when 2 then now() + interval '21 days' else null end,
        updated_at = now()
    where user_id = v_uid and topic_id = p_topic;
end;
$$;

create or replace function public.syllabus_reset()
returns void
language plpgsql
security definer
set search_path = public
as $$
declare v_uid uuid := public.syllabus_member();
begin
  delete from syllabus_progress where user_id = v_uid;
  delete from syllabus_topic_state where user_id = v_uid;
end;
$$;

revoke execute on function public.syllabus_member() from public, anon, authenticated;
revoke execute on function public.syllabus_after_change(uuid, uuid) from public, anon, authenticated;
revoke execute on function public.syllabus_set_status(uuid, text) from public, anon;
revoke execute on function public.syllabus_set_topic_status(uuid, text) from public, anon;
revoke execute on function public.syllabus_save_note(uuid, text) from public, anon;
revoke execute on function public.syllabus_add_minutes(uuid, int) from public, anon;
revoke execute on function public.syllabus_timer(uuid, text) from public, anon;
revoke execute on function public.syllabus_mark_revised(uuid) from public, anon;
revoke execute on function public.syllabus_reset() from public, anon;
grant execute on function public.syllabus_set_status(uuid, text) to authenticated;
grant execute on function public.syllabus_set_topic_status(uuid, text) to authenticated;
grant execute on function public.syllabus_save_note(uuid, text) to authenticated;
grant execute on function public.syllabus_add_minutes(uuid, int) to authenticated;
grant execute on function public.syllabus_timer(uuid, text) to authenticated;
grant execute on function public.syllabus_mark_revised(uuid) to authenticated;
grant execute on function public.syllabus_reset() to authenticated;

-- Starter structure: drafted by us from the app's own subjects and topics. NOT the official MPESB syllabus.
-- Replace or edit it from Admin > Syllabus once the official notification is available.
update public.subjects s set importance = v.imp from (values
  ('os-hardware','high'),
  ('word-ppt','high'),
  ('spreadsheets','high'),
  ('mysql','high'),
  ('networking','high'),
  ('html-css','high'),
  ('javascript','high'),
  ('ecommerce','medium'),
  ('cloud-sdlc','medium'),
  ('cyber-security','high'),
  ('ai-tools','medium'),
  ('python','high'),
  ('general-knowledge','medium'),
  ('reasoning','medium'),
  ('maths-science','medium'),
  ('basic-computer','high')
) as v(slug, imp) where s.slug = v.slug and s.importance = 'medium';

update public.topics t set importance = v.imp from (values
  ('os-hardware','windows','high'),
  ('os-hardware','dos','medium'),
  ('os-hardware','powershell','medium'),
  ('os-hardware','linux','high'),
  ('os-hardware','hardware','high'),
  ('word-ppt','word','high'),
  ('word-ppt','presentations','medium'),
  ('spreadsheets','basic-formulas','high'),
  ('spreadsheets','advanced','high'),
  ('spreadsheets','power-query','medium'),
  ('mysql','queries','high'),
  ('mysql','ddl-dml','high'),
  ('networking','osi-tcpip','high'),
  ('networking','devices','medium'),
  ('networking','internet','medium'),
  ('html-css','html','high'),
  ('html-css','css','high'),
  ('javascript','basics','high'),
  ('javascript','dom','medium'),
  ('ecommerce','basics','medium'),
  ('cloud-sdlc','cloud','medium'),
  ('cloud-sdlc','sdlc','medium'),
  ('cyber-security','security','high'),
  ('cyber-security','it-act','medium'),
  ('ai-tools','basics','medium'),
  ('python','basics','high'),
  ('python','control-flow','high'),
  ('general-knowledge','mp-history','medium'),
  ('general-knowledge','india','medium'),
  ('reasoning','series','medium'),
  ('reasoning','logic','medium'),
  ('maths-science','arithmetic','medium'),
  ('maths-science','science','low'),
  ('basic-computer','fundamentals','high'),
  ('basic-computer','networks-web','medium')
) as v(sslug, tslug, imp), public.subjects s where s.slug = v.sslug and t.subject_id = s.id and t.slug = v.tslug;

insert into public.syllabus_subtopics (topic_id, name_en, importance, est_minutes, sort_order)
select t.id, v.name, v.imp, v.mins, v.ord
from (values
  ('os-hardware','windows','Windows desktop, Explorer and file management','medium',60,1),
  ('os-hardware','windows','Control Panel, Settings and user accounts','medium',90,2),
  ('os-hardware','windows','Keyboard shortcuts and system tools','high',60,3),
  ('os-hardware','windows','Task Manager, backup and troubleshooting','medium',90,4),
  ('os-hardware','dos','Internal and external DOS commands','high',90,1),
  ('os-hardware','dos','Batch files and wildcards','medium',60,2),
  ('os-hardware','dos','Directory and file handling commands','medium',60,3),
  ('os-hardware','powershell','Cmdlets and the Verb-Noun pattern','high',90,1),
  ('os-hardware','powershell','Pipelines and filtering objects','medium',90,2),
  ('os-hardware','powershell','Scripts, variables and execution policy','medium',90,3),
  ('os-hardware','linux','Linux directory structure and file system','high',90,1),
  ('os-hardware','linux','Basic commands (ls, cd, cp, mv, rm, cat)','high',90,2),
  ('os-hardware','linux','File permissions and ownership (chmod, chown)','high',90,3),
  ('os-hardware','linux','Users, processes and package management','medium',120,4),
  ('os-hardware','linux','Shell basics and vi editor','medium',90,5),
  ('os-hardware','hardware','CPU, memory and storage devices','high',120,1),
  ('os-hardware','hardware','Motherboard, ports and expansion cards','medium',90,2),
  ('os-hardware','hardware','Input and output devices','medium',60,3),
  ('os-hardware','hardware','Troubleshooting and maintenance','medium',90,4),
  ('word-ppt','word','Formatting text, paragraphs and styles','high',90,1),
  ('word-ppt','word','Tables, headers, footers and page layout','high',90,2),
  ('word-ppt','word','Mail merge','high',60,3),
  ('word-ppt','word','References, review and shortcuts','medium',90,4),
  ('word-ppt','presentations','Slides, layouts and themes','medium',60,1),
  ('word-ppt','presentations','Animations and transitions','medium',60,2),
  ('word-ppt','presentations','Slide show options and master slide','medium',60,3),
  ('spreadsheets','basic-formulas','Cells, ranges and references (relative, absolute)','high',90,1),
  ('spreadsheets','basic-formulas','SUM, AVERAGE, COUNT, MIN, MAX','high',60,2),
  ('spreadsheets','basic-formulas','IF, nested IF and logical functions','high',90,3),
  ('spreadsheets','basic-formulas','Text and date functions','medium',90,4),
  ('spreadsheets','advanced','VLOOKUP, HLOOKUP, XLOOKUP and INDEX-MATCH','high',120,1),
  ('spreadsheets','advanced','Pivot tables and charts','high',120,2),
  ('spreadsheets','advanced','Conditional formatting and data validation','medium',90,3),
  ('spreadsheets','advanced','SUMIFS, COUNTIFS and array formulas','medium',90,4),
  ('spreadsheets','power-query','Importing and cleaning data with Power Query','medium',120,1),
  ('spreadsheets','power-query','Merge, append and transform queries','medium',90,2),
  ('spreadsheets','power-query','Power BI basics: visuals and dashboards','medium',120,3),
  ('mysql','queries','SELECT, WHERE, ORDER BY, LIMIT','high',90,1),
  ('mysql','queries','GROUP BY, HAVING and aggregate functions','high',90,2),
  ('mysql','queries','Joins: INNER, LEFT, RIGHT','high',120,3),
  ('mysql','queries','Subqueries and built-in functions','medium',90,4),
  ('mysql','ddl-dml','CREATE, ALTER, DROP and data types','high',90,1),
  ('mysql','ddl-dml','INSERT, UPDATE, DELETE','high',60,2),
  ('mysql','ddl-dml','Keys and constraints','high',90,3),
  ('mysql','ddl-dml','Views, indexes and transactions','medium',90,4),
  ('networking','osi-tcpip','OSI model layers and functions','high',120,1),
  ('networking','osi-tcpip','TCP/IP model and protocols','high',90,2),
  ('networking','osi-tcpip','IP addressing, subnetting and ports','high',150,3),
  ('networking','devices','Hub, switch, router, bridge, gateway','high',90,1),
  ('networking','devices','Network topologies and cables','medium',90,2),
  ('networking','devices','Wireless networking and Wi-Fi','low',60,3),
  ('networking','internet','DNS, DHCP, HTTP and HTTPS','high',90,1),
  ('networking','internet','Email, FTP and web browsers','medium',60,2),
  ('networking','internet','Internet connectivity and security basics','low',60,3),
  ('html-css','html','HTML structure and common tags','high',90,1),
  ('html-css','html','Forms, tables and lists','high',90,2),
  ('html-css','html','Semantic tags, media and links','medium',90,3),
  ('html-css','css','Selectors and the box model','high',90,1),
  ('html-css','css','Colours, fonts, display and positioning','high',90,2),
  ('html-css','css','Flexbox, grid and responsive design','medium',120,3),
  ('javascript','basics','Variables, data types and operators','high',90,1),
  ('javascript','basics','Conditions, loops and functions','high',120,2),
  ('javascript','basics','Arrays, objects and strings','high',120,3),
  ('javascript','basics','ES6 features (let, const, arrow functions)','medium',90,4),
  ('javascript','dom','DOM selection and manipulation','high',90,1),
  ('javascript','dom','Events and event handling','high',90,2),
  ('javascript','dom','Forms, validation and JSON','medium',90,3),
  ('ecommerce','basics','Types of e-commerce (B2B, B2C, C2C)','high',60,1),
  ('ecommerce','basics','Payment systems, UPI and gateways','high',90,2),
  ('ecommerce','basics','Digital marketing and online security','medium',90,3),
  ('cloud-sdlc','cloud','Cloud concepts and characteristics','high',60,1),
  ('cloud-sdlc','cloud','Service models: IaaS, PaaS, SaaS','high',60,2),
  ('cloud-sdlc','cloud','Deployment models and major providers','medium',60,3),
  ('cloud-sdlc','sdlc','SDLC phases','high',60,1),
  ('cloud-sdlc','sdlc','Models: waterfall, agile, spiral','high',90,2),
  ('cloud-sdlc','sdlc','Testing, maintenance and version control','medium',90,3),
  ('cyber-security','security','Malware, viruses and attacks','high',90,1),
  ('cyber-security','security','Phishing, social engineering and passwords','high',60,2),
  ('cyber-security','security','Firewalls, encryption and antivirus','medium',90,3),
  ('cyber-security','security','Safe browsing and digital hygiene','medium',45,4),
  ('cyber-security','it-act','Key definitions in the IT Act 2000','high',60,1),
  ('cyber-security','it-act','Digital signatures and electronic records','medium',60,2),
  ('cyber-security','it-act','Cyber offences and penalties','high',90,3),
  ('ai-tools','basics','AI, machine learning and generative AI basics','high',90,1),
  ('ai-tools','basics','Prompting and common AI tools','medium',60,2),
  ('ai-tools','basics','Uses, limits and ethics of AI','medium',60,3),
  ('python','basics','Variables, data types and operators','high',90,1),
  ('python','basics','Strings, lists, tuples, sets and dictionaries','high',150,2),
  ('python','basics','Input, output and type conversion','medium',60,3),
  ('python','control-flow','If, for and while','high',90,1),
  ('python','control-flow','Functions, arguments and scope','high',120,2),
  ('python','control-flow','File handling and exceptions','medium',90,3),
  ('python','control-flow','Modules, OOP basics and libraries','medium',120,4),
  ('general-knowledge','mp-history','Madhya Pradesh history and culture','medium',120,1),
  ('general-knowledge','mp-history','MP geography, rivers and resources','medium',120,2),
  ('general-knowledge','mp-history','MP government schemes and administration','high',120,3),
  ('general-knowledge','india','Indian polity and the Constitution','high',150,1),
  ('general-knowledge','india','Indian economy and budget basics','medium',120,2),
  ('general-knowledge','india','General science and current affairs','medium',120,3),
  ('reasoning','series','Number and letter series','high',90,1),
  ('reasoning','series','Coding-decoding','medium',60,2),
  ('reasoning','series','Analogy and odd one out','medium',60,3),
  ('reasoning','logic','Blood relations','high',60,1),
  ('reasoning','logic','Direction sense and ranking','medium',60,2),
  ('reasoning','logic','Statements, syllogisms and conclusions','medium',90,3),
  ('maths-science','arithmetic','Percentage, ratio and proportion','high',120,1),
  ('maths-science','arithmetic','Profit, loss and interest','high',120,2),
  ('maths-science','arithmetic','Time, work and speed','medium',120,3),
  ('maths-science','arithmetic','Averages and number system','medium',90,4),
  ('maths-science','science','Physics basics','medium',90,1),
  ('maths-science','science','Chemistry basics','low',90,2),
  ('maths-science','science','Biology and everyday science','low',90,3),
  ('basic-computer','fundamentals','Computer generations, types and architecture','high',90,1),
  ('basic-computer','fundamentals','Number systems and conversions','high',90,2),
  ('basic-computer','fundamentals','Memory, storage and software types','high',90,3),
  ('basic-computer','networks-web','Internet basics, URL and browsers','medium',60,1),
  ('basic-computer','networks-web','Email and social media','low',45,2),
  ('basic-computer','networks-web','Web technologies in brief','medium',60,3)
) as v(sslug, tslug, name, imp, mins, ord)
join public.subjects s on s.slug = v.sslug
join public.topics t on t.subject_id = s.id and t.slug = v.tslug
where not exists (select 1 from public.syllabus_subtopics x where x.topic_id = t.id);
