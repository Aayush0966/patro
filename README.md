# Patro

A free Nepali calendar. Every month has its own picture and its own colours. No ads, no news, no account.

- **Two calendars.** Switch between Bikram Sambat and the English calendar. The day you are on stays the same.
- **Two languages.** Everything is in English and Nepali, the festival stories included.
- **Month, week and year.** The year view shows all twelve pictures, with a dot for every festival.
- **Festivals.** Click a day to read what a festival is, why it is kept, what people do, who celebrates it, where (on a map), and how its date is set.
- **Tithi and Moon.** Every day shows its lunar day and the Moon of that night.
- **Your own events.** Add, edit and delete them. They stay in your browser and are never sent anywhere.
- **How it works.** Four small lessons you move by hand: one day with two dates, the Moon and the festivals, why months change length, and the extra month.

The calendar covers 1 January 2026 to 13 April 2027, which is all of 2026 and all of 2083 BS.

The full plan is in [project.md](project.md).

## Run it

Plain HTML, CSS and JavaScript. There is nothing to install or build, but it needs a web server:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000. Any static host can serve the folder as it is.

A link can point to a day (`#2083-9-15`), a festival (`#holi`, `#dashain`, `#tamu-lhosar`), a view (`#week`, `#year`), the festival list (`#festivals`) or the lessons (`#guide`).

## Where things are

| File | What it holds |
| --- | --- |
| `js/themes.js` | The 24 themes: 12 for Bikram Sambat months and 12 for English months |
| `assets/bloom/` | The 24 pictures, each as a wide, a tall (`-tall`) and a small (`-small`) WebP |
| `js/festivals.js`, `js/places.js` | The festivals of 2083, who keeps them and where |
| `js/nepali.js` | The same stories in Nepali |
| `js/bs.js` | Month lengths, conversion and tithi |
| `js/app.js`, `js/core.js` | The views and the text of a day |
| `js/guide.js`, `js/petals.js` | The lessons, and the falling petals |
| `js/store.js` | Your own events, kept in the browser |

To change a picture, replace its three files and keep the names. `bs-9` is Poush, `ad-7` is July.

## Dates

Month lengths come from the published patro, checked against two independent open tables. Holidays follow the Nepal Gazette list for 2083. Festivals that are not on that list are worked out from the lunar day at sunrise in Kathmandu. If an official patro disagrees, the official patro is right. Please open an issue.

## Credits

- Pictures: made for this project with the open FLUX.2 [klein] 4B image model (Apache 2.0) and sharpened with Real-ESRGAN (BSD 3-Clause). They are illustrations, not photographs of real places.
- District map: [nepal-geojson](https://github.com/Acesmndr/nepal-geojson) by Aashish Manandhar (MIT).
- Tithi: computed with [astronomy-engine](https://github.com/cosinekitty/astronomy) (MIT).
- Fonts: Figtree and Anek Devanagari (SIL Open Font License, texts in `assets/fonts/`).

## Festival films

Serve the repository root with `python -m http.server 8000` and visit
`/#dashain`, `/#tihar` or `/#holi`. The calendar loads the renderer only
when a viewer opens a film. The original chapter text and festival dates
live in `js/stories.js`. The shot lists in `js/films/` use those sentences
directly. Scene builders live in `js/sets/`.

Use the chapter reel to seek, the arrow keys to move by shot, Space to
pause and Escape to close. Tap, drag or use the prompt button to join in.
Enter performs an action when the canvas has focus. After a short wait the
film performs unattended actions. Sound starts muted. Reduced motion and
unavailable WebGL use chapter paintings with the same captions and controls.

Run `node --test tests/films.test.mjs` with Node 22+ to check the bilingual
scripts and local assets. For visual checks, play both languages at narrow
and wide widths. Test the six lamp targets in different orders, jump back
and relight them, then check replay, browser Back and the calendar link.

### Film assets

The renderer in `js/vendor/three.js` is an esbuild ESM bundle of Three.js
0.187.0, postprocessing 6.39.6, n8ao 2.1.2 and the meshoptimizer 1.3.0
decoder. The entry exports Three.js, GLTFLoader, RoomEnvironment,
MeshoptDecoder, EffectComposer, RenderPass, EffectPass, BloomEffect,
VignetteEffect, NoiseEffect, SMAAEffect and N8AOPostPass. License notices
are alongside the bundle.

Poly Haven CC0 assets are packed locally. The seven model sources are
`bull_head`, `antique_estoc`, `stone_fire_pit`, `carved_wooden_plate`,
`lambis_shell`, `brass_diya_lantern` and `wooden_bowl_01`. The seven
material sources are `castle_brick_02_red`, `clay_roof_tiles_02`,
`damp_sand`, `brick_floor_003`, `dark_wood`, `fine_grained_wood` and
`rough_linen`. The crow, dog and cow are Blender sculpts made for Patro.
The new chapter and festival illustrations were made with OpenAI image
generation. The original calendar backgrounds remain in place.
