# Sambat

A free Nepali calendar. Seasonal colours and 24 panoramic illustrations of Nepal. No ads, no news, no account.

- **Two calendars.** Switch between Bikram Sambat and the English calendar. The day you are on stays the same.
- **Two languages.** Everything is in English and Nepali, the festival stories included.
- **Month, week and year.** The year view opens a month picker.
- **Festivals.** Click a day to read what a festival is, why it is kept, what people do, who celebrates it, where (on a map), and how its date is set.
- **Tithi and Moon.** Every day shows its lunar day and the Moon of that night.
- **Your own events.** Plan several events per day, with optional times, categories and notes. Open All events to search past and upcoming plans. Events and preferences stay in localStorage on this browser and site. Clearing site data removes them. Existing single-day notes from the same origin are imported on first save.
- **How it works.** Compare dates, learn about solar months and lunar festivals, and look up a Gregorian date.

The calendar covers 1 January 2026 to 13 April 2027, which is all of 2026 and all of 2083 BS.

The full plan is in [project.md](project.md).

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
