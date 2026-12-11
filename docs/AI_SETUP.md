# ScamShield — Google Gemini API Setup (FREE)

ScamShield uses the **Google Gemini API free tier** via Google AI Studio.
The API key is used ONLY by Netlify Functions (server-side) — it is never sent to the browser.

## Step 1: Open Google AI Studio

1. Go to https://aistudio.google.com
2. Sign in with your Google account (a free Gmail account works).

## Step 2: Create an API key

1. Click **Get API key** (top of the page).
2. Click **Create API key**.
3. Choose an existing Google Cloud project or let it create one — either is fine.
4. Click **Create key** and **COPY the key immediately** (it looks like `AIzaSy...`).

## Step 3: Add it to your local `.env`

Open `.env` in the project and set:

```
GEMINI_API_KEY=AIzaSy...your-real-key...
GEMINI_MODEL=gemini-3.5-flash-lite
```

> `GEMINI_MODEL` is configurable — check https://ai.google.com/gemini-api/docs/models
> for currently available free-tier models and update if needed. Never hardcode the
> model anywhere else in the code.

## Step 4: Add it to Netlify (production)

1. Netlify dashboard → your site → **Site configuration → Environment variables**.
2. Add `GEMINI_API_KEY` = your key, and `GEMINI_MODEL` = `gemini-3.5-flash-lite`.
3. **Redeploy** (Deploys → Trigger deploy → Deploy site) — env changes need a redeploy.

## Step 5: Test the connection

1. Run `netlify dev` locally (or deploy) and analyze a message.
2. In the result, `analysis_method` will show `ai + rule-based` when Gemini responds,
   or `rule-based (AI unavailable — demo mode)` when it doesn't.

## Free tier limits & safety

- Gemini free tier has rate limits (requests per minute/day). If you hit them,
  ScamShield automatically falls back to **demo mode** (rule engine only) — the site
  keeps working.
- To reduce usage: the app caps message length, uses low temperature, and only calls
  Gemini after cheap rule checks.
- **Do not** put `VITE_GEMINI_API_KEY` anywhere — anything prefixed `VITE_` is bundled
  into public JavaScript.
- Never commit `.env` to GitHub.

## If the key is unavailable / rate-limited

The app is designed to degrade gracefully:

- `analyze-message`, `analyze-url`, `analyze-screenshot` all catch Gemini failures.
- Results show `demo_mode: true` and a visible "Rule-based demo mode" badge.
- No paid subscription is ever required for the core product.
