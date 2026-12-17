-- Original previous-year papers, kept apart from the practice papers that are only based on them.
--  1. Source record and official answer key of every real paper found.
--  2. The few extra fields a real question needs. Everything else uses the existing question tables.
--  3. Cancelled questions, and questions without a checked answer, are shown but never scored or mixed into other tests.
--  4. Import, checked against the official key. 5. Starting a whole paper, a mix, or a retry. 6. Counts and labels.

-- 1 ---------------------------------------------------------------------------------------------
create table if not exists public.exam_papers (
  ref text primary key check (ref ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(ref) <= 60),
  name text not null check (char_length(name) between 3 and 160),
  exam_year int not null check (exam_year between 1990 and 2100),
  exam_date date,
  shift text check (char_length(shift) <= 60),
  question_count int not null default 100 check (question_count between 1 and 200),
  duration_min int not null default 120 check (duration_min between 1 and 300),
  source_url text not null check (source_url ~ '^https://'),
  copy_url text check (copy_url ~ '^https://'),
  source_page int,
  source_type text not null check (source_type in ('official', 'reproduction')),
  key_status text not null check (key_status in ('official', 'unofficial', 'unverified')),
  marking_source text,
  created_at timestamptz not null default now()
);
comment on column public.exam_papers.copy_url is 'Web Archive copy of the official file, for when the board has taken it down.';
comment on column public.exam_papers.marking_source is 'Where 1 mark each and no negative marking was checked. Null when no rulebook of that year was found.';
alter table public.exam_papers enable row level security;
drop policy if exists exam_papers_read on public.exam_papers;
create policy exam_papers_read on public.exam_papers for select to authenticated using (true);
revoke all on public.exam_papers from anon, authenticated;
grant select on public.exam_papers to authenticated;

-- One letter per question, in paper order. Admins only: students would see the answers.
create table if not exists public.exam_paper_keys (
  ref text primary key references public.exam_papers(ref) on delete cascade,
  answers text not null check (answers ~ '^[A-F]+$'),
  official_ids text[],
  cancelled int[] not null default '{}'
);
alter table public.exam_paper_keys enable row level security;
drop policy if exists exam_paper_keys_admin on public.exam_paper_keys;
create policy exam_paper_keys_admin on public.exam_paper_keys for select to authenticated using (public.is_admin());
revoke all on public.exam_paper_keys from anon, authenticated;
grant select on public.exam_paper_keys to authenticated;

-- Read from the board's own files. The 2016 file prints the right option's text, so its letter is that option's place.
create temp table found_papers (ref text, exam_year int, exam_date date, shift text, source_url text, copy_url text, source_page int, marking_source text, answers text, ids text, cancelled int[]);
insert into found_papers values
  ('copa-2016-11-06-s1', 2016, '2016-11-06', 'Shift 1 (9 to 11 AM)', 'https://esb.mp.gov.in/results/RESULT_16/ITI_RES16/Final%20answer%20Key/TOST_6thNov16_Day1Shift1_9AMto11AM_Changed.pdf', 'https://web.archive.org/web/20250502093240id_/https://esb.mp.gov.in/results/RESULT_16/ITI_RES16/Final%20answer%20Key/TOST_6thNov16_Day1Shift1_9AMto11AM_Changed.pdf', 1, null,
   'DBBDADADAABCDABCABABACDBAAADABBCABDCCAADCDCABABCABADABDACDABACABABBABACDCAACDBDADBCBBACADBACDBBBBCAA', null, '{34,43,68}'),
  ('copa-2016-11-06-s2', 2016, '2016-11-06', 'Shift 2 (12 to 2 PM)', 'https://esb.mp.gov.in/results/RESULT_16/ITI_RES16/Final%20answer%20Key/TOST_6thNov16_Day1Shift2_12PMto2PM_Changed.pdf', 'https://web.archive.org/web/20250501114048id_/https://esb.mp.gov.in/results/RESULT_16/ITI_RES16/Final%20answer%20Key/TOST_6thNov16_Day1Shift2_12PMto2PM_Changed.pdf', 1, null,
   'BCCADCADDCBBBCCCCACBCBBCACAACBBDBBBABACDBAADACDDABCAADCCBABDBADCBCACBBBCDACCCDCCDBBBCDDBCBABCCDBADBC', null, '{23,30,46,70,79}'),
  ('copa-2016-11-06-s3', 2016, '2016-11-06', 'Shift 3 (3 to 5 PM)', 'https://esb.mp.gov.in/results/RESULT_16/ITI_RES16/Final%20answer%20Key/TOST_6thNov16_Day1Shift3_3PMto5PM_Changed.pdf', 'https://web.archive.org/web/20250501114559id_/https://esb.mp.gov.in/results/RESULT_16/ITI_RES16/Final%20answer%20Key/TOST_6thNov16_Day1Shift3_3PMto5PM_Changed.pdf', 1, null,
   'CABACADDACABCCBCCDACABABBADACCABAACCCAADABBBCCBACCBDBBACBCABAABBADDACCCACDADDABCCAADBCCCCBABCCAACBDC', null, '{53,57,86,93}'),
  ('copa-2022-12-23-s1', 2022, '2022-12-23', 'Shift 1', 'https://esb.mp.gov.in/Old_Question_Papers/QB_2022/ITITO_2022_QB.pdf', 'https://web.archive.org/web/20250602195743id_/http://esb.mp.gov.in/Old_Question_Papers/QB_2022/ITITO_2022_QB.pdf', 872, 'MPESB 2022 rulebook, page 41',
   'DCCABBCABADABBAADBBAADCCDCDBBDBABDBBDBABACDBDABBABACDDBCCCCDABBABBBDCDABCCDABCBDCCCADCADDBACDAACDBDC', '2608859,2608864,2608869,2608874,2608880,2599835,2608818,2608822,2608826,2608834,2600935,2608773,2608777,2608781,2608785,2608889,2608893,2608897,2608901,2608905,2608735,2608739,2608743,2608747,2608767,2599546,2599547,2599548,2599552,2599553,2599554,2599555,2599556,2599561,2599562,2599563,2599564,2599565,2599570,2599571,2599572,2599576,2599577,2599578,2599582,2599583,2599584,2599585,2599586,2599591,2599592,2599593,2599594,2599600,2599601,2599602,2600861,2600862,2600863,2600867,2600868,2600869,2600870,2600876,2600877,2600878,2600879,2600885,2600886,2600887,2600891,2600892,2600893,2600897,2600898,2600899,2600900,2600906,2600907,2600908,2600909,2600915,2600916,2600917,2601484,2601485,2601486,2601487,2601490,2601491,2601492,2601493,2601499,2601500,2601501,2601502,2601503,2601508,2601509,2601510', '{}'),
  ('copa-2022-12-23-s2', 2022, '2022-12-23', 'Shift 2', 'https://esb.mp.gov.in/Old_Question_Papers/QB_2022/ITITO_2022_QB.pdf', 'https://web.archive.org/web/20250602195743id_/http://esb.mp.gov.in/Old_Question_Papers/QB_2022/ITITO_2022_QB.pdf', 934, 'MPESB 2022 rulebook, page 41',
   'CCBABBDCCBACADABDDCDACCCCAABCCACCBDBBCABBAABABCABBDADBDBADBABABDADDDDDABACACBCADADBCDDBABACCBBDAAAAB', '2608860,2608865,2608870,2608875,2608881,2599836,2608819,2608823,2608827,2608835,2600936,2608774,2608778,2608782,2608786,2608890,2608894,2608898,2608902,2608906,2608736,2608740,2608744,2608748,2608768,2599549,2599550,2599551,2599557,2599558,2599559,2599560,2599566,2599567,2599568,2599569,2599573,2599574,2599575,2599579,2599580,2599581,2599587,2599588,2599589,2599590,2599595,2599596,2599597,2599598,2599603,2599604,2599605,2600802,2600810,2600852,2600864,2600865,2600866,2600871,2600872,2600873,2600874,2600880,2600881,2600882,2600883,2600888,2600889,2600890,2600894,2600895,2600896,2600901,2600902,2600903,2600904,2600910,2600911,2600912,2600913,2600918,2600919,2600920,2601488,2601489,2601494,2601495,2601496,2601497,2601504,2601505,2601506,2601507,2601511,2601512,2601513,2601678,2601689,2601690', '{}'),
  ('copa-2022-12-24-s1', 2022, '2022-12-24', 'Shift 1', 'https://esb.mp.gov.in/Old_Question_Papers/QB_2022/ITITO_2022_QB.pdf', 'https://web.archive.org/web/20250602195743id_/http://esb.mp.gov.in/Old_Question_Papers/QB_2022/ITITO_2022_QB.pdf', 996, 'MPESB 2022 rulebook, page 41',
   'BCCABCAACBBABDCBDDACDCBDCDCDCAABDADBBCCAACCDBDDCBDBACABABABACDADBAAAADAACADAACABABACACBABBABCCBDDACD', '2608861,2608866,2608871,2608876,2608882,2608820,2608824,2608828,2608829,2608836,2600937,2608775,2608779,2608783,2608787,2608891,2608895,2608899,2608903,2608907,2608737,2608741,2608745,2608749,2608769,2599599,2600801,2600803,2600804,2600805,2600808,2600811,2600812,2600813,2600814,2600815,2600818,2600819,2600820,2600825,2600826,2600827,2600831,2600832,2600833,2600837,2600838,2600839,2600846,2600847,2600848,2600853,2600854,2600855,2600856,2600857,2600875,2600884,2600905,2600914,2601424,2601425,2601426,2601430,2601431,2601432,2601439,2601440,2601441,2601448,2601449,2601450,2601454,2601455,2601456,2601460,2601461,2601462,2601469,2601470,2601471,2601478,2601479,2601480,2601498,2601514,2601679,2601680,2601681,2601682,2601684,2601685,2601686,2601687,2601688,2601691,2601693,2601695,2601698,2601700', '{}'),
  ('copa-2022-12-24-s2', 2022, '2022-12-24', 'Shift 2', 'https://esb.mp.gov.in/Old_Question_Papers/QB_2022/ITITO_2022_QB.pdf', 'https://web.archive.org/web/20250602195743id_/http://esb.mp.gov.in/Old_Question_Papers/QB_2022/ITITO_2022_QB.pdf', 1057, 'MPESB 2022 rulebook, page 41',
   'DBABBCCABDDBCDACDAABADCCADAADCACDCDDADDDCBDCABDCCCBDBCCDCCAAAADABDBCCABBCBDBACDBDBBCBACADADCADDACDCA', '2608862,2608867,2608872,2608877,2608883,2590980,2590999,2608830,2608837,2608841,2600988,2608788,2608792,2608796,2608804,2608908,2608912,2608916,2608920,2608936,2605834,2605853,2608758,2608762,2608770,2600806,2600807,2600809,2600816,2600817,2600821,2600822,2600823,2600824,2600828,2600829,2600830,2600834,2600835,2600836,2600840,2600841,2600842,2600843,2600849,2600850,2600851,2600858,2600859,2600860,2601427,2601428,2601429,2601433,2601434,2601435,2601436,2601442,2601443,2601444,2601445,2601451,2601452,2601453,2601457,2601458,2601459,2601463,2601464,2601465,2601466,2601472,2601473,2601474,2601475,2601481,2601482,2601483,2601683,2601692,2601694,2601696,2601697,2601699,2601701,2601703,2601705,2601707,2602221,2602222,2602230,2602231,2602251,2602252,2602335,2602336,2602337,2602338,2602348,2602349', '{}'),
  ('copa-2024-09-30-s1', 2024, '2024-09-30', 'Shift 1', 'https://esb.mp.gov.in/Old_Question_Papers/QB_2024/ITITO_2024.pdf', 'https://web.archive.org/web/20250601045136id_/http://esb.mp.gov.in/Old_Question_Papers/QB_2024/ITITO_2024.pdf', 717, 'MPESB 2024 rulebook, page 29',
   'BCAAAABCBAAACAADACDAABACBDABCDBCBDDDACADBCDACBAACADDDBAAACDCACDBCDCABCBCBCDCDDCBBDBAACAABCDACAABADBA', '2601446,2601447,2601468,2601704,2602217,2602218,2602228,2602229,2602243,2602244,2602245,2602246,2602256,2602257,2602269,2602270,2602271,2602272,2602273,2602274,2602281,2602296,2602297,2602298,2602299,2602300,2602301,2602311,2602326,2602327,2602328,2602329,2602330,2602331,2602346,2605612,2605613,2605614,2605615,2605950,2605951,2605952,2605953,2605954,2605955,2605983,2605984,2605985,2605986,2605987,2605988,2606006,2606007,2606008,2606009,2606010,2606011,2606051,2606052,2606053,2606054,2606055,2606056,2606057,2606058,2606484,2606485,2606486,2606487,2606501,2606502,2606503,2606504,2606505,2606506,2978620,2980256,2980271,2980311,2980362,2980456,2987537,2987554,2987961,2976916,2976943,2976983,2977777,2977782,2977792,2988871,2988935,2989163,2989272,2989286,2989323,2988312,2988327,2988367,2988628', '{}'),
  ('copa-2024-09-30-s2', 2024, '2024-09-30', 'Shift 2', 'https://esb.mp.gov.in/Old_Question_Papers/QB_2024/ITITO_2024.pdf', 'https://web.archive.org/web/20250601045136id_/http://esb.mp.gov.in/Old_Question_Papers/QB_2024/ITITO_2024.pdf', 755, 'MPESB 2024 rulebook, page 29',
   'CBABCBDCBCBABBDDABBCCABABABCBDAAABDBDABBABBCDBDDABDDABADADCADCABDABCDDBDDACACBDCBBACACCDCBDCCBCABBCB', '2601476,2601706,2602219,2602220,2602232,2602233,2602247,2602248,2602258,2602259,2602275,2602276,2602282,2602302,2602303,2602304,2602312,2602332,2602333,2602334,2602347,2605616,2605617,2605618,2605619,2605620,2605621,2605627,2605628,2605629,2605642,2605643,2605644,2605645,2605646,2605647,2605956,2605957,2605958,2605959,2605960,2605961,2605989,2605990,2605991,2605992,2606012,2606013,2606014,2606015,2606016,2606017,2606023,2606024,2606025,2606059,2606060,2606061,2606062,2606063,2606064,2606454,2606455,2606488,2606489,2606490,2606491,2606492,2606493,2606507,2606508,2606509,2606510,2606511,2606512,2978621,2980257,2980272,2980312,2980363,2980457,2987538,2987555,2987962,2976917,2976944,2976984,2977778,2977783,2977793,2988872,2988936,2989164,2989273,2989287,2989324,2988313,2988328,2988368,2988629', '{}'),
  ('copa-2024-10-01-s1', 2024, '2024-10-01', 'Shift 1', 'https://esb.mp.gov.in/Old_Question_Papers/QB_2024/ITITO_2024.pdf', 'https://web.archive.org/web/20250601045136id_/http://esb.mp.gov.in/Old_Question_Papers/QB_2024/ITITO_2024.pdf', 1, 'MPESB 2024 rulebook, page 29',
   'AADDAACADDBCDDADDDAACACADBABDBAADAAADDACACACCBABAACABCBCBDCBDCACBBDBDADBCACDCDADADBACAADBBBABABCDDAD', '2601477,2602223,2602224,2602234,2602235,2602249,2602250,2602260,2602261,2602277,2602278,2602283,2602313,2602339,2602350,2605622,2605623,2605624,2605625,2605626,2605630,2605631,2605632,2605633,2605634,2605635,2605648,2605649,2605650,2605651,2605933,2605962,2605963,2605964,2606018,2606019,2606020,2606021,2606022,2606026,2606027,2606028,2606029,2606030,2606031,2606065,2606066,2606067,2606068,2606069,2606070,2606439,2606440,2606441,2606442,2606443,2606456,2606457,2606458,2606459,2606460,2606461,2606469,2606494,2606495,2606496,2606497,2606498,2606513,2606623,2606638,2606639,2606640,2606641,2606642,2978622,2980258,2980273,2980313,2980364,2980458,2987539,2987556,2987603,2976918,2976945,2976985,2977779,2977784,2977794,2988873,2988937,2989165,2989274,2989288,2989325,2988314,2988329,2988369,2988630', '{}'),
  ('copa-2024-10-01-s2', 2024, '2024-10-01', 'Shift 2', 'https://esb.mp.gov.in/Old_Question_Papers/QB_2024/ITITO_2024.pdf', 'https://web.archive.org/web/20250601045136id_/http://esb.mp.gov.in/Old_Question_Papers/QB_2024/ITITO_2024.pdf', 38, 'MPESB 2024 rulebook, page 29',
   'ADADCDBBBBDBDDBDBCCCACDCABCBBBCACADCDCCBDDACBDDACABBBCADBCCDBADDCCAACCACBCBCABBAABBCACBDABBDBCAABDCD', '2602225,2602236,2602253,2602262,2602279,2602284,2602305,2602314,2602340,2602351,2605636,2605637,2605638,2605639,2605640,2605641,2605934,2605935,2605936,2605937,2605938,2605939,2605965,2605966,2605967,2605968,2605969,2605970,2606032,2606033,2606034,2606035,2606036,2606037,2606071,2606072,2606073,2606074,2606075,2606076,2606444,2606445,2606446,2606447,2606448,2606449,2606462,2606463,2606464,2606465,2606466,2606467,2606470,2606471,2606472,2606473,2606474,2606475,2606624,2606625,2606626,2606627,2606628,2606629,2606643,2606644,2606645,2606646,2606647,2606648,2996087,2996093,2996147,2996153,2996213,2978623,2980259,2980274,2980314,2980365,2980459,2987540,2987557,2987604,2976919,2976946,2976986,2977780,2977785,2977795,2988874,2988938,2989166,2989289,2989307,2989326,2988315,2988330,2988370,2988631', '{}'),
  ('copa-2024-10-03-s1', 2024, '2024-10-03', 'Shift 1', 'https://esb.mp.gov.in/Old_Question_Papers/QB_2024/ITITO_2024.pdf', 'https://web.archive.org/web/20250601045136id_/http://esb.mp.gov.in/Old_Question_Papers/QB_2024/ITITO_2024.pdf', 112, 'MPESB 2024 rulebook, page 29',
   'DCACAABCDBABBDCADBDBAABCACDAAAAABCAAADBABCDDCCDDACBDDADACBBBBBABBBBABBBBBAACBCDDCADBBACBCCDAADCCDAAB', '2602285,2602306,2602315,2602341,2602352,2605940,2605941,2605942,2605943,2605971,2605972,2605973,2605974,2605975,2605976,2605993,2605994,2605995,2605996,2605997,2605998,2606038,2606039,2606040,2606041,2606042,2606043,2606077,2606078,2606079,2606080,2606450,2606451,2606452,2606453,2606468,2606476,2606477,2606478,2606479,2606480,2606481,2606559,2606560,2606561,2606562,2606563,2606630,2606631,2606632,2606633,2606634,2606635,2606649,2606650,2606651,2606652,2996088,2996089,2996094,2996095,2996099,2996100,2996123,2996124,2996148,2996149,2996154,2996155,2996214,2996215,2996341,2996342,2996367,2996368,2978625,2980276,2980296,2980316,2980356,2980367,2987559,2987589,2987606,2976948,2976968,2976988,2977787,2977797,2977817,2988876,2988940,2989209,2989291,2989309,2989328,2988332,2988352,2988372,2988633', '{}');
insert into public.exam_papers (ref, name, exam_year, exam_date, shift, source_url, copy_url, source_page, source_type, key_status, marking_source)
  select ref, 'MP ITI Training Officer (COPA) ' || exam_year, exam_year, exam_date, shift, source_url, copy_url, source_page, 'official', 'official', marking_source
  from found_papers on conflict (ref) do nothing;
insert into public.exam_paper_keys (ref, answers, official_ids, cancelled)
  select ref, answers, string_to_array(ids, ','), cancelled from found_papers on conflict (ref) do nothing;
drop table found_papers;

-- 2 ---------------------------------------------------------------------------------------------
alter table public.papers drop constraint if exists papers_kind_check;
alter table public.papers add constraint papers_kind_check check (kind in ('practice', 'previous_year', 'official'));
alter table public.papers add column if not exists exam_ref text references public.exam_papers(ref);
create unique index if not exists papers_exam_ref_idx on public.papers (exam_ref);
alter table public.papers drop constraint if exists papers_official_chk;
alter table public.papers add constraint papers_official_chk check ((kind = 'official') = (exam_ref is not null));

-- The stable id of a real question is exam_ref plus pyq_no, so the same question asked in two shifts is kept twice.
alter table public.questions add column if not exists exam_ref text references public.exam_papers(ref);
alter table public.questions add column if not exists pyq_no int check (pyq_no between 1 and 200);
alter table public.questions add column if not exists official_id text check (char_length(official_id) <= 40);
alter table public.questions add column if not exists original_language text check (original_language in ('en', 'hi', 'both'));
alter table public.questions add column if not exists translated text check (translated in ('en', 'hi'));
alter table public.questions add column if not exists answer_status text check (answer_status in ('official', 'unofficial', 'unverified'));
alter table public.questions add column if not exists cancelled boolean not null default false;
alter table public.questions drop constraint if exists questions_pyq_chk;
alter table public.questions add constraint questions_pyq_chk
  check ((exam_ref is null and pyq_no is null and answer_status is null) or (exam_ref is not null and pyq_no is not null and answer_status is not null and original_language is not null));
create unique index if not exists questions_pyq_idx on public.questions (exam_ref, pyq_no);

-- 3 ---------------------------------------------------------------------------------------------
-- Every other test picks from published questions, so these two kinds are never published.
create or replace function public.hold_unscored_question()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if new.status = 'published' and new.exam_ref is not null and (new.cancelled or new.answer_status = 'unverified') then new.status := 'draft'; end if;
  return new;
end;
$$;
drop trigger if exists hold_unscored_question on public.questions;
create trigger hold_unscored_question before insert or update on public.questions for each row execute function public.hold_unscored_question();

-- An edit can never move a real question away from the official answer.
create or replace function public.keep_official_key()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare v_right text; v_no int;
begin
  select substr(k.answers, q.pyq_no, 1), q.pyq_no into v_right, v_no
    from question_versions v join questions q on q.id = v.question_id join exam_paper_keys k on k.ref = q.exam_ref
    where v.id = new.question_version_id and q.answer_status = 'official';
  if v_right <> '' and v_right <> new.correct_key then raise exception 'The official key says % for question %', v_right, v_no; end if;
  return new;
end;
$$;
revoke all on function public.keep_official_key() from public, anon, authenticated;
drop trigger if exists keep_official_key on public.question_keys;
create trigger keep_official_key before insert or update on public.question_keys for each row execute function public.keep_official_key();

-- As in 0034, but a question worth 0 marks is left out of the score, the counts, the accuracy and the topic figures.
-- The board also takes cancelled questions out of the total.
create or replace function public.submit_attempt(p_attempt uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  a attempts%rowtype;
  v_score numeric := 0;
  v_max numeric := 0;
  v_correct int := 0;
  v_incorrect int := 0;
  v_unattempted int := 0;
  v_day date := (now() at time zone 'Asia/Kolkata')::date;
  r record;
begin
  select * into a from attempts where id = p_attempt and user_id = v_uid for update;
  if not found then raise exception 'attempt not found'; end if;

  if a.status = 'submitted' then
    return jsonb_build_object(
      'score', a.score, 'max_score', a.max_score, 'correct', a.correct,
      'incorrect', a.incorrect, 'unattempted', a.unattempted, 'accuracy', a.accuracy
    );
  end if;

  -- The answer given before the key was shown is the one that counts.
  update attempt_answers aa set selected_key = aq.revealed_key
    from attempt_questions aq
    where aa.attempt_id = p_attempt and aq.attempt_id = p_attempt
      and aq.question_version_id = aa.question_version_id and aq.revealed_at is not null
      and aa.selected_key is distinct from aq.revealed_key;
  insert into attempt_answers (attempt_id, question_version_id, user_id, selected_key)
    select p_attempt, aq.question_version_id, v_uid, aq.revealed_key
    from attempt_questions aq
    where aq.attempt_id = p_attempt and aq.revealed_key is not null
    on conflict (attempt_id, question_version_id) do nothing;

  with graded as (
    select
      aq.question_version_id as vid,
      qv.marks,
      -- The real exam takes nothing off. A student who switches negative marks on for practice loses a quarter,
      -- unless the question says something else.
      case when qv.negative_marks > 0 then qv.negative_marks else 0.25 end as negative_marks,
      aa.selected_key,
      (aa.selected_key is not null and aa.selected_key = qk.correct_key) as is_correct
    from attempt_questions aq
    join question_versions qv on qv.id = aq.question_version_id
    join question_keys qk on qk.question_version_id = aq.question_version_id
    left join attempt_answers aa
      on aa.attempt_id = aq.attempt_id and aa.question_version_id = aq.question_version_id
    where aq.attempt_id = p_attempt
  ), upd as (
    update attempt_answers ans
    set is_correct = case when g.selected_key is null or g.marks = 0 then null else g.is_correct end, updated_at = now()
    from graded g
    where ans.attempt_id = p_attempt and ans.question_version_id = g.vid
    returning 1
  )
  select
    coalesce(sum(marks), 0),
    coalesce(sum(case when is_correct then marks
                      when selected_key is not null and a.negative_marks and marks > 0 then -negative_marks
                      else 0 end), 0),
    coalesce(sum(case when is_correct and marks > 0 then 1 else 0 end), 0),
    coalesce(sum(case when selected_key is not null and not is_correct and marks > 0 then 1 else 0 end), 0),
    coalesce(sum(case when selected_key is null and marks > 0 then 1 else 0 end), 0)
  into v_max, v_score, v_correct, v_incorrect, v_unattempted
  from graded;

  update attempts set
    status = 'submitted',
    submitted_at = now(),
    time_taken_sec = extract(epoch from (now() - started_at))::int,
    score = v_score,
    max_score = v_max,
    correct = v_correct,
    incorrect = v_incorrect,
    unattempted = v_unattempted,
    accuracy = case when v_correct + v_incorrect = 0 then null
                    else round(100.0 * v_correct / (v_correct + v_incorrect), 2) end
  where id = p_attempt;

  -- Per-topic totals, used by dashboards and weak-topic detection.
  insert into topic_stats (user_id, topic_id, attempted, correct, updated_at)
  select v_uid, aq.topic_id, count(*), count(*) filter (where aa.is_correct), now()
  from attempt_questions aq
  left join attempt_answers aa
    on aa.attempt_id = aq.attempt_id and aa.question_version_id = aq.question_version_id
  where aq.attempt_id = p_attempt and aa.selected_key is not null and aa.is_correct is not null
  group by aq.topic_id
  on conflict (user_id, topic_id) do update set
    attempted = topic_stats.attempted + excluded.attempted,
    correct = topic_stats.correct + excluded.correct,
    updated_at = now();

  -- Every answered question moves on the revision schedule.
  for r in
    select q.id, q.topic_id, aa.is_correct, aa.confidence
    from attempt_answers aa
    join question_versions qv on qv.id = aa.question_version_id
    join questions q on q.id = qv.question_id and q.status = 'published'
    where aa.attempt_id = p_attempt and aa.selected_key is not null and aa.is_correct is not null
  loop
    perform review_record(v_uid, 'question', r.id, r.topic_id, r.is_correct, r.confidence, v_day);
  end loop;

  return jsonb_build_object(
    'score', v_score, 'max_score', v_max, 'correct', v_correct,
    'incorrect', v_incorrect, 'unattempted', v_unattempted,
    'accuracy', case when v_correct + v_incorrect = 0 then null
                     else round(100.0 * v_correct / (v_correct + v_incorrect), 2) end
  );
end;
$$;

-- 4 ---------------------------------------------------------------------------------------------
-- p_paper needs only a ref when the paper is already on record. Otherwise it also describes the source.
-- Returns what happened. A question number that is already saved is never added twice or overwritten.
create or replace function public.admin_import_official(p_paper jsonb, p_publish boolean, p_items jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_ref text := p_paper->>'ref';
  e exam_papers%rowtype; k exam_paper_keys%rowtype; v_p papers%rowtype;
  v_item jsonb; v_opt jsonb; v_i int; v_no int; v_key text; v_answer text; v_status text; v_lang text; v_tr text; v_cancelled boolean;
  v_topic uuid; v_subject uuid; v_track text; v_exam uuid; v_q uuid; v_v uuid; v_old text; v_official boolean;
  v_added int := 0; v_same int := 0; v_different int[] := '{}';
begin
  if not public.is_admin() then raise exception 'admin only'; end if;
  if jsonb_typeof(p_items) is distinct from 'array' or jsonb_array_length(p_items) not between 1 and 200 then raise exception 'send 1 to 200 questions of one paper'; end if;

  select * into e from exam_papers where ref = v_ref for update;
  if not found then
    v_official := coalesce(p_paper->>'source_url', '') ~ '^https://(web\.archive\.org/web/[0-9a-z_]+/https?://)?(www\.)?(esb|peb)\.mp\.gov\.in/';
    insert into exam_papers (ref, name, exam_year, exam_date, shift, question_count, duration_min, source_url, source_type, key_status)
    values (v_ref, btrim(p_paper->>'name'), (p_paper->>'exam_year')::int, nullif(p_paper->>'exam_date', '')::date, nullif(btrim(p_paper->>'shift'), ''),
            coalesce((p_paper->>'question_count')::int, 100), coalesce((p_paper->>'duration_min')::int, 120), p_paper->>'source_url',
            case when v_official then 'official' else 'reproduction' end, 'unverified')
    returning * into e;
  end if;
  select * into k from exam_paper_keys where ref = v_ref;

  select * into v_p from papers where exam_ref = v_ref;
  if not found then
    insert into papers (title, status, question_count, created_by, kind, exam_year, exam_shift, exam_ref)
    values ('COPA ' || coalesce(to_char(e.exam_date, 'FMDD Mon YYYY'), e.exam_year::text) || coalesce(', ' || e.shift, ''), 'draft', 0, auth.uid(), 'official', e.exam_year, e.shift, v_ref)
    returning * into v_p;
  end if;

  for v_item in select value from jsonb_array_elements(p_items) loop
    v_no := (v_item->>'no')::int;
    if v_no is null or v_no not between 1 and e.question_count then raise exception 'Question number % is not in this paper', coalesce(v_item->>'no', '(blank)'); end if;

    select t.subject_id, s.track, s.exam_id into v_subject, v_track, v_exam from topics t join subjects s on s.id = t.subject_id where t.id = (v_item->>'topic_id')::uuid;
    if not found then raise exception 'Question %: topic not found', v_no; end if;
    v_topic := (v_item->>'topic_id')::uuid;
    if coalesce(btrim(v_item->>'stem_en'), '') = '' then raise exception 'Question %: the question text is blank', v_no; end if;
    if jsonb_typeof(v_item->'options') is distinct from 'array' or jsonb_array_length(v_item->'options') <> 4 then raise exception 'Question %: a real question needs its four options', v_no; end if;
    v_i := 0;
    for v_opt in select value from jsonb_array_elements(v_item->'options') loop
      v_i := v_i + 1;
      if v_opt->>'key' is distinct from substr('ABCD', v_i, 1) or coalesce(btrim(v_opt->>'en'), '') = '' then raise exception 'Question %: options must be A, B, C and D in the order of the paper, each with text', v_no; end if;
    end loop;

    v_key := nullif(substr(k.answers, v_no, 1), '');
    v_answer := nullif(upper(btrim(v_item->>'correct')), '');
    if v_key is not null and v_answer is not null and v_answer <> v_key then raise exception 'Question %: the sheet says %, the official key says %', v_no, v_answer, v_key; end if;
    v_answer := coalesce(v_answer, v_key);
    if v_answer is null or v_answer !~ '^[A-D]$' then raise exception 'Question %: an answer A to D is needed, because no official key is saved for this paper', v_no; end if;
    if nullif(v_item->>'official_id', '') is not null and k.official_ids[v_no] is not null and v_item->>'official_id' <> k.official_ids[v_no] then
      raise exception 'Question %: the board''s id is %, not %', v_no, k.official_ids[v_no], v_item->>'official_id';
    end if;
    -- "Official" needs an official file. A key copied from another site is at most unofficial.
    v_status := case when v_key is not null then 'official'
                     when v_item->>'answer_status' = 'official' and e.source_type = 'official' then 'official'
                     when v_item->>'answer_status' in ('official', 'unofficial') then 'unofficial'
                     else 'unverified' end;
    v_cancelled := coalesce(v_no = any (k.cancelled), false) or coalesce((v_item->>'cancelled')::boolean, false);
    v_lang := coalesce(nullif(v_item->>'original_language', ''), 'both');
    v_tr := nullif(v_item->>'translated', '');

    select qv.stem_en into v_old from questions q join question_versions qv on qv.id = q.current_version_id where q.exam_ref = v_ref and q.pyq_no = v_no;
    if found then
      if v_old = btrim(v_item->>'stem_en') then v_same := v_same + 1; else v_different := v_different || v_no; end if;
      continue;
    end if;

    insert into questions (exam_id, track, subject_id, topic_id, status, source, source_year, difficulty, paper_id, exam_ref, pyq_no, official_id, original_language, translated, answer_status, cancelled)
    values (v_exam, v_track, v_subject, v_topic, v_p.status, v_p.title, e.exam_year, coalesce((v_item->>'difficulty')::int, 2), v_p.id, v_ref, v_no,
            coalesce(nullif(v_item->>'official_id', ''), k.official_ids[v_no]), v_lang, v_tr, v_status, v_cancelled)
    returning id into v_q;
    -- Hindi printed in the paper is shown at once. A translation waits for approval, like every other translation.
    insert into question_versions (question_id, version, stem_en, stem_hi, options, marks, negative_marks, hi_status)
    values (v_q, 1, btrim(v_item->>'stem_en'), nullif(btrim(v_item->>'stem_hi'), ''), v_item->'options', case when v_cancelled or v_status = 'unverified' then 0 else 1 end, 0,
            case when nullif(btrim(v_item->>'stem_hi'), '') is null then 'none' when v_tr = 'hi' then 'draft' else 'approved' end)
    returning id into v_v;
    insert into question_keys (question_version_id, correct_key, explanation_en, explanation_hi)
    values (v_v, v_answer, nullif(btrim(v_item->>'explanation_en'), ''), nullif(btrim(v_item->>'explanation_hi'), ''));
    update questions set current_version_id = v_v where id = v_q;
    v_added := v_added + 1;
  end loop;

  update papers set question_count = (select count(*) from questions where paper_id = v_p.id and not withdrawn) where id = v_p.id;
  if p_publish then perform admin_set_paper_status(v_p.id, 'published'); end if;
  -- A paper without a saved key is only as good as the weakest of its answers.
  if k.ref is null then
    update exam_papers set key_status = (
      select case when bool_or(q.answer_status = 'unverified') then 'unverified' when bool_or(q.answer_status = 'unofficial') then 'unofficial' else 'official' end
      from questions q where q.exam_ref = v_ref) where ref = v_ref;
  end if;
  return jsonb_build_object('paper_id', v_p.id, 'added', v_added, 'same', v_same, 'different', to_jsonb(v_different));
end;
$$;

-- 5 ---------------------------------------------------------------------------------------------
alter table public.attempts drop constraint if exists attempts_purpose_chk;
alter table public.attempts add constraint attempts_purpose_chk check (purpose in ('review', 'mistakes', 'saved', 'quiz', 'past', 'official'));

-- The whole paper in its own order. Time follows the real pace when only part of the paper has been added.
create or replace function public.start_official_paper(p_ref text, p_timed boolean)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare v_uid uuid := auth.uid(); v_p papers%rowtype; e exam_papers%rowtype; v_attempt uuid; v_n int;
begin
  perform check_open_attempts(v_uid);
  select * into v_p from papers where exam_ref = p_ref and status = 'published';
  if not found then raise exception 'This paper has not been added yet'; end if;
  select * into e from exam_papers where ref = p_ref;
  insert into attempts (user_id, mode, track, negative_marks, paper_id, purpose)
  values (v_uid, case when p_timed then 'exam' else 'practice' end, 'trade', false, v_p.id, 'official') returning id into v_attempt;
  insert into attempt_questions (attempt_id, position, question_version_id, topic_id, subject_id)
  select v_attempt, row_number() over (order by q.pyq_no), q.current_version_id, q.topic_id, q.subject_id
  from questions q where q.paper_id = v_p.id and q.current_version_id is not null and not q.withdrawn;
  get diagnostics v_n = row_count;
  if v_n = 0 then raise exception 'This paper has not been added yet'; end if;
  if p_timed then update attempts set duration_sec = greatest(60, round(v_n * e.duration_min * 60.0 / e.question_count))::int where id = v_attempt; end if;
  return v_attempt;
end;
$$;

-- Untimed practice across years, papers, a subject or a topic. Questions not answered before come first.
create or replace function public.start_official_mix(p_years int[] default null, p_refs text[] default null, p_subject uuid default null, p_topic uuid default null, p_count int default 20)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare v_uid uuid := auth.uid(); v_attempt uuid; v_n int;
begin
  perform check_open_attempts(v_uid);
  insert into attempts (user_id, mode, track, subject_id, topic_id, negative_marks, purpose)
  values (v_uid, 'practice', 'trade', coalesce(p_subject, (select subject_id from topics where id = p_topic)), p_topic, false, 'official') returning id into v_attempt;
  insert into attempt_questions (attempt_id, position, question_version_id, topic_id, subject_id)
  select v_attempt, row_number() over (order by x.seen, x.r), x.vid, x.topic_id, x.subject_id
  from (
    select q.current_version_id as vid, q.topic_id, q.subject_id, random() as r,
           exists (select 1 from attempt_answers aa where aa.user_id = v_uid and aa.question_version_id = q.current_version_id and aa.selected_key is not null) as seen
    from questions q join papers p on p.id = q.paper_id and p.status = 'published' join exam_papers e on e.ref = q.exam_ref
    where not q.withdrawn and not q.cancelled and q.current_version_id is not null
      and (p_years is null or e.exam_year = any (p_years)) and (p_refs is null or q.exam_ref = any (p_refs))
      and (p_subject is null or q.subject_id = p_subject) and (p_topic is null or q.topic_id = p_topic)
    order by 5, 4 limit least(greatest(coalesce(p_count, 20), 5), 100)
  ) x;
  get diagnostics v_n = row_count;
  if v_n = 0 then raise exception 'No previous-year questions match these choices yet'; end if;
  if not exists (select 1 from attempt_questions aq join subjects s on s.id = aq.subject_id where aq.attempt_id = v_attempt and s.track = 'trade') then
    update attempts set track = 'non_trade' where id = v_attempt;
  end if;
  return v_attempt;
end;
$$;

-- The wrong answers of one finished test, in the same order.
create or replace function public.start_retry_wrong(p_attempt uuid)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare v_uid uuid := auth.uid(); a attempts%rowtype; v_attempt uuid; v_n int;
begin
  perform check_open_attempts(v_uid);
  select * into a from attempts where id = p_attempt and user_id = v_uid and status = 'submitted' and purpose = 'official';
  if not found then raise exception 'test not found'; end if;
  insert into attempts (user_id, mode, track, subject_id, topic_id, negative_marks, purpose)
  values (v_uid, 'practice', a.track, a.subject_id, a.topic_id, false, 'official') returning id into v_attempt;
  insert into attempt_questions (attempt_id, position, question_version_id, topic_id, subject_id)
  select v_attempt, row_number() over (order by aq.position), aq.question_version_id, aq.topic_id, aq.subject_id
  from attempt_questions aq join attempt_answers aa on aa.attempt_id = aq.attempt_id and aa.question_version_id = aq.question_version_id
  where aq.attempt_id = p_attempt and aa.is_correct = false;
  get diagnostics v_n = row_count;
  if v_n = 0 then raise exception 'There are no wrong answers to retry'; end if;
  return v_attempt;
end;
$$;

-- 6 ---------------------------------------------------------------------------------------------
-- How much of each real paper has been added. Students get published papers only.
create or replace function public.official_counts()
returns table (ref text, paper_id uuid, status text, topic_id uuid, subject_id uuid, n int, official int, unofficial int, unverified int, cancelled int)
language sql
stable
security definer
set search_path = public
as $$
  select q.exam_ref, p.id, p.status, q.topic_id, q.subject_id, count(*)::int,
         count(*) filter (where q.answer_status = 'official')::int, count(*) filter (where q.answer_status = 'unofficial')::int,
         count(*) filter (where q.answer_status = 'unverified')::int, count(*) filter (where q.cancelled)::int
  from questions q join papers p on p.id = q.paper_id and p.kind = 'official'
  where auth.uid() is not null and not q.withdrawn and q.current_version_id is not null and (p.status = 'published' or is_admin())
  group by q.exam_ref, p.id, p.status, q.topic_id, q.subject_id;
$$;

-- Which questions of a student's own test are real ones, and where each was asked.
create or replace function public.attempt_official_info(p_attempt uuid)
returns table (question_no int, ref text, pyq_no int, exam_year int, exam_date date, shift text, answer_status text, cancelled boolean, original_language text, translated text, source_url text, copy_url text, source_page int, source_type text)
language sql
stable
security definer
set search_path = public
as $$
  select aq.position, e.ref, q.pyq_no, e.exam_year, e.exam_date, e.shift, q.answer_status, q.cancelled, q.original_language, q.translated, e.source_url, e.copy_url, e.source_page, e.source_type
  from attempts a join attempt_questions aq on aq.attempt_id = a.id join question_versions v on v.id = aq.question_version_id
  join questions q on q.id = v.question_id join exam_papers e on e.ref = q.exam_ref
  where a.id = p_attempt and a.user_id = auth.uid() order by aq.position;
$$;

-- As in 0008 and 0035, without the real papers, which have their own page.
create or replace function public.paper_batch_counts()
returns table (paper_id uuid, subject_id uuid, level int, n int)
language sql
stable
security definer
set search_path = public
as $$
  select q.paper_id, q.subject_id, q.difficulty, count(*)::int
  from questions q
  where auth.uid() is not null and q.status = 'published' and q.current_version_id is not null and q.paper_id is not null and q.exam_ref is null
  group by q.paper_id, q.subject_id, q.difficulty;
$$;

do $$
declare f text;
begin
  foreach f in array array['submit_attempt(uuid)', 'admin_import_official(jsonb, boolean, jsonb)', 'start_official_paper(text, boolean)',
    'start_official_mix(int[], text[], uuid, uuid, int)', 'start_retry_wrong(uuid)', 'official_counts()', 'attempt_official_info(uuid)', 'paper_batch_counts()'] loop
    execute format('revoke all on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end $$;

insert into public.schema_updates (name, ran_at) values ('0036_official_papers', now()) on conflict (name) do nothing;
