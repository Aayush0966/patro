// One record per event, keyed to the same civil date in both calendar views.
import { DAYS, FIRST } from './dates.js';

export const STORAGE_KEY = 'sambat-events';
export const categories = {
  personal: ['Personal', 'व्यक्तिगत'],
  work: ['Work', 'काम'],
  family: ['Family', 'परिवार'],
  birthday: ['Birthday', 'जन्मदिन'],
  study: ['Study', 'पढाइ'],
};
export const byDate = new Map(DAYS.slice(FIRST.x).map(day => [day.iso, day]));

function read() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved !== null) return JSON.parse(saved);
  // The original calendar stored a single plain-text note per ISO date.
  const legacy = JSON.parse(localStorage.getItem('patro-events') || '{}');
  return Object.entries(legacy).map(([date, title], i) => ({
    id: i + 1, date, title, category: 'personal', time: '', notes: '',
  }));
}

export function getEvents() {
  const events = read();
  if (!Array.isArray(events) || !events.every(event =>
    event && Number.isSafeInteger(event.id) && byDate.has(event.date) &&
    typeof event.title === 'string' && typeof event.notes === 'string' &&
    typeof event.time === 'string' && (!event.time || /^([01]\d|2[0-3]):[0-5]\d$/.test(event.time)) &&
    Object.hasOwn(categories, event.category)
  )) throw new Error('Invalid event data');
  return events.sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time) || a.id - b.id);
}

// Re-read before writing so edits in another tab cannot silently be overwritten.
export function saveEvent(previous, changes) {
  const current = getEvents();
  if (previous) {
    const index = current.findIndex(item => item.id === previous.id);
    if (index < 0 || JSON.stringify(current[index]) !== JSON.stringify(previous)) return false;
    if (changes) current[index] = { ...changes, id: previous.id };
    else current.splice(index, 1);
  } else {
    const id = current.reduce((next, item) => Math.max(next, item.id + 1), Date.now());
    current.push({ ...changes, id });
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(current));
  return true;
}
