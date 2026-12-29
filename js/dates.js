// The calendar, computed locally. No external source, no API, no network:
// the BS dates come from the vendored month table in bs-months.js and the
// tithis are computed by the Surya Siddhanta engine in tithi.js. The site
// works fully offline, and the same code runs for every year the table
// covers instead of a hand-typed list of days.
//
// The table the site used to carry by hand (16 months, Poush 2082 to
// Chaitra 2083) is kept in tests/known-tithis.mjs as the check this engine
// is verified against: every day it covered must come out identical.

import { BS_MONTHS } from './bs-months.js';
import { sunriseTithi } from './tithi.js';

const NAMES = {
  en: 'Aunsi Pratipada Dwitiya Tritiya Chaturthi Panchami Shashthi Saptami Ashtami Navami Dashami Ekadashi Dwadashi Trayodashi Chaturdashi Purnima'.split(' '),
  ne: 'औंसी प्रतिपदा द्वितीया तृतीया चतुर्थी पञ्चमी षष्ठी सप्तमी अष्टमी नवमी दशमी एकादशी द्वादशी त्रयोदशी चतुर्दशी पूर्णिमा'.split(' '),
};

// Days from the epoch (BS 2000-01-01 is day 1) to the first day of each year.
const yearStart = {};
{
  let passed = 0; // days before the year: BS 2000-01-01 is day 1
  for (const y of Object.keys(BS_MONTHS).map(Number).sort((a, b) => a - b)) {
    yearStart[y] = passed;
    passed += BS_MONTHS[y].reduce((a, b) => a + b, 0);
  }
}

// The AD date for a BS date: the epoch day 1 is 14 April 1943.
function adOf(bsYear, bsMonth, bsDay) {
  const months = BS_MONTHS[bsYear];
  let days = yearStart[bsYear];
  for (let i = 0; i < bsMonth; i++) days += months[i];
  days += bsDay;
  return new Date(Date.UTC(1943, 3, 13 + days));
}

// Every day the calendar knows. x: place in the list. m, d: Nepali month
// (0 is Baisakh 2083) and day. a, g: English month (0 is January 2026) and
// day. t: tithi, 0 to 15 (0 is new moon, 15 is full moon). waning: the Moon
// is shrinking. dow: weekday, 0 is Sunday. iso: the English date.
export const DAYS = [];
for (let y = 2082; y <= 2090; y++) {
  for (let m = 0; m < 12; m++) {
    if (y === 2082 && m < 8) continue; // the calendar starts at Poush 2082
    const len = BS_MONTHS[y][m];
    for (let d = 1; d <= len; d++) {
      if (y === 2090 && m === 11 && d > 30) break; // the table ends at 2090-12-30
      const date = adOf(y, m, d);
      const iso = date.toISOString().slice(0, 10);
      const { t, waning } = sunriseTithi(iso);
      const day = {
        x: DAYS.length,
        m: (y - 2083) * 12 + m,
        d,
        t,
        waning,
        iso,
        dow: date.getUTCDay(),
        a: (date.getUTCFullYear() - 2026) * 12 + date.getUTCMonth(),
        g: date.getUTCDate(),
      };
      DAYS.push(day);
    }
  }
}
const months = [new Map(), new Map()]; // Nepali months, English months
for (const day of DAYS) {
  for (const [k, c] of [[day.m, 0], [day.a, 1]]) {
    if (!months[c].has(k)) months[c].set(k, []);
    months[c].get(k).push(day);
  }
}
export const FIRST = DAYS.find((v) => v.iso === '2026-01-01');
export const monthDays = (k, english) => months[+english].get(k); // undefined outside the calendar
export const at = (m, d) => months[0].get(m)[d - 1];
export const today = () => DAYS.find((v) => v.iso === new Date(Date.now() + 345 * 60000).toISOString().slice(0, 10)); // the date in Nepal
export const monthLengths = () => BS_MONTHS[2083].slice();
export const tithi = ({ t, waning: shrinking }, ne) => (!t || t === 15 ? '' : shrinking ? (ne ? 'कृष्ण ' : 'Krishna ') : ne ? 'शुक्ल ' : 'Shukla ') + NAMES[ne ? 'ne' : 'en'][t];
