# Patro festival 3D films — recovery notes

Recovered 2026-12-28 ~22:24 NPT from the Claude Code session
**"Patro landing page hero design"** — https://claude.ai/code/cse_01W84Q5YLNgKUp85isvuV2Ht
(last active 10:03 PM, 28 Dec 2026; stopped on "Payment past due").

## What happened

Claude was redesigning Patro's 3D storytelling from a scroll-through slideshow
into a **directed 3D film for each festival, built from real 3D objects**.
His words: *"A film, not a slideshow. Agreed: flying through paintings only
looks nice, it doesn't explain anything. I'm redesigning it as a directed 3D
film for each festival, built from real 3D objects. You'll do the festival
yourself: sow the barley, turn the nine nights, give the tika, light the path,
paint the seven colours, throw the powder."*

The session stopped mid-work when the subscription ran out (payment past due).
The film code was **never committed or pushed** — it lived only in Claude's
cloud working directory (`/home/user/aayush0966/patro/`) and a scratchpad.
This folder holds everything that could be recovered from the session.

## What is saved here

| File | What it is | Status |
|---|---|---|
| `js/props.js` | The prop workshop — doll family, lamps, kalash, marigolds, Newari house, pagoda temple, bamboo swing, wooden map of Nepal, golden weapons, sky/floor/moon/backdrop | **Full code recovered.** `node --check` passes. |
| `js/film.js` | The film engine — directed shots, captions, player controls, synthesized sound, film-grade renderer (N8AO + Bloom + Vignette + Noise + SMAA) | **Full code recovered.** `node --check` passes. |
| `films/` | (empty — placeholder) | The three film scripts were **never written**. See "Still missing". |
| `sets/` | (empty — placeholder) | The set builders were **never written**. See "Still missing". |
| `RECOVERY.md` | This file — models, materials, renderer, Blender method, festival mapping, and how to re-fetch the binary assets | Reference |

## What could NOT be recovered (binary files)

These existed only in Claude's cloud working directory / scratchpad. They are
**not in this folder**, but every one of them can be re-created or re-downloaded
from the notes below — nothing here is lost for good.

- `assets/models/` — buffalo.glb (1,043 KB), sword.glb, firepit.glb, plate.glb,
  dog.glb (57 KB), crow.glb (38 KB), cow.glb (61 KB). The first four are packed
  Poly Haven models (re-downloadable, § Models). The last three are Blender
  sculpts — re-creatable from `film/animals.py` (§ Blender).
- `assets/textures/` — brick/tiles/sand/paving/darkwood/wood/cloth WebP sets
  (diffuse/normal/AO). Re-downloadable from Poly Haven (§ Materials).
- `js/vendor/three.js` — the 1.1 MB bundle (three 0.187.0 + postprocessing +
  n8ao). **This one IS safe** — it is already in PR #1 (`js/vendor/`).
- Scratchpad scripts — `film/get.py` (model downloader), `film/tex.py`
  (texture downloader), `film/animals.py` (Blender sculpt), `film/pack.mjs`
  (gltf-transform packing), `npm/film-entry.js` (renderer bundle entry),
  `film/view/models.html` (18-model preview), `film/shot.cjs` (Playwright
  screenshot helper). Logic is described below; the scripts themselves were
  not recovered.

## The concept — six actions, three festivals

Each festival film is directed: the camera moves through real 3D scenes, and
the viewer does the festival themselves. The six actions:

| Action | Festival / day | Scene | What it teaches |
|---|---|---|---|
| Sow the barley | Dashain, Ghatasthapana | `jamara` | A vessel of water is set in a bed of sand, barley sown around it in a room kept out of the sun. Watered for nine days, it grows pale and golden. This is jamara. Hint: "Brush your hand across the shoots". |
| Turn the nine nights | Dashain, Navaratri | `storm` | The demon Mahishasur could not be beaten by any god or man. The gods gave their weapons to one goddess. Durga fought him for nine nights, each night one of her nine forms. Hint: "Tap to throw flowers". |
| Give the tika | Dashain, Vijaya Dashami | `tika` | On the tenth day good wins. Elders press red tika on the foreheads of the younger ones, tuck jamara behind their ears and bless them. Hint: "Tap to scatter tika". |
| Light the path | Tihar, Laxmi Puja | `lamps` | On a night with no moon, families paint a path from the street to the door and set out lamps, so Laxmi can find her way. Children go house to house singing bhailo. Hint: "Touch each lamp to light it". |
| Paint the seven colours | Tihar, Bhai Tika | `seven` | When Yama came for her brother, a sister asked him to wait until the tika faded and the garland dried. She used makhamali, a flower that never fades. Sisters still paint seven colours to keep their brothers safe. Hint: "Tap to scatter the seven colours". |
| Throw the powder | Holi, Fagu Purnima | `powder` | On the full moon of Falgun, friends, neighbours and strangers fill the streets, and nobody goes home the colour they came. Hint: "Throw some colour. Tap or drag". |

Other chapters in the same story data (`js/stories.js`, already in PR #1):
Dashain — Phulpati / "The road home" (kites, linge ping swing), Kojagrat
Purnima / "Who is awake?"; Tihar — Kag Tihar / "First, the crows",
Kukur Tihar / "Then, the dogs", Mha Puja / "A blessing for yourself";
Holi — "The chir goes up", "Holika's fire" (King, Prahlad, Holika),
"Then the plains" (Terai, dholak).
Dates (months counted from 0 = Baisakh): Dashain [5,25]–[6,8], night #1c0a10,
light #ffc98a, next tihar. Tihar [6,21]–[6,25], night #0d0d1f, light #ffc46b,
next holi. Holi [11,7]–[11,8], night #1d0a26, light #ff9ed0, next dashain.
Full story text is in `js/stories.js` in the repo (branch `bloom`).

## Models — all 18, from Poly Haven

Source: **Poly Haven** (https://api.polyhaven.com). Catalogue fetched from
`https://api.polyhaven.com/assets?t=models` (522 models; 337 matched the
search). Downloads used `https://api.polyhaven.com/files/{name}` → glTF `1k`
format, via a script `get.py` (ThreadPoolExecutor, 6 workers) into
`film/src/{name}/`. All free (CC0).

| # | Model | Size | Tris | Size (m) | Used for |
|---|---|---|---|---|---|
| 1 | `brass_pot_01` | 1,487 KB | 3,760 | 0.30 × 0.29 × 0.30 | brass pot (kalash set) |
| 2 | `brass_pot_02` | 1,379 KB | 4,416 | 0.27 × 0.28 × 0.27 | brass pot |
| 3 | `brass_vase_01` | 822 KB | 2,736 | 0.19 × 0.41 × 0.19 | brass vase |
| 4 | `brass_vase_02` | 1,787 KB | 2,736 | 0.21 × 0.50 × 0.21 | brass vase |
| 5 | `brass_vase_03` | 1,544 KB | 2,752 | 0.25 × 0.34 × 0.25 | brass vase |
| 6 | `brass_vase_04` | 385 KB | 3,136 | 0.20 × 0.31 × 0.20 | brass vase |
| 7 | `brass_pan_01` | 1,578 KB | 5,520 | 0.37 × 0.06 × 0.47 | brass pan |
| 8 | `brass_goblets` | 4,664 KB | 28,416 | 0.15 × 0.17 × 0.12 | brass goblets |
| 9 | `brass_diya_lantern` | 1,923 KB | 8,064 | 0.16 × 0.26 × 0.16 | brass diya lantern (Tihar lamps) |
| 10 | `bull_head` | 1,973 KB | 12,944 | 0.51 × 0.44 × 0.32 | **bronze buffalo head — Mahishasur**, the demon Durga defeats |
| 11 | `lambis_shell` | 2,195 KB | 9,248 | 0.31 × 0.13 × 0.18 | conch shell (shankha, one of Durga's items) |
| 12 | `antique_estoc` | 2,468 KB | 16,512 | 1.23 × 0.25 × 0.04 | sword (Durga's weapon) |
| 13 | `carved_wooden_plate` | 1,527 KB | 3,072 | 0.34 × 0.02 × 0.34 | carved wooden plate (tika plate) |
| 14 | `wooden_bowl_01` | 1,780 KB | 1,856 | 0.26 × 0.07 × 0.26 | wooden bowl |
| 15 | `stone_fire_pit` | 2,476 KB | 6,592 | 0.74 × 0.26 × 0.74 | stone fire pit (Holika's fire) |
| 16 | `wooden_stool_02` | 2,593 KB | 3,200 | 0.36 × 0.37 × 0.36 | wooden stool |
| 17 | `ornate_medieval_dagger` | 2,086 KB | 11,568 | 0.44 × 0.07 × 0.02 | dagger (kukri / golden-weapon stand-in) |
| 18 | `moss_01` | 899 KB | 2,880 | 0.48 × 0.16 × 0.46 | moss (ground cover) |

Only 7 of the 18 were packed into the repo working directory: `bull_head` →
`buffalo`, `antique_estoc` → `sword`, `stone_fire_pit` → `firepit`,
`carved_wooden_plate` → `plate`, plus the three Blender animals (`dog`,
`crow`, `cow`). The other 11 were downloaded to the scratchpad (`film/src/`)
but not yet packed.

**To re-fetch:** for each name, download the glTF `1k` from
`https://api.polyhaven.com/files/{name}`. Then pack with gltf-transform
(NodeIO, dedup, prune, weld, simplify with MeshoptSimplifier, textureCompress
to WebP, meshopt). Packed sizes: buffalo 1,043 KB (simplify 0.45, textures
1024), sword (0.4, 512), firepit (0.8, 512), plate (0.9, 512).

## Renderer and the version clash

Film-grade renderer (bundled with esbuild from `npm/film-entry.js`):
re-exports `three`; `GLTFLoader`; `RoundedBoxGeometry`;
`mergeGeometries, mergeVertices`; `MeshoptDecoder` (meshoptimizer);
`EffectComposer, RenderPass, EffectPass, BloomEffect, VignetteEffect,
NoiseEffect, SMAAEffect` (postprocessing); `N8AOPostPass` (n8ao).
That gives real shadows, ambient shading (N8AO ambient occlusion), glow
(Bloom), depth, plus vignette, noise, SMAA.

**Version clash and fix:** the first install failed (`npm error … eresolve`).
`postprocessing 6.39.6` needs `three >= 0.168.0 < 0.188.0`;
`n8ao 2.1.2` needs `postprocessing >= 6.30.0` and `three >= 0.137`.
Resolution: **pin Three.js to `0.187.0`** (the newest all of them accept):
`npm i three@0.187.0 postprocessing n8ao …`. Bundle `film.js` 1.1 MB, built in
184 ms, gzip 394,124 bytes.

Preview page `film/view/models.html`: `WebGLRenderer({canvas, antialias:
true})`, `ACESFilmicToneMapping`, `PMREMGenerator`, warm
`DirectionalLight('#ffe2bd', 3)` at (4, 7, 5); loads all 18 models with
`GLTFLoader.loadAsync`, sets `document.title='done'`. Screenshots via
`film/shot.cjs` (small HTTP server + Playwright Chromium, 1500×900).

## Materials — 12 real textures, also Poly Haven

Catalogue: `https://api.polyhaven.com/assets?t=textures` (878 textures).
`tex.py` fetched `https://api.polyhaven.com/files/{name}` and the `1k` JPGs
for `Diffuse` → `{name}-d.jpg`, `nor_gl` → `-n.jpg`, `arm` → `-a.jpg`
(6 parallel workers). Each texture downloaded as diffuse / normal / AO.

| Texture | Diffuse KB | Normal KB | AO KB | Used for |
|---|---|---|---|---|
| `castle_brick_02_red` | 687 | 1107 | 237 | Newari house walls (brick) |
| `clay_roof_tiles_02` | 882 | 966 | 551 | house / pagoda roofs (tiles) |
| `damp_sand` | 879 | 1194 | 642 | ground, kalash sand bed (sand) |
| `brick_floor_003` | 879 | 1006 | 471 | courtyard floor (paving) |
| `dark_wood` | 760 | 1259 | 449 | wooden map, doll bodies, swing seat, plate (wood) |
| `fine_grained_wood` | 757 | 1069 | 405 | wood |
| `rosewood_veneer1` | 1052 | 1355 | 449 | wood |
| `rough_linen` | 880 | 1360 | 446 | doll clothes / Dhaka patterns (cloth) |
| `velour_velvet` | 883 | 1427 | 443 | cloth |
| `cobblestone_floor_08` | 1072 | 1156 | 471 | courtyard floor (paving) |
| `sand_02` | 1125 | 1347 | 496 | sand |
| `red_sandstone_tiles` | 1071 | 1134 | 474 | paving |

Packed into the repo as WebP (diffuse/normal/AO) by `pack.mjs` under
`assets/textures/`: brick-d 205 / brick-n 308 / brick-a 41 KB; tiles-d 196 /
tiles-n 307 / tiles-a 51; sand-d 193 / sand-n 290 / sand-a 35; paving-d 190 /
paving-n 274 / paving-a 41; darkwood-d 173 / darkwood-n 291 / darkwood-a 45;
wood-d 157 / wood-n 264 / wood-a 42; cloth-d 193 / cloth-n 293 / cloth-a 39.

**Map wood tone fix (last patch):** the Nepal map's hills districts changed
from textured wood `surface('wood', 0.7, { color: '#c79a6b' })` to plain
lighter wood `plain('#d9ae7c', 0.62)`.

## Blender sculpting — dog, crow, cow

Blender was not installed as an app. Claude used **Blender Python (bpy)
5.3.1** via `uv` (`uv run --with bpy --python 3.13 animals.py`).
Method: build each animal from UV spheres (`ball`) and cones, join them, then
`melt()` — a voxel remesh (`REMESH` mode `VOXEL`, voxel size ~0.0105–0.0165),
a smooth modifier, a decimate to a triangle budget, then a vertex-colour
attribute `Color` painted per-vertex, with a Principled BSDF material using
the vertex colour — then export as glTF (`src/dog.glb`, `src/crow.glb`,
`src/cow.glb`).

- **Dog** (sitting, looking down −Y): tan body `(0.42, 0.2, 0.075)` blended
  to white `(0.8, 0.7, 0.56)` and dark `(0.2, 0.085, 0.035)`; white
  chest/paws; voxel 0.016, smooth 7, 5,200 faces, roughness 0.62; dark
  eyes/nose as separate small spheres.
- **Crow**: near-black body mixing `(0.012, 0.012, 0.02)` to
  `(0.05, 0.05, 0.085)` with iridescent sheen; voxel 0.0105, smooth 5,
  3,600 faces; separate beak (cones, colour (0.02, 0.018, 0.02), roughness
  0.35) and eyes.
- **Cow** (standing): cream `(0.75, 0.66, 0.54)` with brown patches
  `(0.3, 0.13, 0.055)` (sine-wave patch pattern); voxel 0.0165, smooth 6,
  5,600 faces; dark hooves, horns and tail (cones + spheres, colour
  (0.03, 0.022, 0.02)).

Nothing else was sculpted in Blender — only the dog, crow and cow.
Everything else is Poly Haven models or procedural Three.js geometry in
`props.js`.

## The prop workshop — what `js/props.js` builds

- **Doll family** (11 kinds, turned-wood lathe bodies, painted canvas faces):
  grandmother (h 1.5, grey hair, cloth #6d131f, no topi), grandfather (1.6,
  grey hair, cloth #1c4480, topi), mother (1.55, cloth #8b0d12), father (1.7,
  cloth #1c4480, topi), girl (1.05, cloth #d94f9a), boy (1.1, cloth #2d5e25,
  topi), king (1.9, gold crown of 5 cones), holika (1.7, cloth #7a1c0d),
  prahlad (1.05, cloth #f2d7b4), white and whitew (1.15, pale). Dhaka topi
  hats (lathe, Dhaka checker texture) for men/boys; hair cap + brass
  earrings for women; moveable arms (`g.reach(t)`); brow and neck groups;
  `g.splash(color, n=7)` scatters Holi colour on a doll. `tika()` — 46
  alternating red/white rice grains.
- **Lamps** (`diyo()`): clay lathe diya, oil disc, wick, shader flame
  (flickers with time, scales with `lit`), glow goal sphere.
- **Kalash** (`dashain()`): brass lathe body, 3 gold rings, 9 leaves,
  coconut, red cloth. Barley: 200 instanced shoots. **Golden weapons**:
  trident, discus, conch, bow, thunderbolt (all gold metal), plus the packed
  sword/dagger models.
- **Marigolds** (`flowers()`): blooms of 4 petal rings (6/8/10/12 petals),
  garlands of 7 blooms, leaves, leaf plates, 60 barley grains, sand
  mound/dish, clay bowl.
- **Newari house** (`house()`): brick walls, 2-level clay-tile roof, lattice
  windows, glowing door, bay window. **Pagoda temple** (`temple()`): brick
  plinth, 3 levels, gold finial. **Valley** (`valley()`): 40 instanced
  brick houses with lit windows.
- **Bamboo swing** (`swing()`, linge ping): 4 bamboo poles (H 4.3),
  crossbar, ropes, wooden seat. **Kite** (`kite()`): red plane + tail.
- **Wooden map of Nepal** (`nepal()`): 77 districts as extruded wooden
  puzzle pieces (from `js/map.js` `DISTRICTS`); hills districts in wood,
  others plain (tone fixed to `#d9ae7c`, see above).
- **Extras**: `sky()` (gradient + stars), `floor()` (paving circle),
  `moon()`, `backdrop()` (story-painting cylinder), `swarm()` (400 petals /
  powder particles with `burst()`).

Workshop preview renders were `film/view/props.html` → `out/v1.png`,
`out/v2.png` (doll family, dog, crow, cow, weapons), re-rendered 1500×700 →
`out/v3.png`, 1200×700 → `out/v4.png`, stitched into `out/a.png`
(1500×1300). Claude's verdict: *"These are wonderful: a proper wooden doll
family with Dhaka topis, a calm dog, a crow, a cow, golden weapons."*

## The film engine — how `js/film.js` works

`play(id, { ne, dates, leave })` opens a full-screen `<dialog class="film">`:
title screen ("A short film" + festival name + "Watch the film" button);
caption bar (kicker / text / note); player bar (play/pause, chapter reel,
sound); finish screen ("{Festival} in 2083" with dates, "Open in the
calendar" / "Watch again"). It dynamically imports the festival script from
`./films/${id}.js` (must export `{ sets, shots }`); a shot is
`{ set, dur, say, tag, cam, to, run(set, p), do, drag }`. Sets are
lazy-loaded from `./sets/${name}.js`.

- Plays by itself, advancing shot to shot when each shot's duration ends.
- Each shot has a directed camera move (`shoot()` interpolates camera
  position and look-at from `cam` to `to`, eased).
- Stops/pauses for interaction: a shot can have a `do` (e.g. light lamps,
  scatter tika — with `do.n` marks and `do.wait`); tapping a marked object
  (`hit()`) completes it.
- Player controls: play/pause button, chapter reel buttons (one per tag),
  sound on/off, close, keyboard (arrows = previous/next shot, space =
  play/pause), pointer drag to look around / lean the camera, tap to advance.
- Sound is synthesized live with WebAudio — a singing bowl (`ring`,
  harmonics 1 / 2.76 / 5.4), a drum (180→50 Hz pitch drop), a 55 Hz drone —
  off until the viewer turns it on.
- Renderer: WebGLRenderer, PCFSoftShadowMap, ACES tone mapping,
  EffectComposer with RenderPass + N8AO (aoRadius 3, distanceFalloff 0.2,
  halfRes) + Bloom (mipmapBlur, threshold 0.9, intensity 0.9) + Vignette
  (0.2/0.7) + Noise + SMAA; PMREM `RoomEnvironment` for reflections.
- Fallbacks: `prefers-reduced-motion` → still images; WebGL failure → a
  flat still (`assets/stories/{id}.webp`); slow frames (more than 40 slow
  frames in the first 60) → pixel ratio reduced toward 0.8.
- English/Nepali toggle (`ne`) throughout, with Devanagari digits.

## Still missing — what was never finished

1. **The three film scripts** `js/films/dashain.js`, `js/films/tihar.js`,
   `js/films/holi.js` — each must export `{ sets, shots }`. The engine
   imports them but they do not exist.
2. **The set builders** in `js/sets/` — also imported by the engine, also
   never written.
3. **The film dialog CSS** (`.film`, `.veil`, `.topline`, `.caption`,
   `.player`, `.reel`, `.finish`, `.hint`) — no CSS for the film dialog was
   written; the film cannot be displayed as-is without it. And `play()`
   needs wiring into the calendar app (from festival days / story cards).
4. **Commit and push** `js/props.js`, `js/film.js`, `assets/models/`,
   `assets/textures/` (plus the film scripts/CSS once written) to the
   `bloom` branch / PR #1 — currently they exist only in Claude's cloud
   working directory (and now in this recovery folder).
5. Pack the remaining 11 downloaded models if needed (pots, vases, pan,
   goblets, diya lantern, shell, bowl, stool, dagger, moss).
6. Finish the paintings: 11 of the 14 story paintings and 34 small festival
   pictures still to generate (~1.5 hours per the wrap-up); the background
   painting job was still running when the session stopped.
7. Test on desktop and phone sizes, update PR #1 and the preview link.
   Claude had promised "I won't merge anything."

## What IS safe (already in PR #1)

PR #1 "Patro website: Bloom design" — https://github.com/Aayush0966/patro/pull/1
(9 commits, `bloom` → `main`, 227 files, +6,019 −20). Its `js/` holds only
`vendor/` (three.js + LICENSE), `app.js`, `dates.js`, `festivals.js`,
`map.js`, `scenes.js`, `seasons.js`, `stories.js`, `story.js` — the calendar
app and the older scroll-through 3D stories. **No `film.js`, no `props.js`,
no `films/`, no `sets/`, no `assets/models/`, no `assets/textures/`** in the
branch. The live site (https://patro-aayush-chettris-projects.vercel.app)
runs off the `bloom` branch and does not have the film work.

## Sources cited in the session

- Poly Haven API: `https://api.polyhaven.com/assets?t=models`,
  `https://api.polyhaven.com/assets?t=textures`,
  `https://api.polyhaven.com/files/{name}`
- MengTo's "build-threejs-scroll-worlds" (3D storytelling reference)
- npm: `three@0.187.0`, `postprocessing@6.39.6`, `n8ao@2.1.2`,
  `@gltf-transform/core`, `@gltf-transform/extensions`,
  `@gltf-transform/functions`, `meshoptimizer`, `sharp`, `esbuild`,
  `playwright`
- Blender Python `bpy` 5.3.1 via `uv` (Python 3.13)
- GitHub: https://github.com/Aayush0966/patro (branch `bloom`),
  PR https://github.com/Aayush0966/patro/pull/1
- Session: https://claude.ai/code/cse_01W84Q5YLNgKUp85isvuV2Ht

## Caveats

A few very long lines in the session's display were truncated at the right
edge (notably parts of `animals.py`, `pack.mjs`, and `film.js` `to()` /
`frame()` and the `box.film` line). The code saved here is everything the
session displayed; where a line was cut off it is noted in the code comments.
`film.js` passed `node --check` here. `props.js` also passed `node --check`.
Neither has been run in a browser yet — the film scripts, sets and CSS do
not exist yet, so the engine cannot run as-is.
