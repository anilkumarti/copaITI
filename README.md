# COPA ITI Prep

Practice and mock-test platform for the MP ITI Training Officer exam (COPA trade). Built with Next.js (App Router), TypeScript and Supabase (Postgres, Auth, row-level security).

The product plan lives in a Claude Doc: "MP ITI TO COPA Prep Platform - Product Plan".

## Setup

1. Create a Supabase project at supabase.com.
2. In the Supabase SQL editor, run, in order:
   - `supabase/migrations/0001_init.sql`
   - `supabase/seed.sql`
   - every other file in `supabase/migrations`, by number. Files from 0033 on add their name to the `schema_updates` table, so you can see what has run.
   - `content/notes/publish.sql`, then `content/flashcards/publish.sql`
   - the files you want from `supabase/question-banks`. The `2024-*` and `gap-set-*` files load as draft papers; publish them from `/admin` after checking the answers.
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

## Content

- Notes are Markdown files in `content/notes`. After an edit run `python3 make_publish_sql.py` there, then the same in `content/flashcards`.
- `content/past-papers` holds one question per line. Run `node content/past-papers/build.mjs` to check them and build the question banks. Hindi drafts are in `content/hindi`.
- Admins can also import from a Google Sheet at `/admin/sheets`, check Hindi at `/admin/hindi` and edit cards at `/admin/flashcards`.

### Previous Year Questions

Two things are kept apart on purpose:

- **Original papers** (`papers.kind = 'official'`, Practice > Previous Year Questions): real questions with their source. `exam_papers` holds one source record per shift and `exam_paper_keys` the official answer letters, for the 12 COPA shifts MPESB has published (2016, 2022, 2024). The question text is not in this repository.
- **Based on past papers** (`papers.kind = 'previous_year'`): new questions on the same facts. Never import these as originals.

Admins add the original text under `/admin/pyq`: "Copy rows to fill" gives a `PYQ` sheet tab with everything except the questions, and the tab, a CSV or JSON can then be imported. Each answer is checked against the official key, and a question number is never added twice. Cancelled questions and unverified answers are shown but not scored, and other tests never use them. Check that you may republish the board's text before you publish it.

## Before a release

Run new migrations in the database first, then push the app. Check with:

```bash
npm test && npm run build
```

Set `RATE_LIMIT_SECRET` (any long random text) on the server so that sign-in limits and the live app share one private value.

## What works (MVP core)

- Email magic-link sign-in; profile row created on sign-up.
- Dashboard: recent tests, average accuracy, weak topics (10+ attempts, under 60%).
- Practice: trade and non-trade subjects, topic or whole-subject tests, practice (untimed) or exam (72 s per question) mode.
- Test engine: timer from the server deadline, navigator, mark for review, autosave every second, resume after refresh, confirm-submit, auto-submit at the deadline.
- Practice mode: "Check answer" reveals the key and explanation for one question and locks the answer given.
- Full mock: 75 trade + 25 general questions in 2 hours, with marks by section and subject.
- Students can report a question. Admins search, edit, withdraw and restore questions at `/admin/questions`.
- Results: score, accuracy, per-question review with explanations (available only after submit).
- Archive: every attempt kept separately; open attempts can be resumed.

## Security model

- Answer keys live in `question_keys`, which has no user policy. Keys reach the browser only through `reveal_answer` (practice) or `get_result` (after submit).
- Grading and test start run in security-definer functions (`start_attempt`, `submit_attempt`). The browser never sends a score or a correct answer.
- Row-level security on every table. Users can read and write only their own attempts and answers, and answers can be written only while the attempt is open and before its deadline.
- Users cannot change their own `role`. Admin checks use `public.is_admin()`.
- Only the anon key is used in the browser. Never put the service-role key in this repo.

## Not built yet

- Hindi UI (Hindi fields are stored, but the UI shows English).
- Previous-year questions.
- Spaced revision of single questions.

## Before real use

- The seed topic list is a draft. Check it against the DGT COPA CTS 3.0 curriculum and the MPESB notice.
- The three `dev-sample` questions are placeholders for testing. Remove them:

  ```sql
  delete from questions where source = 'dev-sample';
  ```

- No real questions are included. Answer keys need a human check before they are published.
- The exam has no negative marking (MPESB rulebook 2026, p. 50). It stays as an optional practice setting, off by default.

## Checks run

- `npm run typecheck` and `npm run build` pass.
- `npm test` runs every migration and the seed on an in-memory Postgres (PGlite, development only). It checks marking, answer locking, key secrecy, the full mock, and question reports and edits. GitHub runs it on every push. It is not a substitute for testing against your real Supabase project.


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
