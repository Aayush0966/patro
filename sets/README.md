# sets/ — set builders (never written)

The film engine (`js/film.js`) lazy-loads each set from `./sets/${name}.js`.
Each set module must export a default function that takes the `film` object
and returns a set — an object with at least a `scene` (a THREE.Scene) and,
for interactive shots, a `do` (with `run(set, p)`) and optionally `reset()`.

No set builders were written in the the agent session. They need to be built
from the props in `js/props.js` (dolls, diyo, flowers, dashain, house,
temple, swing, nepal, valley, swarm) plus the packed models in
`assets/models/` (buffalo, sword, firepit, plate, dog, crow, cow).

Set names used by the story data (`js/stories.js`, in PR #1):
`jamara`, `storm`, `tika`, `lamps`, `seven`, `powder` — plus whatever the
other chapters need.
