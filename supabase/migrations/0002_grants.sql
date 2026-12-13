-- Table privileges for the signed-in role. Row-level security (0001) still decides which rows
-- each user sees or changes. Without these grants the app gets "permission denied" on every table.
-- Anonymous visitors get nothing.

grant select, insert, update, delete on all tables in schema public to authenticated;
revoke all on all tables in schema public from anon;

-- Users may change only their own editable profile columns, never role.
revoke update on profiles from authenticated;
grant update (display_name, language, target_exam_id, target_date) on profiles to authenticated;

-- Future tables created by migrations get the same default for the signed-in role.
alter default privileges in schema public grant select, insert, update, delete on tables to authenticated;
alter default privileges in schema public revoke all on tables from anon;
