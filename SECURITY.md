# ScamShield — Security Notes

This document summarizes the security model, what is protected, and known limitations.
ScamShield is a hackathon project — it reduces risk but is **not unhackable**.

## Secrets management

- All secrets (`GEMINI_API_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `ADMIN_PASSWORD_HASH`,
  `ADMIN_SESSION_SECRET`, `GOOGLE_SAFE_BROWSING_API_KEY`) live only in `.env`
  (gitignored) and Netlify environment variables.
- `.env` is in `.gitignore`. `.env.example` contains placeholders only.
- The service-role key is used ONLY inside Netlify Functions (`netlify/functions/`).
- No `VITE_`-prefixed secret variables exist.

## Frontend ↔ backend boundary

- The React app calls `/.netlify/functions/*` — never Gemini or Supabase directly.
- React escapes all rendered text by default (JSX), preventing XSS.
- User input is validated and length-capped server-side (`cleanText`).

## Backend protections

- **Rate limiting**: per-IP in-memory limits on all public endpoints
  (message: 12/min, URL: 15/min, screenshot: 8/min, admin login: 5/5min).
- **Input validation**: JSON body parsing, URL scheme whitelist (http/https only),
  image MIME + magic-byte verification, 5 MB image cap.
- **SSRF protection**: the server NEVER fetches user-supplied URLs. It only parses
  them and queries reputation APIs (RDAP, Safe Browsing) about the domain.
- **SQL injection**: all DB access uses the Supabase client with parameterized
  inserts; no string-concatenated SQL exists.
- **Safe errors**: functions return generic error messages; stack traces are not
  exposed to clients.
- **Security headers**: CSP, HSTS, X-Content-Type-Options, X-Frame-Options,
  Referrer-Policy, Permissions-Policy set in `netlify.toml` and function responses.

## Admin security

- No public registration. Single owner defined by `ADMIN_EMAILS` env var.
- Password stored as scrypt hash (`salt:hash`), verified with `timingSafeEqual`.
- Session = HMAC-SHA256 signed token in HttpOnly + Secure + SameSite=Strict cookie,
  8-hour expiry.
- Every admin endpoint calls `requireAdmin(event)` independently.
- Login rate-limited; failures logged to `security_events` with hashed IPs.

## Database (RLS)

- Row Level Security enabled on ALL tables.
- Public/anon roles have ZERO direct table access (explicit deny policies).
- Only enabled demo samples are publicly readable.
- All reads/writes go through the service-role key inside trusted functions.
- Only anonymized aggregates are stored — never message content, URLs, or images.

## Known limitations / unresolved risks

- **In-memory rate limiting** resets on cold starts and doesn't share state across
  function instances — sufficient for a hackathon, not for high-traffic production.
  For production, move to Redis/Upstash or Netlify's edge rate limiting.
- **OCR runs client-side** (Tesseract.js) — heavy images may be slow on old phones.
- **Gemini free tier** has quota limits; app degrades to rule-based demo mode.
- **Admin session secret** falls back to service-role key if unset — always set
  `ADMIN_SESSION_SECRET` explicitly.
- Dependency vulnerabilities: run `npm audit` regularly and update dependencies.
- No WAF, DDoS protection beyond Netlify platform defaults.

## Responsible disclosure

If you find a vulnerability, please report it privately to the project owner
rather than opening a public issue.
