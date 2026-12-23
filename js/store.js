// Your own days. They are kept in this browser and never sent anywhere.
// A day: { id, title, y, m, d, every, since }. since means it was added on a date in the past, such as a birth date, so years are counted.
// every is 'once', 'bs' (each year on the Nepali date) or 'ad' (each year on the English date).
const KEY = 'patro-days', listeners = new Set();
let days = [];
const read = () => { try { days = JSON.parse(localStorage.getItem(KEY)) || []; } catch { days = []; } };
const tell = () => listeners.forEach((f) => f(days));
function write(next) { localStorage.setItem(KEY, JSON.stringify(next)); days = next; tell(); }

read();
addEventListener('storage', (e) => { if (e.key === KEY) { read(); tell(); } });

export const store = {
  place: 'Saved in this browser only.', placeNe: 'यही ब्राउजरमा मात्र सुरक्षित हुन्छ।',
  all: () => days,
  watch(f) { listeners.add(f); f(days); },
  async save(day) { const id = day.id ?? crypto.randomUUID?.() ?? String(Date.now()); write([...days.filter((x) => x.id !== id), { ...day, id }]); return id; },
  async remove(id) { write(days.filter((x) => x.id !== id)); },
};
