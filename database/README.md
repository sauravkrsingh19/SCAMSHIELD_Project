# ScamShield Database (Supabase PostgreSQL)

This folder contains the complete SQL for the ScamShield database.

## Files

| File | Purpose |
|---|---|
| `schema.sql` | Creates tables: `admins`, `analysis_statistics`, `security_events`, `demo_samples`, `application_settings` |
| `policies.sql` | Row Level Security — denies all public direct access; backend uses service-role key |
| `indexes.sql` | Performance indexes for analytics queries |
| `seed-demo-data.sql` | Demo samples + default settings |

## How to run (step by step)

1. Go to https://supabase.com and sign in (free).
2. Click **New project**, pick an organization, set a database password (save it somewhere safe), choose a region close to you, and wait ~2 minutes for provisioning.
3. In the left sidebar open **SQL Editor**.
4. Click **New query**, open `schema.sql`, copy ALL of it, paste into the editor, click **Run**. You should see "Success".
5. Repeat for `policies.sql`, then `indexes.sql`, then `seed-demo-data.sql` (order matters: schema → policies → indexes → seed).
6. Go to **Project Settings → API** and copy:
   - **Project URL** → `SUPABASE_URL`
   - **anon / publishable key** → `SUPABASE_ANON_KEY`
   - **service_role key** → `SUPABASE_SERVICE_ROLE_KEY` (**secret — backend only, never in frontend or Git**)

See `docs/DATABASE_SETUP.md` for full details including how to create the admin password hash.
