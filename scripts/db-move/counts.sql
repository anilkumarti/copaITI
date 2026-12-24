-- One line per table: rows in every public table and in the sign-in tables, then counts of the database objects.
-- Run on both projects; the two outputs must be identical.
select format('%s.%s|%s', table_schema, table_name,
  (xpath('/row/c/text()', query_to_xml(format('select count(*) as c from %I.%I', table_schema, table_name), false, true, '')))[1]::text)
from information_schema.tables
where table_type = 'BASE TABLE' and (table_schema = 'public' or (table_schema = 'auth' and table_name in ('users', 'identities')))
order by 1;
select 'functions|' || count(*) from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public';
select 'policies|' || count(*) from pg_policies where schemaname = 'public';
select 'triggers|' || count(*) from pg_trigger t join pg_class c on c.oid = t.tgrelid join pg_namespace n on n.oid = c.relnamespace where not t.tgisinternal and (n.nspname = 'public' or (n.nspname = 'auth' and c.relname = 'users'));
select 'rls_tables|' || count(*) from pg_class c join pg_namespace n on n.oid = c.relnamespace where n.nspname = 'public' and c.relkind = 'r' and c.relrowsecurity;
select 'views|' || count(*) from information_schema.views where table_schema = 'public';
