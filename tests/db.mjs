// An in-memory Postgres (PGlite) with the real migrations, so the marking rules are tested as deployed.
import { readFileSync, readdirSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { pgcrypto } from '@electric-sql/pglite/contrib/pgcrypto';

const root = new URL('../supabase/', import.meta.url);
const sql = (path) => readFileSync(new URL(path, root), 'utf8');

export async function createDb() {
  const db = new PGlite({ extensions: { pgcrypto } });
  // The parts of Supabase the migrations rely on.
  await db.exec(`
    create role anon; create role authenticated; create role service_role;
    create schema auth; create schema extensions;
    grant usage on schema public, auth to anon, authenticated;
    create table auth.users (id uuid primary key default gen_random_uuid(), email text, encrypted_password text,
      raw_user_meta_data jsonb default '{}', is_anonymous boolean default false, created_at timestamptz default now(),
      last_sign_in_at timestamptz, updated_at timestamptz, email_confirmed_at timestamptz);
    create table auth.sessions (id uuid primary key default gen_random_uuid(), user_id uuid);
    create table auth.refresh_tokens (id bigserial primary key, user_id text);
    create function auth.jwt() returns jsonb language sql stable as
      $$ select coalesce(nullif(current_setting('request.jwt.claims', true), ''), '{}')::jsonb $$;
    create function auth.uid() returns uuid language sql stable as $$ select (auth.jwt() ->> 'sub')::uuid $$;
    grant execute on all functions in schema auth to anon, authenticated;
  `);
  const files = readdirSync(new URL('migrations/', root)).filter((f) => f.endsWith('.sql')).sort();
  for (const [i, f] of files.entries()) {
    try {
      await db.exec(sql(`migrations/${f}`));
      if (i === 0) await db.exec(sql('seed.sql'));
    } catch (e) {
      throw new Error(`${f}: ${e.message}`);
    }
  }

  const asOwner = () => db.exec(`reset role; select set_config('request.jwt.claims', '', false);`);
  const api = {
    db,
    /** Runs as the database owner. */
    async owner(q, params = []) { await asOwner(); return (await db.query(q, params)).rows; },
    /** Runs as a signed-in user, with row-level security on, as the app does. */
    async as(user, q, params = []) {
      await asOwner();
      await db.query(`select set_config('request.jwt.claims', $1, false)`, [JSON.stringify({ sub: user.id, is_anonymous: !!user.guest })]);
      await db.exec('set role authenticated');
      try { return (await db.query(q, params)).rows; } finally { await asOwner(); }
    },
    async user(name, { admin = false, guest = false } = {}) {
      const [{ id }] = await api.owner(`insert into auth.users (email, raw_user_meta_data, is_anonymous) values ($1, $2, $3) returning id`,
        [`${name}@example.test`, { name }, guest]);
      if (admin) await api.owner(`update profiles set role = 'admin' where id = $1`, [id]);
      return { id, guest };
    },
    /** Adds n published questions to a topic. The correct option is always B. */
    async questions(subject, n, { topic = null, negative = 0.25 } = {}) {
      return (await api.owner(`
        with t as (select t.id, t.subject_id, s.track, s.exam_id from topics t join subjects s on s.id = t.subject_id
                   where s.slug = $1 and ($2::text is null or t.slug = $2) order by t.sort_order limit 1),
        q as (insert into questions (exam_id, track, subject_id, topic_id, status)
              select exam_id, track, subject_id, id, 'published' from t, generate_series(1, $3::int) returning id),
        v as (insert into question_versions (question_id, version, stem_en, options, negative_marks)
              select id, 1, 'Question ' || id, '[{"key":"A","en":"a"},{"key":"B","en":"b"},{"key":"C","en":"c"},{"key":"D","en":"d"}]', $4 from q
              returning id, question_id),
        k as (insert into question_keys (question_version_id, correct_key, explanation_en) select id, 'B', 'Because B.' from v returning 1)
        select question_id as id, id as vid from v`, [subject, topic, n, negative]));
    },
    async link() { await api.owner(`update questions q set current_version_id = v.id from question_versions v where v.question_id = q.id and q.current_version_id is null`); },
  };
  return api;
}
