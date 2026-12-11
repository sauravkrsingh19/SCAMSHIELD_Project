# ScamShield — Installation Guide

A complete beginner-friendly guide to get ScamShield running on your computer.

## A. Required software (all FREE)

| Software | What it does | Download |
|---|---|---|
| **VS Code** | Code editor | https://code.visualstudio.com |
| **Node.js LTS** | Runs the build tools | https://nodejs.org (choose the **LTS** version) |
| **Git** | Version control (needed for GitHub/Netlify) | https://git-scm.com |
| **A browser** | Chrome, Edge or Firefox | you already have one |

After installing Node.js, **restart your computer** (or at least close and reopen VS Code's terminal).

## B. Open the project

1. Extract the `SCAMSHIELD` folder somewhere easy, e.g. `Desktop\SCAMSHIELD`.
2. Open VS Code.
3. Menu: **File → Open Folder…** → select the `SCAMSHIELD` folder → **Select Folder**.

## C. Install dependencies

1. In VS Code press `` Ctrl + ` `` (backtick) to open the **Terminal** at the bottom.
2. Make sure the terminal prompt shows you are inside the SCAMSHIELD folder.
3. Type exactly:

   ```
   npm install
   ```

   Press Enter. Wait 1–3 minutes. This downloads all required packages into `node_modules/`.

## D. Configure environment variables

1. In the project folder, find `.env.example`.
2. **Right-click → Copy**, then paste in the same folder and rename the copy to `.env`
   (in VS Code: right-click `.env.example` → Copy, then right-click empty space → New File → name it `.env`).
3. Open `.env` and fill in the values — see the guides below:
   - `docs/AI_SETUP.md` for `GEMINI_API_KEY` and `GEMINI_MODEL`
   - `docs/DATABASE_SETUP.md` for `SUPABASE_*` keys
   - `docs/ADMIN_SETUP.md` for `ADMIN_EMAILS`, `ADMIN_PASSWORD_HASH`, `ADMIN_SESSION_SECRET`
4. **Never** commit `.env` to Git — it is already in `.gitignore`.

## E. Connect Supabase

Follow `docs/DATABASE_SETUP.md` step by step (about 15 minutes, all free).

## F. Connect Gemini API

Follow `docs/AI_SETUP.md` step by step (about 5 minutes, free key from Google AI Studio).

## G. Run locally

In the VS Code terminal:

```
npm run dev
```

Open the URL it prints — usually **http://localhost:5173** — in your browser.

> Note: Netlify Functions (`/.netlify/functions/...`) only run on Netlify or with
> `netlify dev`. For local frontend development you can still use `npm run dev`;
> for full local backend testing install Netlify CLI (`npm i -g netlify-cli`) and
> run `netlify dev` instead (it serves both frontend and functions).

## H. Test the application

- Paste a scammy SMS into **Message Checker** → click **Analyze Message**.
- Enter `https://bit.ly/test123` into **URL Checker**.
- Upload any PNG/JPG screenshot into **Screenshot Checker**.
- Try the **demo samples** — they should mostly return SCAM/SUSPICIOUS.
- Try a normal message like "Your package arrives tomorrow" → should return SAFE.
- Switch language with the selector (English / हिन्दी / ଓଡ଼ିଆ).

## I. Build for production

```
npm run build
```

This creates a `dist/` folder — the optimized static site Netlify will host.

## J. Deploy to Netlify

Follow `docs/NETLIFY_DEPLOYMENT.md` — it walks through GitHub + Netlify in 18 steps.

## Useful commands cheat-sheet

| Command | What it does |
|---|---|
| `npm install` | Download dependencies (run once, and after package.json changes) |
| `npm run dev` | Start local development server |
| `npm run build` | Create production build in `dist/` |
| `npm test` | Run automated tests |
| `npm audit` | Check for known security issues in dependencies |
