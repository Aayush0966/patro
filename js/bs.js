// The Bikram Sambat calendar: month lengths, conversion to and from AD, and the lunar day.
//
// LENGTHS: one row per year from 2001 to 2090, one digit per month, days minus 29. There is no formula for these:
// they come from the published patro. Two independent open tables (ad-bs-converter, nepali-date-converter) agree on every row.
// TITHI: the lunar day at sunrise in Kathmandu for each day of 2080 to 2090, worked out with astronomy-engine.
// 1 to 15 is the waxing half (15 = Purnima), 16 to 30 the waning half (30 = Aunsi), written in base 36.
export const FIRST = 2001, LAST = 2090;
const LENGTHS = `
223222101011 223321101011 232321110012 132321110102 223222101011 223321101011 232321110012 222322011002 223222101011 223321101011
232321110012 222322011011 223222101011 223321101011 232321110012 222322011011 223222101011 232321101011 232321110102 222322101011
223222101011 232321110011 232321110102 222322101011 223222101011 232321110012 132321110102 223222101011 223231101011 232321110012
132321110102 223222101011 223321101011 232321110012 132322011002 223222101011 223321101011 232321110012 222322011011 223222101011
223321101011 232321110012 222322011011 223222101011 232321101011 232321110012 222322101011 223222101011 232321110011 232321110102
222322101011 223222101011 232321110011 232321110102 223222101011 223231101011 232321110012 132321110102 223222101011 223321101011
232321110012 132322010102 223222101011 223321101011 232321110012 222322011002 223222101011 223321101011 232321110012 222322011011
223222101011 232321101011 232321110012 222322101011 223222101011 232321110011 232321110102 222322101011 223222101011 232321110011
232321110102 223222101011 223222101011 223221110111 232312110111 132321110111 223222110111 123312110111 132321110111 132321110111`.trim().split(/\s+/);
const TITHI_FROM = 2080, TITHI = `
opqrstu123456789abcdefghijklmnpqrstu1234566789abcdefgijklmnopqrstu123456789abcdefghiklmnopqrstu1233456789abcdfghijklnopq
qrstu123456789abcdefhijklmnopqrstuu123456789acdefghijlmmnopqrstu123456789abcdfghijklmnoppqrstu12345689abcdefghijklmnopqq
rsu123456789abdefgghijklmnopqrstu12356789abcdefghijjklmnopqrst123456789abcdefghijkklmnoprstu12456789abcddefghijklmnopqrs
u123456789abcdeffghijklmopqrstu134567889abcdefghijklmnoprstu123456789abbcdefgijklmnopqrst1223456789abcdefghiklmnopqrstu1
234566789abcdfghijklnopqrstuu123456789abcdefhijklmnopqrstu1233456789abdefghiklmnopqqrstu123456789abcdeghijklmnopqrrstu12
345678abcdefghijklmnopqrstu123456789abcefghijkklmnopqrstu12345789abcdefghijkllmnopqrstu23456789abcdefghijklmnopqrstu1235
6789abcdeffghijklmnopqrsu123456789abcdefghijjklmopqrstu13456789abccdefghijklmnoprstu123456789abcdefghijklmnopqrtu1234567
889abcdefghijlmnopqrstu123456789abcdefghijklnopqrstu1233456789abcdefgijklmnopqrstu1234556789abdefghiklmnopqrsstu12345678
9abcdeghijklmnopqrstuu123456789acdefghijllmnopqrstu123456789abcdfghijklmnnopqrstu12345679abcdefghijklmnoopqrstu23456789a
bcdefghijklmnopqrstu12356789abcdefghiijklmnopqrst12345679aabcdefghijklmnopqrstu23456789abcdeffghijklmnopqstu123567889abc
defghijklmnopqrtu123456789abccdefghijkmnopqrstu123456789abcdefghijklmnpqrstu1234566789abcdefgijklmnopqrstu1234567899abde
fghijlmnopqrstu1123456789abcdefhijklmnopqrstu1223456789abdefghiklmnoppqrstu123456789abcdeghijklmnopqqrstu123456789bcdefg
hijklmnopqrstt123456789abcdfghijjklmnopqrstu12346789abcdefghijklmmnopqrsu12345679abcdeffghijklmnopqrstu23456789abcdefghi
jjklmnopqstu12456789abccdefghijklmnopqrsu123456789abcdefgghijklnopqrstu234567889abcdefghijklmnoqrstu123456789aabcdefgijk
lmnopqrstu123456789abcdefghijkmnopqrstu1233456789abcdefhijklmnopqrstu1234456789abcefghijlmnopqrrstu123456789abcdefhijklm
nopqrsttu123456789acdefghijklmnopqrstu123456789abcdfghijklmnnopqrstu12345789abcdefghijklmnopqrstu12345679abcdefghijjklmn
opqrstu13456789abcdefghijklmnnoqrstu12456789abcdefgghijklmnopqrsu123456789abcdefghijkllmopqrstu23456789abbcdefghijklmnop
qstu123456789abcdeefghjklmnopqrstu133456789abcdefghijklmopqrstu1234556789abcdefgijklmnopqrstu1234567789abcefghijlmnopqrs
ttu123456789abcdefhijklmnopqrstu1123456789abdefghiklmnoopqrstu123456789abcdfghijklmnopqrrstu12345689abcdefghijklmnopqrst
u12345678abcdefghijklmnnopqrstu23456789abcdefghijklmnopqrstu12356789abcdefghijjklmnopqrsu12345689abbcdefghijklmnopqrstu1
3456789abcdeefghijklmnopqrtu123456789abcdefghiijlmnopqrstu234567889abcdefghijklmnoqrstu1234567889abcdefghjklmnopqrstu123
456789aabdefghijklnopqrstu1223456789abcdefhijklmnopqrstu1234456789abdefghiklmnopqrsstu123456789abcdfghijklmnopqrstu12234
5679abcdefhijklmnoppqrstu123456789bcdefghijklmnopqrstu123456789abcefghijkklmnopqrstu12356789abcdefghijklmmnopqrsu1234567
9abcdeefghijklmnopqrstu13456789abcdefgghijklmnopqrtu123456789abcdefghijkklmopqrstu13456789aabcdefghijklmnopqstu123456789
abbcdefghijlmnopqrstu123456789abcdefghijklmnpqrstu1234556789abcdefgijklmnopqrstu1234567889acdefghiklmnopqrstu1123456789a
bcdfghijklmnopqrstu123456789abcdefhijklmnopqrsstu123456789acdefghijklmnopqrstu123456789abcefghijklmnoopqrstu12345789abcd
efghijklmnopqrrtu12345678abcdefghhijklmnopqrstu12456789abcdefghijjklmnopqrsu12345689aabcdefghijkllmnpqrstu13456789abcdde
fghijklmnopqrtu123456789abcdeffghijklnopqrstu134566789abcdefghijklmnoqrstu1234567899abcdefgijklmnopqrstu123456789abcdefg
hiklmnopqrstu1234556789abcdfghijkmnopqrsstu123456789abcdefhijklmnopqrstu1223456789acdefghiklmnoppqrstu123456789abcdfghij
klmnopqrrstu12345689abcdefghijklmnopqrstu123456789acdefghijkklmnopqrstu12356789abcdefghijkllmnopqrst12345678abbcdefghijk
lmnopqrstu12456789abcdeffghijklmnopqrsu123456789abcdefghiijklmopqrstu13456789aabcdefghijklmnoprstu123456789abcdeeghijklm
nopqrsu1234566789abcdefghijlmnopqrstu1234567899abcefghijklnopqrstu1223456789abcdefhijklmnopqrstu1234556789abdefghjklmnop
qrsstu123456789abcdfghijklmnopqrstuu12345678abcdefghjklmmnopqrstu123456789abcefghijklmnnopqrstu12345789abcdefghijklmnoop
qrst123456789acdeefghijklmnopqrstu12456789abcdefghhijklmno`.replace(/\s/g, '');

export const MONTHS = {
  en: ['Baisakh', 'Jestha', 'Asar', 'Shrawan', 'Bhadra', 'Ashoj', 'Kartik', 'Mangsir', 'Poush', 'Magh', 'Falgun', 'Chaitra'],
  ne: ['वैशाख', 'जेठ', 'असार', 'साउन', 'भदौ', 'असोज', 'कात्तिक', 'मंसिर', 'पुस', 'माघ', 'फागुन', 'चैत'],
};
export const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const AD_MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const NAMES = ['Pratipada', 'Dwitiya', 'Tritiya', 'Chaturthi', 'Panchami', 'Shashthi', 'Saptami', 'Ashtami', 'Navami', 'Dashami', 'Ekadashi', 'Dwadashi', 'Trayodashi', 'Chaturdashi'];
const DAY = 864e5;

export const monthLength = (y, m) => 29 + +LENGTHS[y - FIRST][m - 1];
export const yearLength = (y) => [...LENGTHS[y - FIRST]].reduce((a, c) => a + 29 + +c, 0);
// First day of each year, as whole days since 1 January 1970. Anchor: 1 Baisakh 2083 was 14 April 2026.
const START = {};
START[2083] = Date.UTC(2026, 3, 14) / DAY;
for (let y = 2084; y <= LAST + 1; y++) START[y] = START[y - 1] + yearLength(y - 1);
for (let y = 2082; y >= FIRST; y--) START[y] = START[y + 1] - yearLength(y);

export const inRange = (y) => y >= FIRST && y <= LAST;
// Position of a date inside its year, from 0.
export const indexOf = (y, m, d) => { let i = d - 1; for (let k = 1; k < m; k++) i += monthLength(y, k); return i; };
// A day number (days since 1970) to everything worth knowing about that day, or null outside the tables.
export function fromNumber(n) {
  if (n < START[FIRST] || n >= START[LAST + 1]) return null;
  let y = FIRST + Math.floor((n - START[FIRST]) / 365.26);
  while (START[y] > n) y--;
  while (START[y + 1] <= n) y++;
  let i = n - START[y], m = 1; const index = i;
  while (i >= monthLength(y, m)) i -= monthLength(y, m++);
  return { n, y, m, d: i + 1, index, ad: new Date(n * DAY), weekday: ((n + 4) % 7 + 7) % 7, tithi: tithi(n) };
}
export const toNumber = (y, m, d) => START[y] + indexOf(y, m, d);
export const fromBS = (y, m, d) => fromNumber(toNumber(y, m, d));
export const fromAD = (y, m, d) => fromNumber(Date.UTC(y, m - 1, d) / DAY);
function tithi(n) { const i = n - START[TITHI_FROM]; return i >= 0 && i < TITHI.length ? parseInt(TITHI[i], 36) : 0; }
// Today in Nepal (UTC+05:45), wherever the reader is.
export const today = () => fromNumber(Math.floor((Date.now() + 5.75 * 36e5) / DAY));

export const digits = (n) => String(n).replace(/[0-9]/g, (c) => '०१२३४५६७८९'[c]);
export const bsText = (x, year = true) => `${x.d} ${MONTHS.en[x.m - 1]}${year ? ` ${x.y}` : ''}`;
export const adText = (x, year = true) => `${x.ad.getUTCDate()} ${AD_MONTHS[x.ad.getUTCMonth()]}${year ? ` ${x.ad.getUTCFullYear()}` : ''}`;
export const adMonth = (x) => AD_MONTHS[x.ad.getUTCMonth()];
export function tithiText(t) {
  if (!t) return '';
  if (t === 15) return 'Purnima, full Moon';
  if (t === 30) return 'Aunsi, new Moon';
  return `${NAMES[(t - 1) % 15]}, ${t < 15 ? 'waxing' : 'waning'} Moon`;
}
