-- Seed: exam, trade, subject and topic tree (draft taxonomy from the product plan).
-- Topic lists are a DRAFT: check them against the DGT COPA CTS 3.0 curriculum and the MPESB notice.
-- The dev sample questions at the end are placeholders for testing the engine. Delete them before real use.
-- Run after the migration, e.g. in the Supabase SQL editor.

insert into exams (slug, name) values ('mp-iti-to', 'MP ITI Training Officer')
on conflict (slug) do nothing;

insert into trades (exam_id, slug, name)
select e.id, 'copa', 'COPA (Computer Operator and Programming Assistant)'
from exams e where e.slug = 'mp-iti-to'
on conflict (slug) do nothing;

-- ---------------------------------------------------------------- trade subjects (COPA)
with e as (select id from exams where slug = 'mp-iti-to'),
     t as (select id from trades where slug = 'copa')
insert into subjects (exam_id, trade_id, track, slug, name_en, sort_order)
select e.id, t.id, 'trade', v.slug, v.name_en, v.sort_order
from e, t, (values
  ('os-hardware',    'OS and hardware (Windows, DOS, PowerShell, Linux)', 1),
  ('word-ppt',       'Word processing and presentations',                  2),
  ('spreadsheets',   'Spreadsheets (basic, advanced, Power Query, Power BI)', 3),
  ('mysql',          'MySQL',                                              4),
  ('networking',     'Networking and internet',                            5),
  ('html-css',       'HTML and CSS',                                       6),
  ('javascript',     'JavaScript',                                         7),
  ('ecommerce',      'E-commerce',                                         8),
  ('cloud-sdlc',     'Cloud and SDLC',                                     9),
  ('cyber-security', 'Cyber security and IT Act',                         10),
  ('ai-tools',       'AI tools',                                           11),
  ('python',         'Python',                                             12)
) as v(slug, name_en, sort_order)
on conflict (exam_id, track, slug) do nothing;

-- ---------------------------------------------------------------- non-trade subjects (shared)
with e as (select id from exams where slug = 'mp-iti-to')
insert into subjects (exam_id, trade_id, track, slug, name_en, sort_order)
select e.id, null, 'non_trade', v.slug, v.name_en, v.sort_order
from e, (values
  ('general-knowledge', 'General knowledge', 1),
  ('reasoning',         'Reasoning',         2),
  ('maths-science',     'Maths and science', 3),
  ('basic-computer',    'Basic computer',    4)
) as v(slug, name_en, sort_order)
on conflict (exam_id, track, slug) do nothing;

-- ---------------------------------------------------------------- topics (draft)
insert into topics (subject_id, slug, name_en, sort_order)
select s.id, v.slug, v.name_en, v.sort_order
from subjects s
join (values
  ('os-hardware', 'windows',        'Windows',                    1),
  ('os-hardware', 'dos',            'DOS commands',               2),
  ('os-hardware', 'powershell',     'PowerShell',                 3),
  ('os-hardware', 'linux',          'Linux',                      4),
  ('os-hardware', 'hardware',       'Hardware',                   5),
  ('word-ppt',    'word',           'Word',                       1),
  ('word-ppt',    'presentations',  'Presentations',              2),
  ('spreadsheets','basic-formulas', 'Basic formulas',             1),
  ('spreadsheets','advanced',       'Advanced functions',         2),
  ('spreadsheets','power-query',    'Power Query and Power BI',   3),
  ('mysql',       'queries',        'SELECT and joins',           1),
  ('mysql',       'ddl-dml',        'DDL and DML',                2),
  ('networking',  'osi-tcpip',      'OSI and TCP/IP',             1),
  ('networking',  'devices',        'Network devices',            2),
  ('networking',  'internet',       'Internet services',          3),
  ('html-css',    'html',           'HTML',                       1),
  ('html-css',    'css',            'CSS',                        2),
  ('javascript',  'basics',         'JavaScript basics',          1),
  ('javascript',  'dom',            'DOM and events',             2),
  ('ecommerce',   'basics',         'E-commerce basics',          1),
  ('cloud-sdlc',  'cloud',          'Cloud computing',            1),
  ('cloud-sdlc',  'sdlc',           'Software development life cycle', 2),
  ('cyber-security','security',     'Cyber security',             1),
  ('cyber-security','it-act',       'IT Act 2000',                2),
  ('ai-tools',    'basics',         'AI tools',                   1),
  ('python',      'basics',         'Python basics',              1),
  ('python',      'control-flow',   'Control flow and functions', 2),
  ('general-knowledge','mp-history','Madhya Pradesh history, geography and schemes', 1),
  ('general-knowledge','india',     'India polity, economy and science', 2),
  ('reasoning',   'series',         'Series and coding-decoding', 1),
  ('reasoning',   'logic',          'Blood relations, direction and statements', 2),
  ('maths-science','arithmetic',    'Arithmetic',                 1),
  ('maths-science','science',       'Physics, chemistry and biology', 2),
  ('basic-computer','fundamentals', 'Computer fundamentals',      1),
  ('basic-computer','networks-web', 'Networks and web',           2)
) as v(subject_slug, slug, name_en, sort_order) on v.subject_slug = s.slug
on conflict (subject_id, slug) do nothing;

-- ---------------------------------------------------------------- dev sample questions (TESTING ONLY)
-- Three trivial questions so the test engine can be exercised. Remove before real use:
--   delete from questions where source = 'dev-sample';
do $$
declare
  v_exam uuid := (select id from exams where slug = 'mp-iti-to');
  s_os uuid := (select id from subjects where slug = 'os-hardware');
  s_html uuid := (select id from subjects where slug = 'html-css');
  s_py uuid := (select id from subjects where slug = 'python');
  t_linux uuid := (select id from topics where slug = 'linux');
  t_html uuid := (select id from topics where slug = 'html');
  t_py uuid := (select id from topics where slug = 'basics' and subject_id = s_py);
  q uuid; qv uuid;
begin
  -- Q1
  insert into questions (exam_id, track, subject_id, topic_id, status, source, difficulty)
  values (v_exam, 'trade', s_os, t_linux, 'published', 'dev-sample', 1) returning id into q;
  insert into question_versions (question_id, version, stem_en, options)
  values (q, 1, '[DEV SAMPLE] Which command lists files in a Linux directory?',
    '[{"key":"A","en":"ls"},{"key":"B","en":"cd"},{"key":"C","en":"mkdir"},{"key":"D","en":"rm"}]')
  returning id into qv;
  insert into question_keys (question_version_id, correct_key, explanation_en)
  values (qv, 'A', 'ls lists directory contents.');
  update questions set current_version_id = qv where id = q;

  -- Q2
  insert into questions (exam_id, track, subject_id, topic_id, status, source, difficulty)
  values (v_exam, 'trade', s_html, t_html, 'published', 'dev-sample', 1) returning id into q;
  insert into question_versions (question_id, version, stem_en, options)
  values (q, 1, '[DEV SAMPLE] Which HTML tag gives the largest heading?',
    '[{"key":"A","en":"<h6>"},{"key":"B","en":"<h1>"},{"key":"C","en":"<p>"},{"key":"D","en":"<b>"}]')
  returning id into qv;
  insert into question_keys (question_version_id, correct_key, explanation_en)
  values (qv, 'B', '<h1> is the largest heading; <h6> is the smallest.');
  update questions set current_version_id = qv where id = q;

  -- Q3
  insert into questions (exam_id, track, subject_id, topic_id, status, source, difficulty)
  values (v_exam, 'trade', s_py, t_py, 'published', 'dev-sample', 1) returning id into q;
  insert into question_versions (question_id, version, stem_en, options)
  values (q, 1, '[DEV SAMPLE] Which keyword defines a function in Python?',
    '[{"key":"A","en":"func"},{"key":"B","en":"def"},{"key":"C","en":"function"},{"key":"D","en":"fun"}]')
  returning id into qv;
  insert into question_keys (question_version_id, correct_key, explanation_en)
  values (qv, 'B', 'Python uses the def keyword.');
  update questions set current_version_id = qv where id = q;
end $$;
