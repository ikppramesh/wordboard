# నేటి బాల శిక్ష | Neti Bala Siksha

*Word of the Day* — the first feature of Neti Bala Siksha.

**Artificial Intelligence (AI) for Better Life**
*Smarter Solutions… A Brighter Future… · Innovate… Integrate… Thrive…*

**Author: Madhavi Varigonda**

A website that teaches students one new English word every day: pronunciation, Telugu meaning, synonyms, antonyms, example sentences and a quiz. A new word appears automatically at 12:00 AM (India time). Every past day stays in the left menu, so a student who was absent can go back to that date and learn it.

## Features

- **Daily board**: a chalkboard-style card with 🔊 audio (normal, slow, US and UK), IPA and an easy spelling with the stressed syllable highlighted, the Telugu meaning and the pronunciation in Telugu script.
- **History menu**: every day from Day 1 up to today, with ✓ learned, ✗ missed and ● today, plus search and a date picker. Future days stay locked.
- **Two modes**
  - 👩‍🏫 **Teacher-led**: the teacher reveals one section at a time (Space or →), with a full-screen smart-board view.
  - 🧑‍🎓 **Student-led**: self-study with a quiz, 🎤 "Say it" pronunciation check, streaks and a downloadable share card.
- **Catch-up**: works through missed days, oldest first.
- **Teacher dashboard** (`/teacher`): create classes, share the class code, see who learned or missed each day and their quiz scores, and send missed days to a student on WhatsApp.
- **Manage words** (`/admin`): add, edit, reorder and remove upcoming words. Published days are locked.
- **Classroom activities** (`/activities`): link cards for Instagram, YouTube or any other posted activity, with a short description and date. Manage them at `/admin/activities`.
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
| `ADMIN_PIN` | *(none)* | PIN for the teacher dashboard and Manage words. **Required:** until it is set, teacher pages refuse every PIN. Keep it secret. |
| `ANALYTICS_PIN` | *(none)* | PIN for the analytics dashboard. **Required:** until it is set, the dashboard refuses every PIN. Keep it secret. |
| `DATABASE_URL` | (none) | Neon Postgres connection. When set, words, classes and progress are stored in the database. Tables are created and the 366 words are loaded automatically on first visit. Without it, local files in `data/` are used. |

## Content

All 366 words (with Telugu meanings) are in `data/words.json`, one per day in order. The source lists are in `data/more/*.txt`; `python3 data/more/build.py --write` rebuilds the JSON.

Classes, students and progress are saved in `data/db.json`, which is created automatically.

## Daily refresh

Each page works out "today" in India time, so the new word appears at midnight by itself, and open pages move to the new day automatically. `GET /api/cron/daily` records the day's word as published. In production, call it from a scheduler at 00:00 IST.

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
