# ScamShield — Database Setup (Supabase)

Everything here is **free** (Supabase free tier). You do not need to know SQL — just copy-paste.

## Step 1: Create a Supabase account

1. Go to https://supabase.com
2. Click **Start your project** → sign up with GitHub or email.

## Step 2: Create a new project

1. Click **New project**.
2. Choose your organization (the free one is fine).
3. **Name**: `scamshield` (or anything).
4. **Database password**: click **Generate a password** and **SAVE IT somewhere safe** (e.g., a password manager). You likely won't need it again, but keep it.
5. **Region**: pick the one closest to your users (e.g., `South Asia (Mumbai)` if available, else `Southeast Asia (Singapore)`).
6. Click **Create new project** and wait ~2 minutes.

## Step 3: Run the SQL files

1. In the left sidebar click **SQL Editor** (icon looks like a terminal).
2. Click **+ New query**.
3. In VS Code, open `database/schema.sql`, press `Ctrl+A` then `Ctrl+C` to copy everything.
4. Paste into the SQL editor, click **Run** (bottom right). Wait for "Success. No rows returned".
5. Repeat for, **in this order**:
   - `database/policies.sql`
   - `database/indexes.sql`
   - `database/seed-demo-data.sql`

If you see an error, make sure you ran them in order and that `schema.sql` fully succeeded.

## Step 4: Get your API keys

1. Left sidebar → **Project Settings** (gear icon) → **API** (or **Data API**).
2. Copy these three values into your `.env` file:

   ```
   SUPABASE_URL=https://xxxx.supabase.co
   SUPABASE_ANON_KEY=eyJhbGciOi...   (the "anon" / "publishable" key)
   SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOi...   (the "service_role" key — SECRET!)
   ```

> **Warning:** The `service_role` key bypasses all security. It must ONLY live in
> `.env` (local) and Netlify environment variables (production). It must NEVER
> appear in frontend code, `VITE_` variables, or GitHub.

## Step 5: Test the connection

After setting env vars, run the functions via `netlify dev` or deploy — then check
Supabase **Table Editor → analysis_statistics**: rows appear after each analysis.

## How the pieces connect (simple version)

```
Browser (React app)
   │  POST /.netlify/functions/analyze-message
   ▼
Netlify Function (server-side)
   │  uses SUPABASE_SERVICE_ROLE_KEY
   ▼
Supabase PostgreSQL (stores anonymized stats only)
```

- The browser never talks to Supabase directly for stats.
- RLS policies deny ALL public table access — only the service-role key (used by
  trusted backend functions) can read/write.
- Admin dashboard data also flows through `admin-analytics` function which checks
  the admin session cookie first.
