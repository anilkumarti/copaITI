# Moving the database to a new Supabase project

Used to move from Seoul (`ap-northeast-2`) to Mumbai (`ap-south-1`). Nothing here holds a password or student data:
connection strings live in `~/.copa-db-move.env` (chmod 600) and dumps in `~/copa-db-move/`, both outside the repo.

1. In `~/.copa-db-move.env` (chmod 600) put `OLD_DB_URL` / `NEW_DB_URL` (Supabase > Connect > Session pooler URI, without the
   password) and `OLD_DB_PASSWORD` / `NEW_DB_PASSWORD` on their own lines. The file is read as text, never run.
2. `scripts/db-move/move.sh check`: versions, and that the new project is empty.
3. Practice run: `move.sh dump`, `move.sh restore`, `move.sh compare` on a fresh new project. Delete and recreate the new project's
   public tables (or the project) before the real run, since `restore` refuses a non-empty project.
4. Move day: set `MAINTENANCE=1` in Vercel and redeploy (every page shows "back in a few minutes"), run `move.sh all`,
   switch `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` and `vercel.json` `regions` to `bom1`, deploy, test,
   then remove `MAINTENANCE` and redeploy.

The new project needs the same sign-in settings by hand: Site URL and redirect URLs, anonymous sign-ins on, email templates,
SMTP if used, and asymmetric (ES256) JWT signing keys. Students sign in again once, with the same password.
