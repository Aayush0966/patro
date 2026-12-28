// Bikram Sambat 2083, as data. All three designs read from this file.
//
// Month lengths: official 2083 table (31+31+32+31+31+31+30+29+30+29+30+30 = 365).
// TITHI and MOON are computed with astronomy-engine for Kathmandu (27.7172 N, 85.3240 E):
//   TITHI[i]  lunar day at sunrise, 1-30 (15 = Purnima, 30 = Aunsi)
//   MOON[i]   how much of the Moon is lit at 7 pm, 0-100
// Festival dates follow those tithis. Where the official patro differs, the official patro wins.

export const YEAR = 2083;
export const LENGTHS = [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30];
export const DAYS = 365;
const START_UTC = Date.UTC(2026, 3, 14); // 1 Baisakh 2083 = 14 April 2026

export const MONTHS = {
  en: ['Baisakh', 'Jestha', 'Asar', 'Shrawan', 'Bhadra', 'Ashoj', 'Kartik', 'Mangsir', 'Poush', 'Magh', 'Falgun', 'Chaitra'],
  ne: ['वैशाख', 'जेठ', 'असार', 'साउन', 'भदौ', 'असोज', 'कात्तिक', 'मंसिर', 'पुस', 'माघ', 'फागुन', 'चैत'],
};
export const WEEKDAYS = {
  en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  ne: ['आइतबार', 'सोमबार', 'मंगलबार', 'बुधबार', 'बिहीबार', 'शुक्रबार', 'शनिबार'],
};
const TITHI_NAMES = {
  en: ['Pratipada', 'Dwitiya', 'Tritiya', 'Chaturthi', 'Panchami', 'Shashthi', 'Saptami', 'Ashtami', 'Navami', 'Dashami', 'Ekadashi', 'Dwadashi', 'Trayodashi', 'Chaturdashi'],
  ne: ['प्रतिपदा', 'द्वितीया', 'तृतीया', 'चतुर्थी', 'पञ्चमी', 'षष्ठी', 'सप्तमी', 'अष्टमी', 'नवमी', 'दशमी', 'एकादशी', 'द्वादशी', 'त्रयोदशी', 'चतुर्दशी'],
};

export const TITHI = [
  27,28,29,30,1,2,3,5,6,7,8,9,10,11,12,13,14,15,16,17,18,18,19,20,21,22,23,24,25,26,27,
  28,29,1,2,3,4,5,6,7,9,10,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,
  30,2,3,4,5,6,7,8,9,10,11,12,13,14,15,15,16,17,18,19,20,21,22,23,24,25,26,28,29,30,1,
  2,3,5,6,7,8,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,29,30,1,2,3,
  4,5,6,7,8,9,10,11,12,12,13,14,15,16,17,18,19,20,22,23,24,25,26,27,28,29,30,1,2,3,4,
  5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,25,26,27,28,29,30,1,2,3,4,5,6,
  6,7,8,9,10,11,12,13,14,15,16,18,19,20,21,22,23,24,25,26,27,28,29,30,1,2,3,4,5,6,7,
  8,9,9,10,11,13,14,15,16,17,18,19,21,22,23,24,25,26,27,28,29,30,1,1,2,3,4,5,6,7,8,
  9,10,11,12,13,14,15,17,18,19,20,21,22,23,24,25,26,27,28,29,30,1,2,2,3,4,5,6,7,8,9,
  10,11,13,14,15,16,17,18,20,21,22,23,24,25,25,26,27,28,29,30,1,2,3,4,5,6,7,8,9,10,11,
  12,13,14,16,17,18,19,20,21,22,23,24,25,26,26,27,28,29,30,1,2,3,4,5,6,7,8,9,11,12,13,
  14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,29,1,2,3,4,5,6,7,
];
export const MOON = [
  11,5,1,0,2,6,13,22,33,44,55,66,75,84,90,95,99,100,99,97,93,87,80,72,63,53,43,33,23,15,8,
  2,0,1,5,11,19,29,40,51,61,71,80,87,93,97,99,100,99,96,91,85,77,69,59,49,38,28,18,10,4,1,
  0,3,9,16,26,36,46,57,66,75,83,90,95,98,100,100,98,94,89,82,73,63,53,42,31,21,12,5,1,0,2,
  6,13,22,31,41,51,61,70,78,86,92,96,99,100,99,96,92,85,77,67,56,45,34,23,14,7,2,0,1,4,10,
  17,26,35,45,54,64,72,81,88,93,97,100,100,98,94,88,79,70,59,47,36,25,16,8,3,0,0,2,7,13,20,
  29,38,47,57,66,75,83,89,95,98,100,99,96,90,82,72,62,50,39,28,19,11,5,1,0,1,4,8,15,22,30,
  39,49,58,68,77,85,92,97,99,100,97,92,85,75,65,53,42,32,22,14,8,3,1,0,2,5,10,16,23,32,41,
  51,60,70,79,87,94,98,100,99,94,88,79,69,58,47,36,27,18,11,6,2,0,0,2,6,11,17,25,34,43,53,
  64,74,83,91,97,100,100,97,91,83,73,63,53,42,32,23,16,9,5,1,0,0,3,6,12,19,27,36,47,57,68,
  78,87,94,99,100,98,94,87,79,69,59,49,39,30,22,14,8,4,1,0,1,3,8,14,22,31,41,52,64,74,84,
  92,97,100,100,97,91,84,76,66,57,47,37,28,20,13,8,3,1,0,1,5,10,18,27,37,48,60,71,81,89,95,
  99,100,98,95,89,82,73,64,55,45,36,27,19,12,6,2,0,0,3,8,15,24,34,45,
];

// PHASE[i]: the Moon's angle from the Sun at 7 pm in degrees. 0 new, 90 first quarter, 180 full.
export const PHASE = [
  321,334,347,1,15,29,43,56,70,83,96,108,120,132,144,155,167,178,189,200,211,222,233,244,255,266,
  278,290,302,315,328,342,356,10,25,39,52,66,79,91,103,115,126,138,149,160,171,182,193,204,215,226,
  237,248,260,272,284,297,310,323,338,352,6,20,34,48,61,74,86,97,109,120,131,142,153,164,175,186,
  197,208,219,231,243,254,267,279,292,306,320,334,348,2,16,30,43,55,68,79,91,102,113,124,135,146,
  157,168,179,191,202,214,226,238,250,263,276,289,303,316,330,344,358,11,24,37,49,61,72,84,95,106,
  117,128,139,150,161,173,184,196,209,221,234,247,260,273,286,300,313,326,339,352,5,18,30,42,53,65,
  76,87,97,108,119,131,142,154,166,178,191,204,217,230,243,257,270,283,296,309,322,334,347,359,11,22,
  34,45,56,67,78,89,100,111,122,134,146,159,172,185,199,212,226,240,253,266,279,292,304,316,328,340,
  351,3,14,25,36,47,58,69,80,91,102,114,126,138,152,165,179,193,207,221,235,248,261,274,286,298,
  310,321,332,344,355,6,17,27,38,49,60,71,82,94,106,118,131,145,159,173,187,201,215,229,242,255,
  267,279,291,302,313,324,335,346,357,8,18,29,40,51,63,74,86,99,111,125,138,152,166,181,195,208,
  222,235,247,259,271,282,294,305,315,326,337,348,359,10,21,32,44,56,68,80,93,106,119,133,146,160,
  174,188,201,214,227,239,251,263,274,285,295,306,317,328,339,350,2,14,25,38,50,63,75,88,101,115,
  128,141,155,168,181,194,207,219,231,242,254,265,276,286,297,308,319,331,343,355,7,20,32,45,58,72,
  85,
];

// month (1-12), day, names; row staggers neighbouring labels so their lines never cross a name
export const FESTIVALS = [
  { m: 1, d: 1, en: 'New Year', ne: 'नयाँ वर्ष' },
  { m: 1, d: 18, en: 'Buddha Jayanti', ne: 'बुद्ध जयन्ती' },
  { m: 5, d: 12, en: 'Janai Purnima', ne: 'जनै पूर्णिमा' },
  { m: 5, d: 29, en: 'Teej', ne: 'तीज' },
  { m: 6, d: 25, en: 'Ghatasthapana', ne: 'घटस्थापना', row: 0 },
  { m: 7, d: 4, en: 'Vijaya Dashami', ne: 'विजया दशमी', row: 1 },
  { m: 7, d: 22, en: 'Laxmi Puja', ne: 'लक्ष्मी पूजा', row: 1 },
  { m: 7, d: 25, en: 'Bhai Tika', ne: 'भाइटीका', row: 2 },
  { m: 7, d: 29, en: 'Chhath', ne: 'छठ', row: 3 },
  { m: 9, d: 9, en: 'Yomari Punhi', ne: 'योमरी पुन्ही' },
  { m: 10, d: 1, en: 'Maghe Sankranti', ne: 'माघे संक्रान्ति' },
  { m: 11, d: 22, en: 'Maha Shivaratri', ne: 'महाशिवरात्रि' },
  { m: 12, d: 7, en: 'Holi', ne: 'होली' },
];

const OFFSETS = LENGTHS.map((_, i) => LENGTHS.slice(0, i).reduce((a, b) => a + b, 0));
export const indexOf = (m, d) => OFFSETS[m - 1] + d - 1;
FESTIVALS.forEach((f) => { f.i = indexOf(f.m, f.d); });

export const neDigits = (n) => String(n).replace(/[0-9]/g, (c) => '०१२३४५६७८९'[c]);

// Everything worth saying about day i (0-364) of the year.
export function day(i) {
  let m = 11;
  while (OFFSETS[m] > i) m--;
  const ad = new Date(START_UTC + i * 864e5);
  return { i, m: m + 1, d: i - OFFSETS[m] + 1, ad, weekday: ad.getUTCDay(), tithi: TITHI[i], moon: MOON[i], festival: FESTIVALS.find((f) => f.i === i) };
}

// Today in Kathmandu (UTC+05:45), wherever the reader is. inYear is false once 2083 is over.
export function today(now = Date.now()) {
  const i = Math.floor((now + 5.75 * 36e5 - START_UTC) / 864e5);
  const inYear = i >= 0 && i < DAYS;
  return { ...day(inYear ? i : 0), inYear };
}

const AD_MONTHS = {
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  ne: ['जनवरी', 'फेब्रुअरी', 'मार्च', 'अप्रिल', 'मे', 'जुन', 'जुलाई', 'अगस्ट', 'सेप्टेम्बर', 'अक्टोबर', 'नोभेम्बर', 'डिसेम्बर'],
};
export const bsText = (x, lang) => (lang === 'ne' ? `${neDigits(x.d)} ${MONTHS.ne[x.m - 1]} ${neDigits(YEAR)}` : `${x.d} ${MONTHS.en[x.m - 1]} ${YEAR}`);
export const adText = (x, lang) => {
  const d = x.ad.getUTCDate(), mo = AD_MONTHS[lang][x.ad.getUTCMonth()], y = x.ad.getUTCFullYear();
  return lang === 'ne' ? `${neDigits(d)} ${mo} ${neDigits(y)}` : `${d} ${mo} ${y}`;
};
export function tithiText(x, lang) {
  const t = x.tithi;
  if (t === 15) return lang === 'ne' ? 'पूर्णिमा' : 'Purnima, full Moon';
  if (t === 30) return lang === 'ne' ? 'औंसी' : 'Aunsi, new Moon';
  const name = TITHI_NAMES[lang][(t - 1) % 15];
  if (lang === 'ne') return `${t < 15 ? 'शुक्ल' : 'कृष्ण'} ${name}`;
  return `${name}, ${t < 15 ? 'waxing' : 'waning'} Moon`;
}

// Nepali / English. Elements carry data-ne; their English is what the HTML ships with.
export function setupLanguage(onChange) {
  const button = document.querySelector('[data-lang-toggle]');
  const items = [...document.querySelectorAll('[data-ne]')].map((el) => ({ el, en: el.textContent.trim(), ne: el.dataset.ne }));
  let lang = 'en';
  try { lang = localStorage.getItem('patro-lang') === 'ne' ? 'ne' : 'en'; } catch {}
  const apply = () => {
    document.documentElement.lang = lang;
    items.forEach(({ el, en, ne }) => { el.textContent = lang === 'ne' ? ne : en; });
    button.textContent = lang === 'ne' ? 'English' : 'नेपाली';
    button.lang = lang === 'ne' ? 'en' : 'ne';
    onChange(lang);
  };
  button.addEventListener('click', () => {
    lang = lang === 'ne' ? 'en' : 'ne';
    try { localStorage.setItem('patro-lang', lang); } catch {}
    apply();
  });
  apply();
  return () => lang;
}
