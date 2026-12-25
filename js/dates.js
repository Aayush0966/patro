// The tithi at sunrise for every day from Poush 2082 to Chaitra 2083, one row a month. 0 is new moon, f is full moon.
// Each row corresponds to https://www.hamropatro.com/calendar/{year}/{month}
const TITHI = [
  'cde0112345678abcdef123456789ab',
  'cde0123456789abcdf1234567889a',
  'bcde012345679abcdef123456789aa',
  'bcde023456789abcdef123456789ab',
  'cde012345789abcdef1234456789abc',
  'd0123456789abcdef123456789abcde',
  '013456789abcdef1123456789bcde012',
  '3456789abcdef123456789abce01234',
  '56789abccdef12346789abcde012345',
  '6789abcdef12345678abcde01234567',
  '889abcdef12456789abcde01234567',
  '89abcdef12345689abcde01123456',
  '789abcdef23456789abcde01233456',
  '789bcdef123456789abcde0123456',
  '789abcde123456789abbcde0123456',
  '78abcdef123456789abcde01234567',
];
const NAMES = {
  en: 'Aunsi Pratipada Dwitiya Tritiya Chaturthi Panchami Shashthi Saptami Ashtami Navami Dashami Ekadashi Dwadashi Trayodashi Chaturdashi Purnima'.split(' '),
  ne: 'औंसी प्रतिपदा द्वितीया तृतीया चतुर्थी पञ्चमी षष्ठी सप्तमी अष्टमी नवमी दशमी एकादशी द्वादशी त्रयोदशी चतुर्दशी पूर्णिमा'.split(' '),
};

// Every day the calendar knows. x: place in the list. m, d: Nepali month (0 is Baisakh 2083) and day. a, g: English month (0 is January 2026) and day.
// t: tithi, 1 to 15. waning: the Moon is shrinking. dow: weekday, 0 is Sunday. iso: the English date.
export const DAYS = [];
const months = [new Map(), new Map()]; // Nepali months, English months
let waning = true;
TITHI.forEach((row, r) => [...row].forEach((digit, i) => {
  const x = DAYS.length, date = new Date(Date.UTC(2025, 11, 16 + x)), t = parseInt(digit, 16);
  if (t === 15 || t === 0) waning = t === 15; else if (DAYS.at(-1)?.t === 14 && t <= 2) waning = !waning;
  const day = { x, m: r - 4, d: i + 1, t, waning, iso: date.toISOString().slice(0, 10), dow: date.getUTCDay(), a: (date.getUTCFullYear() - 2026) * 12 + date.getUTCMonth(), g: date.getUTCDate() };
  DAYS.push(day);
  [day.m, day.a].forEach((k, c) => { if (!months[c].has(k)) months[c].set(k, []); months[c].get(k).push(day); });
}));
export const FIRST = DAYS.find((v) => v.iso === '2026-01-01');
export const monthDays = (k, english) => months[+english].get(k); // undefined outside the calendar
export const at = (m, d) => months[0].get(m)[d - 1];
export const today = () => DAYS.find((v) => v.iso === new Date(Date.now() + 345 * 60000).toISOString().slice(0, 10)); // the date in Nepal
export const monthLengths = () => TITHI.slice(4).map((row) => row.length);
export const tithi = ({ t, waning: shrinking }, ne) => (!t || t === 15 ? '' : shrinking ? (ne ? 'कृष्ण ' : 'Krishna ') : ne ? 'शुक्ल ' : 'Shukla ') + NAMES[ne ? 'ne' : 'en'][t];
