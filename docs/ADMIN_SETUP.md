# ScamShield — Admin Setup Guide

Owner-only admin panel. **No public registration, no default password.**

## How admin auth works (simple version)

1. You set `ADMIN_EMAILS` (your email) and `ADMIN_PASSWORD_HASH` (a hashed password)
   as Netlify environment variables.
2. `/admin/login` asks for email + password.
3. The backend verifies them server-side and sets an **HttpOnly, Secure,
   SameSite=Strict** session cookie (8-hour expiry).
4. Every admin API call independently checks that cookie — hiding the page is
   NOT the security; the server enforces it.
5. Login is rate-limited (5 attempts / 5 min per IP) and failures are logged.

## Step 1: Generate a password hash

You need to turn your chosen password into a scrypt hash. Easiest way — run this
in the project folder:

```
node -e "const c=require('crypto');const s=c.randomBytes(16).toString('hex');console.log(s+':'+c.scryptSync(process.argv[1],s,64).toString('hex'))" "YOUR_PASSWORD_HERE"
```

Copy the output (format: `salt:hash`) — that is your `ADMIN_PASSWORD_HASH`.

> Alternatively use any online scrypt hash generator, but the command above is safest.

## Step 2: Set environment variables

In `.env` (local) and Netlify (production):

```
ADMIN_EMAILS=youremail@gmail.com
ADMIN_PASSWORD_HASH=salt:hash-from-step-1
ADMIN_SESSION_SECRET=a-long-random-string-here
```

Generate a random session secret:

```
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

## Step 3: Access the dashboard

- Local: `http://localhost:5173/admin/login` (needs `netlify dev` for functions)
- Production: `https://your-site.netlify.app/admin/login`

Sign in → redirected to `/admin` (Overview).

## What each page shows

| Page | Contents |
|---|---|
| `/admin` | Total analyses, SAFE/SUSPICIOUS/SCAM counts, last 24h & 7d usage |
| `/admin/analytics` | Category breakdown, language distribution, security events (failed logins, rate limits) |
| `/admin/settings` | Edit demo samples, application settings, system status |

## Security notes

- Admin pages render only after the session cookie verifies; API endpoints
  re-verify independently (check `netlify/functions/_lib/admin-auth.js`).
- Passwords are never stored in plain text — only the scrypt hash.
- Sessions expire after 8 hours; logout clears the cookie.
- To rotate credentials: change `ADMIN_PASSWORD_HASH` and `ADMIN_SESSION_SECRET`
  env vars and redeploy — all existing sessions are invalidated.
- **Never** show submitted messages to admins — the schema doesn't store them.
