# WordBoard — Word of the Day

**Room 6 · Artificial Intelligence (AI) for Better Life**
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
| `START_DATE` | `2026-10-31` | Day 1 of the course. The first word in `data/words.json` belongs to this date. |
| `ADMIN_PIN` | `1234` | PIN for the teacher dashboard and Manage words. **Change it before sharing the site.** |

## Content

Words live in `data/words.json` (one entry per day, in order). There are 40 words now; add the rest from `/admin` or by editing the file (366 in total).

Classes, students and progress are saved in `data/db.json`, which is created automatically.

## Daily refresh

Each page works out "today" in India time, so the new word appears at midnight by itself, and open pages move to the new day automatically. `GET /api/cron/daily` records the day's word as published. In production, call it from a scheduler at 00:00 IST.

## Going online (later)

`data/db.json` is a local file, so hosting needs a real database (for example Postgres) for classes and progress. Words can stay in JSON or move to the same database.
