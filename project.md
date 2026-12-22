# Project: Patro

## The idea in one line

An immersive, free website that explains how the Nepali (Bikram Sambat) calendar works, explains every festival in it, and gives you a clean personal Nepali calendar — with none of the ads and bloat of existing patro apps.

## Why this exists

Nepal's official calendar is genuinely different from the Gregorian calendar:

- The year number is about **56 years and 8 months ahead** (roughly +57). When the world was in 2026, Nepal was in 2083.
- The new year starts in **mid-April (1 Baisakh)**, not January.
- Months do not have fixed lengths. A month can have **29, 30, 31, or 32 days**, and the same month has a different length in different years.
- The biggest festivals (Dashain, Tihar, Teej, Chhath) are **not fixed to calendar dates at all** — they follow the Moon, so they move every year.

Almost every Nepali uses this system daily — citizenship, school, government, festivals — but very few could explain why it works this way. And for Nepalis living abroad, the patro is one of the strongest threads back home, yet it is usually reduced to checking "what date is Dashain this year?"

### What already exists (checked December 2026)

- **Hamro Patro** (free, ads + subscription): BS calendar, tithi/panchanga, festival and holiday lists, BS↔AD converter, reminders/notes, widgets. But it has grown into an all-in-one super-app — news, radio, podcasts, horoscope, forex, payments, chat, e-cards. A festival there is a name on a date, not an explanation. The calendar is buried under everything else.
- **Explanation articles**: good text explainers exist (how Bikram Sambat works, why months change length, why festivals move), but they are plain articles — not immersive, not visual, and disconnected from any usable calendar.
- **Personal calendar**: Hamro Patro has generic notes/reminders. Nothing is designed around BS-first personal life: BS birthdays that land on a different AD date every year, family tithi events, festival reminders in your own timezone.

**The gap:** one free, beautiful place that (1) teaches the calendar visually, (2) explains every festival properly, and (3) works as your personal patro. That combination does not exist.

## Part 1 — How the Nepali calendar works (immersive explanation)

A scroll-driven visual story, not an article. The reader should *see* the Sun and Moon move and understand the calendar from that.

Chapters:

1. **Two calendars, one country** — Nepal runs on Bikram Sambat (BS) for official life and Gregorian (AD) for the outside world. Every Nepali lives in both.
2. **Why the year is 2083** — BS counts from a starting point roughly 57 years before the Common Era. Because the BS year starts in mid-April and the AD year in January, the gap is 56 years 8 months, not a clean 57. Before Baisakh 1 the BS year is AD + 56; on/after it, AD + 57.
3. **The Sun decides the months** — BS months are solar: each month begins when the Sun enters a new sidereal zodiac sign (a *sankranti*). Earth's orbit is elliptical, so the Sun spends different amounts of time in each sign — that is why months run 29–32 days and change length year to year. Spring/monsoon months (Baisakh–Shrawan) are longest (30–32 days); winter months are shortest (29–30). The civil year totals 365 or 366 days.
4. **Why you can't just calculate it** — there is no simple leap-year rule. Official month lengths are published in tables by the Nepal Calendar Determination Committee, so accurate converters work from those tables. Show this honestly: a live BS↔AD converter next to the explanation.
5. **The Moon decides the festivals** — most major festivals follow *tithi*, the lunar day: the time for the Moon to move 12° ahead of the Sun. 30 tithis make a lunar month — 15 waxing (shukla paksha, ending at Purnima/full moon) and 15 waning (krishna paksha, ending at Aunsi/new moon). Dashain, Tihar, Teej and Chhath are set by tithi, which is why they move within both BS and AD calendars.
6. **Reading a patro** — the panchanga, the "five limbs" printed under each date: tithi (lunar day), vara (weekday), nakshatra (lunar mansion, 27 divisions), yoga, and karana. What each one means in plain language, and what people actually use them for (festivals, auspicious dates/sait).
7. **Where it bites in real life** — citizenship dates in BS, BS birthdays falling on a different AD date each year, Nepal's fiscal year starting Shrawan 1 (mid-July), school/government deadlines in BS vs international deadlines in AD.
8. **Nepal time** — UTC+05:45, one of the world's rare quarter-hour time zones, set to the meridian near Gaurishankar (86°15′E). Small chapter, fun fact, explains why festival days can differ for Nepalis abroad.

Visual approach: animated Sun/Earth/Moon diagrams tied to scroll, a year wheel showing the 12 months with real lengths for the current year, a Moon-phase strip showing tithi, and side-by-side BS/AD month comparison. Dark, polished, full-bleed — in line with the author's other visual projects (Streetahari, AERIS).

## Part 2 — Every festival, explained

A festival guide where each entry answers, briefly and clearly:

- **What** it is (one-line summary)
- **Why** it is celebrated (story/meaning, in plain words)
- **When** it falls — BS date or tithi rule, and this year's date in BS and AD
- **How the date is decided** (fixed BS date vs lunar tithi)
- **What people do** (the actual practices, food, rituals — briefly)
- **Where / who** celebrates it (region, community) where relevant

Coverage: the full year, not only the famous ones. Indicative list to complete during content work:

- Baisakh: Nepali New Year, Bisket Jatra
- Jestha: Buddha Jayanti
- Asar: Asar 15 (Dhan Diwas / rice planting, dahi chiura)
- Shrawan: Shrawan Mondays, Nag Panchami, Janai Purnima / Raksha Bandhan, Gai Jatra
- Bhadra: Krishna Janmashtami, Teej, Indra Jatra
- Ashoj: Dashain (Ghatasthapana → Vijaya Dashami → Kojagrat Purnima), with each day explained
- Kartik: Tihar (Kag, Kukur, Gai/Laxmi Puja, Govardhan, Bhai Tika), Chhath
- Mangsir: Vivah Panchami, Yomari Punhi
- Poush: Tamu Lhosar, Christmas (public holiday context), Poush 15
- Magh: Maghe Sankranti (Magh 1), Sonam Lhosar, Saraswati Puja / Shree Panchami
- Falgun: Maha Shivaratri, Gyalpo Lhosar, Holi (Fagu Purnima)
- Chaitra: Ghode Jatra, Ram Navami, Chaite Dashain
- Plus: Constitution Day and other fixed-date national days, and regional/community festivals (e.g. Udhauli/Ubhauli, Ropain, local jatras) as coverage grows.

Each festival page should be shareable on its own (a link you can send family abroad: "this is what Teej is and when it is this year").

## Part 3 — Your personal patro

A clean personal calendar built BS-first:

- Month view showing BS date large, AD date small, tithi and festivals marked.
- **BS birthdays and anniversaries**: save once in BS; see the correct AD date every year automatically. (This is the feature generic calendars get wrong — a BS birthday is not the same AD date each year.)
- Family events and personal notes on BS dates.
- Festival reminders: "Dashain starts in 7 days" — in the user's own timezone, which matters abroad.
- BS↔AD converter, fast and accurate.
- Optional later: subscribe/export (iCal) so BS events appear in Google/Apple Calendar; home-screen widget; shareable family calendar.

Privacy: personal data stays on-device / in the user's own account; no ads, no selling data, no account needed for Parts 1 and 2.

## Who it is for

1. **Nepalis abroad** — staying connected to home dates, knowing when festivals fall where they live, explaining them to friends/partners/kids.
2. **Younger Nepalis at home** — who use the patro daily but were never taught how it works.
3. **Curious outsiders** — tourists, partners, researchers who notice Nepal is "in 2083" and want the real explanation.

## Principles

- **Free.** No paywall on the explanation, festival guide, or basic personal calendar.
- **No bloat.** No news, radio, horoscope, forex, payments, or chat. One job, done beautifully. This is the direct contrast with Hamro Patro.
- **No ads.** Ever.
- **Accurate, with sources.** Official month-length tables and festival dates; cite the Nepal Calendar Determination Committee / published patro where dates come from. Where a computed date and the official patro differ, the official patro wins — say so.
- **Nepali + English** from the start.
- **Fast and light**, works on a cheap phone and bad connection; offline-friendly for the calendar core.
- **Shareable.** Every festival and chapter has its own link with a good preview card.

## Roadmap

### V1 — Explain + guide (the story)

- [ ] Immersive "how the calendar works" scroll story (Part 1 chapters)
- [ ] Live BS↔AD converter embedded in the story
- [ ] Festival guide: full-year list, one page per festival, this year's BS + AD dates
- [ ] Clean BS month view (read-only) with tithi and festivals
- [ ] Nepali + English
- [ ] Share cards per festival/chapter
- [ ] Deploy on a custom domain, free static hosting

### V2 — Personal patro

- [ ] BS birthdays/anniversaries with yearly AD date computed
- [ ] Personal events/notes on BS dates
- [ ] Festival and event reminders (timezone-aware)
- [ ] iCal export/subscription for Google/Apple Calendar
- [ ] Optional account + sync across devices (only if people ask)

### Later / maybe

- [ ] Home-screen widget (today's BS date + next festival)
- [ ] Regional festival coverage deepened (community-contributed entries)
- [ ] Printable wall patro (PDF) for the year
- [ ] API for BS dates/festivals for other developers

Explicitly **not** planned: news, radio, horoscope/rashifal, kundali, forex/gold prices, payments, chat, e-cards. Those are Hamro Patro's job.

## Tech plan (initial)

- Static-first website (fast, free to host, easy to share): e.g. Astro or plain HTML/CSS/JS with scroll-driven animation; final choice at build time.
- Calendar data as versioned JSON in this repo: BS month lengths by year (official tables), festival definitions (fixed BS date or tithi rule) with per-year resolved dates.
- Converter logic client-side from the month-length tables — no server needed for V1.
- Personal data (V2) local-first (localStorage/IndexedDB); accounts only if sync is demanded.
- Hosting: free static hosting (Vercel/Cloudflare Pages/GitHub Pages) on a `*.lowkeybuilds.dev` subdomain first, custom domain later if it takes off. Zero-maintenance requirement: no periodic logins, renewals, or manual steps to keep it alive.

## Data sources to use

- Nepal Calendar Determination Committee published patro / official month lengths and festival dates.
- Established BS month-length tables (BS 2000–2090 range used by existing converters) — verify against official publications before shipping.
- Festival dates cross-checked against the published patro for each year; tithi-based festivals resolved per year, not hard-coded as fixed dates.
- Explanations written in original words; astronomical background (sankranti, tithi definition, panchanga) from standard references, cited on the site.

## Open questions

- Name/domain: project name is Patro (repo: Aayush0966/patro); custom domain still to decide before launch.
- How far back/forward to support conversion (e.g. BS 1970–2100) based on reliable tables.
- Festival list completeness vs launch speed: ship the major year first, deepen regional coverage after.
- Whether V2 reminders need push notifications (app/PWA) or email/iCal is enough.

## Author

Aayush Budhathoki — [aayushbudhathoki.com.np](https://aayushbudhathoki.com.np)
