# AltierX-lite (POC)

Next.js 14 + TypeScript. Three modules (Generate paper, Draft outline, Literature review) backed by one server route that calls the Gemini API (tries current flash models in order, since Google retires old ones; set `GEMINI_MODEL` to force one).

**Bring your own key.** The server holds no API key. Each visitor pastes a free Gemini key on the "API key" page. It is saved in their browser (localStorage) and sent in a request header for each call; the server forwards it to Google and does not store or log it.

## Deploy on Vercel
1. Push this folder to GitHub (or run `npx vercel` in it).
2. Import the repo in Vercel. No build settings to change, and no environment variables are required.
3. If you added `GEMINI_API_KEY` earlier, delete it in Project Settings -> Environment Variables. The app no longer reads it.

## Run locally
    npm install
    npm run dev

Then open http://localhost:3000/dashboard/settings and paste your key (free at https://aistudio.google.com/apikey).

## Features
- Three generators, each with a fixed prompt template (formal tone, no invented citations)
- Edit the draft in place, copy it, or save it as a PDF
- Inputs and the last draft per module are autosaved in the browser

## Where things are
- `lib/modules.ts` fields and copy for each module (forms are generated from this)
- `lib/prompts.ts` system prompt and per-module templates
- `app/api/[module]/route.ts` validation, rate limit, model call; `app/api/check/route.ts` key test
- `lib/pdf.ts` client-side PDF builder (jsPDF; Latin-1 text, common symbols are mapped)
- `lib/ratelimit.ts` in-memory limiter (30 requests / 10 min / IP)
