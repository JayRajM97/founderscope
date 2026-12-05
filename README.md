# Founderscope

**Your daily horoscope, read by the people who built Silicon Valley.**

Pick your sign. Real planet positions decide today's forecast ("Play it safe", "Green light", "A door is opening"...). Then a council of three tech figures answers it with a **real, verbatim quote**, linked to its source, plus one line on how to use it today.

- **Patron**: someone actually born under your sign (Scorpio → Paul Graham / Naval, Pisces → Steve Jobs, Aquarius → Jensen Huang...). Signs with two patrons alternate daily.
- **Two guests**: picked each day by element harmony with your sign and today's Moon, from advisors who have a quote that fits today's mood.
- Same sign + same day = same reading, so everyone sharing a Leo reading on Dec 5 sees the same council.

## How the "real horoscope" part works

Everything is computed with [astronomy-engine](https://github.com/cosinekitty/astronomy), no API calls:

| Input | Used for |
| --- | --- |
| Moon's sign today (tropical, at 12:00 UTC) | Its aspect to your sun sign sets the mood: conjunction → *Go deep*, sextile → *A door is opening*, square → *Play it safe*, trine → *Green light*, opposition → *It's about people*, semi-sextile/quincunx → *Recalibrate* |
| Mercury retrograde | Adds a warning and pulls in a "careful" guest |
| Moon phase | Second guest's mood (waxing → go/opportunity, waning → focus/reset) and a line of text |
| Advisors' birthdays | Their sun sign comes from the Sun's real position on that day, not a lookup table |

## Content rules

- Horoscope text and the "Today:" lines are ours, never presented as anyone's words.
- Quotes live in [`data/advisors.json`](data/advisors.json). Every one was checked word-for-word against its source. Run `npm run verify-quotes` to re-check (a few sites block scripts and show `BLOCKED`).
- To add someone: add an entry with their birthday and 3+ quotes tagged with moods (`caution`, `opportunity`, `go`, `focus`, `people`, `reset`).

## Develop

```bash
npm install
npm run dev
```

Open http://localhost:3000. Routes: `/` (sign picker), `/<sign>` (today's reading; `?d=YYYY-MM-DD` for a shared day), `/api/og?sign=<sign>&d=...` (share image).

## Deploy (Vercel)

Import the GitHub repo at https://vercel.com/new. It's a stock Next.js app, so there's nothing to configure. Optionally set `NEXT_PUBLIC_SITE_URL` to your custom domain so share cards use it.

---

For fun. Fan-made and not affiliated with or endorsed by anyone named.
