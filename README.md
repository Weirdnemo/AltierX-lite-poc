# AltierX-lite (POC)

Next.js 14 + TypeScript. Three modules (Generate paper, Draft outline, Literature review) backed by one server route that calls the Gemini API. The key never reaches the browser.

## Deploy on Vercel
1. Push this folder to GitHub (or run `npx vercel` in it).
2. Import the repo in Vercel. No build settings to change.
3. Add the environment variable `GEMINI_API_KEY` (free key from https://aistudio.google.com/apikey; optional: `GEMINI_MODEL`, default `gemini-2.5-flash`).
4. Deploy. The dashboard Overview shows "operational" when the key is set.

## Run locally
    npm install
    cp .env.example .env.local   # add your key
    npm run dev

## Where things are
- `lib/modules.ts` fields and copy for each module (forms are generated from this)
- `lib/prompts.ts` system prompt and per-module templates (no invented citations)
- `app/api/[module]/route.ts` validation, rate limit, model call
- `lib/ratelimit.ts` in-memory limiter (12 requests / 10 min / IP); swap for Upstash if you need it durable
