# ScamShield

**Don't Trust. Verify. Stay Protected.**

An AI-powered scam detection platform that analyzes suspicious messages, URLs and payment screenshots — free, multilingual (English, हिन्दी, ଓଡ଼ିଆ), no sign-up required.

## Quick start

```bash
npm install
npm run dev        # http://localhost:5173
```

See **[docs/INSTALLATION.md](docs/INSTALLATION.md)** for the complete beginner guide,
**[docs/AI_SETUP.md](docs/AI_SETUP.md)** for the free Gemini key,
**[docs/DATABASE_SETUP.md](docs/DATABASE_SETUP.md)** for Supabase,
**[docs/NETLIFY_DEPLOYMENT.md](docs/NETLIFY_DEPLOYMENT.md)** for deployment, and
**[docs/ADMIN_SETUP.md](docs/ADMIN_SETUP.md)** for the owner admin panel.

## Stack

- **Frontend**: React 18 + Vite + Tailwind CSS + Lucide icons
- **Backend**: Netlify Functions (Node.js)
- **AI**: Google Gemini API (free tier, server-side only) + deterministic rule engine
- **Database**: Supabase PostgreSQL with Row Level Security
- **OCR**: Tesseract.js (client-side)
- **Deploy**: Netlify

## Project structure

```
SCAMSHIELD/
├── public/               # favicon, logo
├── src/
│   ├── components/       # Navbar, checkers, ResultCard, etc.
│   ├── pages/            # Home, About, HowItWorks, Privacy, Terms, 404
│   ├── admin/            # Owner-only admin panel
│   ├── languages/        # en.js, hi.js, or.js
│   ├── services/         # API client, OCR, demo samples
│   ├── context/          # LanguageContext (i18n)
│   └── styles/           # global.css, components.css, responsive.css
├── netlify/functions/    # analyze-message, analyze-url, analyze-screenshot, admin-*
├── database/             # schema.sql, policies.sql, indexes.sql, seed
├── ai/                   # detection-rules.js, gemini.js, prompts.js
├── tests/                # vitest unit tests
└── docs/                 # all setup guides
```

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Local dev server |
| `npm run build` | Production build → `dist/` |
| `npm test` | Run tests |
| `npm audit` | Security audit |

## Safety note

Verdicts are **estimates, not guarantees**. ScamShield reduces risk but cannot prove content is safe. Never share OTPs, UPI PINs or passwords — with anyone, including tools like this.
