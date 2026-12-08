# నేటి బాల శిక్ష | Neti Bala Siksha

*Word of the Day* — the first feature of Neti Bala Siksha.

**Artificial Intelligence (AI) for Better Life**
*Smarter Solutions… A Brighter Future… · Innovate… Integrate… Thrive…*

**Author: Madhavi Varigonda**

A website that teaches students one new English word every day: pronunciation, Telugu meaning, synonyms, antonyms, example sentences and a quiz. A new word appears automatically at 6:00 AM (India time), every day. Every past day stays in the left menu, so a student who was absent can go back to that date and learn it.

## Features

- **Daily board**: a chalkboard-style card with 🔊 audio (normal, slow, US and UK), IPA and an easy spelling with the stressed syllable highlighted, the Telugu meaning and the pronunciation in Telugu script.
- **History menu**: every day from Day 1 up to today, with ✓ learned, ✗ missed and ● today, plus search and a date picker. Future days stay locked.
- **Two modes**
  - 👩‍🏫 **Teacher-led**: the teacher reveals one section at a time (Space or →), with a full-screen smart-board view.
  - 🧑‍🎓 **Student-led**: self-study with a quiz, 🎤 "Say it" pronunciation check, streaks and a downloadable share card.
- **Catch-up**: works through missed days, oldest first.
- **Teacher dashboard** (`/teacher`): create classes, share the class code, see who learned or missed each day and their quiz scores, and send missed days to a student on WhatsApp.
- **Manage words** (`/admin`): add, edit, reorder and remove upcoming words. Published days are locked.
- **Children activities** (`/activities`): link cards for Instagram, YouTube or any other posted activity, with a short description and date. Manage them at `/admin/activities`.
- **Weekly worksheet** (`/worksheet`): a printable page, or save it as PDF.
- **Installable**: phones and tablets can add it to the home screen ("Add to Home screen" / "Install app").
- Works on phones, tablets and desktops.

## Run locally

```bash
npm install
npm run dev      # http://localhost:3000
```

Settings (environment variables, optional):

| Variable | Default | Meaning |
|---|---|---|
| `START_DATE` | `2026-12-05` | Day 1 of the course (today, 5 Dec 2026, IST). The first word in `data/words.json` (benevolent) belongs to this date. Set this on Vercel too, if it is already set there to the old date. |
| `ADMIN_PIN` | *(set your own)* | The teacher PIN for the Control Center and every admin tool. Set it on Vercel and keep it secret. |
| `ANALYTICS_PIN` | *(optional)* | PIN for the analytics dashboard. If not set, the teacher PIN (`ADMIN_PIN`) is used. |
| `SESSION_SECRET` | *(set your own, long and random)* | Signs the teacher login cookie (valid 12 hours, HttpOnly, Secure). The PIN is asked once per browser. If not set, the signing key is derived from the PIN. |
| `DATABASE_URL` | (none) | Neon Postgres connection. When set, words, classes and progress are stored in the database. Tables are created and the 366 words are loaded automatically on first visit. Without it, local files in `data/` are used. |

## Content

All 366 words (with Telugu meanings) are in `data/words.json`, one per day in order. The source lists are in `data/more/*.txt`; `python3 data/more/build.py --write` rebuilds the JSON.

Classes, students and progress are saved in `data/db.json`, which is created automatically.

## Daily refresh

A course day runs from 6:00 AM IST to 6:00 AM IST the next day. Day 1 (5 December 2026) starts at 6:00 AM IST on 5 December; Day 2 starts at 6:00 AM IST on 6 December, and so on. Before 6 AM the site shows the previous day's word (for example, at 5:59 AM on 7 December it still shows the 6 December word); from 6 AM it shows the new day's word. The day number only moves forward, once every 24 hours. Pages are rendered per request, so they always show the live word, and open pages move to the new day at 6 AM by themselves. `GET /api/cron/daily` records the day's word as published; `vercel.json` schedules it at 00:30 UTC (6:00 AM IST). The start date is set by `START_DATE` (default `2026-12-05`); if a `START_DATE` variable is set on Vercel, it overrides the default, so set it to `2026-12-05` there too.

To check the boundary logic: `node --test scripts/course.test.ts`.

## Deploy on Vercel (free)

1. Import the GitHub repo on vercel.com → **Add New → Project** → pick `wordboard` → Deploy.
2. In the project: **Storage → Create Database → Neon (Postgres) → Free plan → Connect**. This adds `DATABASE_URL` automatically.
3. **Settings → Environment Variables**: add `ADMIN_PIN` (your own secret PIN) and, if needed, `START_DATE`.
4. **Deployments → Redeploy**. Open the site once; the database tables and 366 words are created automatically.

## Website helper (chat on the home page)

A small chat button on the home page answers questions about this website only: words, activities, the newsletter, the AI Knowledge Center and how to use the site. Everything else gets a polite refusal.

- Works without any key, from the site's own data.
- To let an AI model phrase the answers (it still only uses the site's data), set one of these on Vercel:
  - `ANTHROPIC_API_KEY` (preferred, uses `claude-haiku-5-5`)
  - or `OPENAI_API_KEY` (uses `gpt-4o-mini`)
  - or `GEMINI_API_KEY` (uses `gemini-2.0-flash`)
- Optional: `CHAT_MODEL` to choose another model for the chosen provider.
- Questions and answers are not stored. Only daily counts (answered / refused) appear on the analytics dashboard.

## Word Buddy (no AI key needed)

The talking helper on the Word of the Day page answers only from the word lists. Its prepared facts for every word (all 3 levels × 366 days: word forms, syllables, vowels, rhyming course words, extra course sentences) are stored in `data/word-buddy.json`. After changing any word list, run `node scripts/buddy-facts.ts` to refresh and check it. Words added later in Manage words are worked out on the spot.
