# ScamShield — Netlify Deployment Guide

Deploys the React frontend + Netlify Functions + environment variables.
Total time: ~20 minutes. Everything on free tiers.

## Before you start

- Project pushed to a **GitHub** repository (see Step 4–6 below).
- `.env` values ready: `GEMINI_API_KEY`, `GEMINI_MODEL`, `SUPABASE_URL`,
  `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `ADMIN_EMAILS`,
  `ADMIN_PASSWORD_HASH`, `ADMIN_SESSION_SECRET`, `PUBLIC_SITE_URL`.

## STEP 1: Create a GitHub account

Go to https://github.com → **Sign up** (free).

## STEP 2: Install Git (if needed)

Download from https://git-scm.com/download/win and install with defaults.

## STEP 3: Open the project in VS Code

`File → Open Folder` → select `SCAMSHIELD`.

## STEP 4: Initialize Git

In the VS Code terminal:

```
git init
git add .
git commit -m "Initial ScamShield commit"
```

> Double-check `.env` is NOT committed: `git status` should not list `.env`.
> If it does, run `git rm --cached .env` and commit again.

## STEP 5: Create a GitHub repository

1. Go to https://github.com/new
2. **Repository name**: `scamshield`
3. Keep it **Private** if you want (recommended until launch).
4. **Do NOT** check "Add a README" (we already have one).
5. Click **Create repository**.

## STEP 6: Push to GitHub

GitHub will show commands like:

```
git remote add origin https://github.com/YOUR-USERNAME/scamshield.git
git branch -M main
git push -u origin main
```

Copy and run those exact commands in your terminal (replace YOUR-USERNAME with yours).

## STEP 7: Create a Netlify account

Go to https://app.netlify.com → **Sign up** → choose **GitHub** and authorize.

## STEP 8: Connect GitHub to Netlify

During signup Netlify asks to install the **Netlify GitHub App** — click **Configure** and grant access to your `scamshield` repo.

## STEP 9: Import the repository

In Netlify dashboard: **Add new site → Import an existing project → Deploy with GitHub** → select `scamshield`.

## STEP 10: Build settings

Netlify reads `netlify.toml`, but verify:

- **Build command**: `npm run build`
- **Publish directory**: `dist`
- **Functions directory**: `netlify/functions`

Click **Deploy site**.

## STEP 11–13: Environment variables

After the first deploy: **Site configuration → Environment variables → Add variable**.
Add ALL of these (values from your `.env`):

| Key | Notes |
|---|---|
| `GEMINI_API_KEY` | From Google AI Studio |
| `GEMINI_MODEL` | e.g. `gemini-2.0-flash` |
| `SUPABASE_URL` | From Supabase API settings |
| `SUPABASE_ANON_KEY` | Publishable key |
| `SUPABASE_SERVICE_ROLE_KEY` | **Secret — backend only** |
| `ADMIN_EMAILS` | Your email, e.g. `you@gmail.com` |
| `ADMIN_PASSWORD_HASH` | scrypt hash — see ADMIN_SETUP.md |
| `ADMIN_SESSION_SECRET` | Any long random string |
| `PUBLIC_SITE_URL` | `https://your-site.netlify.app` (after first deploy) |
| `GOOGLE_SAFE_BROWSING_API_KEY` | Optional |

> **Important:** After changing env vars you MUST redeploy:
> **Deploys → Trigger deploy → Deploy site**.

## STEP 14: Deploy

Click **Deploy site**. Wait ~2–3 minutes. You'll get a URL like
`https://random-name-12345.netlify.app`.

## STEP 15: Verify

1. Open the URL — you should see the ScamShield homepage.
2. Paste a test scam message and click Analyze — result card should appear.
3. Open browser DevTools → Network → confirm the request went to `/.netlify/functions/analyze-message`.

## STEP 16: Test on mobile

Open the site on your phone (same Wi-Fi or the public URL). Test all three tabs and the language selector.

## STEP 17: Generate the QR code

The site footer automatically renders a QR code pointing at the deployed URL.
For the hackathon: set `PUBLIC_SITE_URL` env var to your final Netlify URL, redeploy, and the footer QR + share links will use it.

## STEP 18: Test backend + admin

- `https://YOUR-SITE/.netlify/functions/analyze-message` with POST should return JSON.
- Visit `/admin/login`, sign in with your owner credentials, check `/admin` dashboard.

## Custom domain (optional, later)

Netlify dashboard → **Domain management → Add a custom domain** → follow DNS instructions from your registrar. Free `.netlify.app` subdomain works fine for the hackathon.

## Troubleshooting

| Problem | Fix |
|---|---|
| Function returns 500 | Check function logs: Netlify → Functions → select function → logs |
| "AI unavailable demo mode" | `GEMINI_API_KEY` missing or rate-limited — still works via rules |
| Admin login fails | Check `ADMIN_EMAILS`, `ADMIN_PASSWORD_HASH` env vars |
| Stats not recording | Check `SUPABASE_*` env vars and that SQL files ran |
| Build fails | Run `npm run build` locally first to see the error |
