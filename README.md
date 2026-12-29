# Sambat

A free Nepali calendar. Seasonal colours and 24 panoramic illustrations of Nepal. No ads, no news, no account.

- **Two calendars.** Switch between Bikram Sambat and the English calendar. The day you are on stays the same.
- **Two languages.** Everything is in English and Nepali, the festival stories included.
- **Month, week and year.** The year view opens a month picker.
- **Festivals.** Click a day to read what a festival is, why it is kept, what people do, who celebrates it, where (on a map), and how its date is set.
- **Tithi and Moon.** Every day shows its lunar day and the Moon of that night.
- **Your own events.** Plan several events per day, with optional times, categories and notes. Open All events to search past and upcoming plans. Events and preferences stay in localStorage on this browser and site. Clearing site data removes them. Existing single-day notes from the same origin are imported on first save.
- **How it works.** Compare dates, learn about solar months and lunar festivals, and look up a Gregorian date.

The calendar covers 1 January 2026 to 13 April 2034, which is all of 2026 through 2083 BS and on to the end of 2090 BS.

## How the dates work — all local, no API

The calendar runs entirely in the browser. There is no server, no API call and no external source: the page works fully offline once loaded.

- **BS dates** come from a table of month lengths for BS 2000–2090 (`js/bs-months.js`). Bikram Sambat months are 29 to 32 days and change length year to year, because each month begins when the Sun enters the next sidereal sign. No formula gives those lengths, so every Nepali calendar embeds the official published table — this one is vendored from [nepali-date-converter](https://github.com/subeshb1/Nepali-Date) (MIT).
- **Tithis** are computed, not looked up (`js/tithi.js`). A tithi is a lunar day: a new one begins each time the Moon gains another 12° on the Sun, and Sambat shows the tithi at sunrise in Kathmandu. The Sun and Moon use the Surya Siddhanta method Nepal's panchang committee uses, with the committee's bija for the Moon's apogee. Repeated and skipped tithis fall out of the calculation.
- **Checked, not trusted.** `tests/known-tithis.mjs` keeps the hand-typed table the site used to carry, and `tests/verify-dates.mjs` diffs the engine against it day by day — all 484 days must match exactly. Run it with `node tests/verify-dates.mjs`.

Years after 2083 are projections from the published tables: the committee publishes each year officially a year at a time, so 2084 and later should be checked against the official patro when it comes out.

## Run it

Plain HTML, CSS and JavaScript. There is nothing to install or build, but it needs a web server:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000. Any static host can serve the folder as it is.

Open /festivals.html for the searchable 2083 directory or /how-it-works.html for the bilingual calendar guide. Dates can be linked directly, for example /#date-2026-04-14.

## Credits

The photographs and their licenses are listed in [Art credits](credits.html).
The district map is adapted from [nepal-geojson](https://github.com/Acesmndr/nepal-geojson) by Aashish Manandhar (MIT).
