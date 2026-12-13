# COPA ITI Prep

Practice and mock-test platform for the MP ITI Training Officer exam (COPA trade). Built with Next.js (App Router), TypeScript and Supabase (Postgres, Auth, row-level security).

The product plan lives in a Claude Doc: "MP ITI TO COPA Prep Platform - Product Plan".

## Setup

1. Create a Supabase project at supabase.com.
2. In the Supabase SQL editor, run, in order:
   - `supabase/migrations/0001_init.sql`
   - `supabase/seed.sql`
3. Copy the env file and fill in your project values (Project Settings > API):

   ```bash
   cp .env.example .env.local
   ```

4. Install and run:

   ```bash
   npm install
   npm run dev
   ```

5. Open http://localhost:3000 and sign in with your email (magic link). In Supabase, Authentication > URL Configuration, add `http://localhost:3000/auth/callback` to the redirect URLs.

## What works (MVP core)

- Email magic-link sign-in; profile row created on sign-up.
- Dashboard: recent tests, average accuracy, weak topics (10+ attempts, under 60%).
- Practice: trade and non-trade subjects, topic or whole-subject tests, practice (untimed) or exam (72 s per question) mode.
- Test engine: timer from the server deadline, navigator, mark for review, autosave every second, resume after refresh, confirm-submit, auto-submit at the deadline.
- Practice mode: "Check answer" reveals the key and explanation for one question.
- Results: score, accuracy, per-question review with explanations (available only after submit).
- Archive: every attempt kept separately; open attempts can be resumed.

## Security model

- Answer keys live in `question_keys`, which has no user policy. Keys reach the browser only through `reveal_answer` (practice) or `get_result` (after submit).
- Grading and test start run in security-definer functions (`start_attempt`, `submit_attempt`). The browser never sends a score or a correct answer.
- Row-level security on every table. Users can read and write only their own attempts and answers, and answers can be written only while the attempt is open and before its deadline.
- Users cannot change their own `role`. Admin checks use `public.is_admin()`.
- Only the anon key is used in the browser. Never put the service-role key in this repo.

## Not built yet

- CSV import and editing a saved question (papers are added as JSON; fix mistakes by unpublishing and re-adding).
- Wrong-answer notebook and bookmarks (tables exist; no UI).
- Analytics charts, recent-accuracy windows, and recommendation text.
- Hindi UI (Hindi fields are stored, but the UI shows English).
- Question reporting UI (table exists).
- Leaderboards, daily 10, spaced revision, PWA (Phase 2 in the plan).

## Before real use

- The seed topic list is a draft. Check it against the DGT COPA CTS 3.0 curriculum and the MPESB notice.
- The three `dev-sample` questions are placeholders for testing. Remove them:

  ```sql
  delete from questions where source = 'dev-sample';
  ```

- No real questions are included. Answer keys need a human check before they are published.
- Negative marking is a per-attempt option because the rule is unconfirmed.

## Checks run

- `npm run typecheck` and `npm run build` pass.
- The migration and seed were run on an in-memory Postgres (PGlite) with Supabase-style grants. Grading, submit idempotency, answer lock after submit, key isolation, cross-user isolation, self-promotion block, and practice-only reveal were all checked. The check harness is not in the repo. It is not a substitute for testing against your real Supabase project.


## Admin area

1. Run `supabase/migrations/0003_papers_admin.sql` in the Supabase SQL editor (after 0001 and 0002).
2. Make an account an admin (SQL editor, replace the email):

   ```sql
   update profiles set role = 'admin'
   where id = (select id from auth.users where email = 'you@example.com');
   ```

3. Sign in at `/admin/login` with email and password (set the password in the SQL editor: `update auth.users set encrypted_password = crypt('...', gen_salt('bf')), email_confirmed_at = coalesce(email_confirmed_at, now()) where email = '...';`). Pick a category, subject and topic, paste a paper in the
   `copa-iti-questions/v1` JSON format, preview it, then save as a draft or publish.
   The sample button in the editor shows the format. Unpublish a paper from the papers list.

Writes go through `admin_import_paper()`, which checks `is_admin()` and stores the whole paper
or nothing. Students only see questions from published papers.
