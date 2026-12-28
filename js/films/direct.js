// Each cut keeps the exact sentences in stories.js, in both languages.
// A camera key is [eye x,y,z, target x,y,z]. Adjacent shots share the cut point.
export function direct(story, directions) {
  const sets = {}, shots = [];
  for (const chapter of story.chapters) {
    const { scene: set, tag, hint, day, text } = chapter;
    const [start, ...moves] = directions[set];
    const sentences = text.map(line => line.split(/(?<=[.।]) /));
    const key = v => [v.slice(0, 3), v.slice(3)];
    let cam = key(start);
    for (const [dur, end, count, action] of moves) {
      const to = key(end), say = [tag, sentences.map(lines => lines.splice(0, count).join(' '))];
      shots.push({ set, tag, day, dur, cam, to, say,
        do: action && { hint, wait: 0.32, ...action },
        drag: action?.drag });
      cam = to;
    }
    if (sentences.some(lines => lines.length)) throw new Error('Incomplete captions for ' + set);
    sets[set] = null;
  }
  return { sets, shots };
}
