import test from 'node:test';
import assert from 'node:assert/strict';
import { getEvents, saveEvent, STORAGE_KEY } from '../js/personal.js';

const data = new Map();
Object.defineProperty(globalThis, 'localStorage', { value: {
  getItem: key => data.get(key) ?? null,
  setItem: (key, value) => data.set(key, value),
} });
const dinner = { title: 'Dinner', date: '2026-11-07', time: '19:30', category: 'family', notes: 'Bring flowers' };
test.beforeEach(() => data.clear());

test('legacy notes survive adding a timed event on the same day', () => {
  data.set('patro-events', JSON.stringify({ [dinner.date]: 'Kag Tihar' }));
  saveEvent(null, dinner);
  const [old, added] = getEvents();
  assert.equal(old.title, 'Kag Tihar');
  assert.equal(added.notes, dinner.notes);
  saveEvent(old, null);
  saveEvent(added, null);
  assert.deepEqual(getEvents(), []);
});

test('chronological order, moving an event and stale edits from other tabs', () => {
  saveEvent(null, dinner);
  saveEvent(null, { ...dinner, time: '10:00', title: 'Brunch' });
  const [first, second] = getEvents();
  assert.equal(first.title, 'Brunch');
  assert.ok(saveEvent(first, { ...first, date: '2026-11-08' }));
  assert.equal(saveEvent(first, null), false);
  assert.deepEqual(getEvents().map(event => event.id), [second.id, first.id]);
});

test('unreadable data is never overwritten on save', () => {
  data.set(STORAGE_KEY, 'broken');
  assert.throws(() => saveEvent(null, dinner));
  assert.equal(data.get(STORAGE_KEY), 'broken');
});
