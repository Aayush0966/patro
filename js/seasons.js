// The colours and picture of each month: 12 Nepali months, then 12 English ones.
// colors: night (page), light (accent on the picture), base (calendar), fg (text), tone (accent on the calendar), tint (side page).
// The file alias preserves old links. Focus sets the horizontal crop on smaller screens.
const list = [
  ['Baisakh', 'वैशाख', 'Bisket Jatra', 'बिस्केट जात्रा', '321c21 ffc09c fff9f3 462424 a43929 f6d9c8', 'baisakh', 85],
  ['Jestha', 'जेठ', 'Phewa sunset', 'फेवाको सूर्यास्त', '302322 ffd08a fffaf0 44301f 8d4913 f9e1b7', 'jestha', 85],
  ['Asar', 'असार', 'Rice planting', 'धान रोपाइँ', '142d25 d6ed96 f8fbf0 253923 426322 e2ebc4', 'asar', 82],
  ['Shrawan', 'साउन', 'Monsoon mist', 'वर्षाको कुहिरो', '0b2429 a5e6d7 123339 e6faf5 8ce3cc 20484b', 'shrawan', 79],
  ['Bhadra', 'भदौ', 'Gosaikunda pilgrimage', 'गोसाइँकुण्ड यात्रा', '112644 c5dfff f5f9ff 203450 315b91 d6e6fa', 'bhadra', 70],
  ['Ashoj', 'असोज', 'Clear skies over Rara', 'राराको खुला आकाश', '0d3046 ffd482 f6fbfa 15364b 11617c cce9eb', 'ashoj', 78],
  ['Kartik', 'कात्तिक', 'Tihar lights', 'तिहारको झिलिमिली', '15172c ffc477 20233a fff4e1 ffc477 34334b', 'kartik', 72],
  ['Mangsir', 'मंसिर', 'Pokhara peaks', 'पोखराका हिमाल', '162439 ffc19b 21334a fff6ef ffb78f 34465c', 'dusk', 69],
  ['Poush', 'पुष', 'Winter in Mugu', 'मुगुको हिउँद', '102637 ffd7a5 f4f8fc 1c354a 295879 d1e3ee', 'bloom', 72],
  ['Magh', 'माघ', 'Mustard flowers', 'तोरीको फूल', '2a2513 ffda65 fffbed 403114 805100 fae7a9', 'stillwater', 82],
  ['Falgun', 'फागुन', 'Peach blossom', 'आरुको फूल', '37202b ffbfb7 fff7f7 4e2732 98394d f5d9dc', 'falgun', 70],
  ['Chaitra', 'चैत', 'Rhododendron', 'लालीगुराँस', '30191e ffb5a6 fff8f3 482124 a32536 f8d4cf', 'chaitra', 74],
  ['January', 'जनवरी', 'Winter reflections', 'हिउँदको प्रतिबिम्ब', '0a2b3d afe5f2 f4fbfd 143648 17607e d0eaf1', 'january', 86],
  ['February', 'फेब्रुअरी', 'Antu Pond', 'अन्तु पोखरी', '142e28 fde39c fafbf2 24392a 43613a e0ebc9', 'february', 69],
  ['March', 'मार्च', 'Spring orchard', 'वसन्तको बगैँचा', '371f27 ffc2aa fff8f3 4e2830 a53c38 fad9ca', 'march', 75],
  ['April', 'अप्रिल', 'Bhaktapur chariot', 'भक्तपुरको रथ', '301820 ffb581 fff6ee 492329 96332c f6d9c0', 'april', 69],
  ['May', 'मे', 'Lumbini Peace Pagoda', 'लुम्बिनीको शान्ति स्तूप', '35241f ffd6a1 fffaf1 482a1b 93431e f8ddbb', 'may', 86],
  ['June', 'जुन', 'Tea gardens', 'चियाबारी', '102c23 c3e599 f6fbf3 1b3b2c 266042 d8edcd', 'june', 78],
  ['July', 'जुलाई', 'Lotus in bloom', 'फुलेको कमल', '0b2832 ffbfce 11343e f1f9fa ffbccf 214852', 'july', 71],
  ['August', 'अगस्ट', 'Kanyam hills', 'कन्यामका डाँडा', '222c18 ffe083 fbfbed 263515 526214 e6ebba', 'august', 90],
  ['September', 'सेप्टेम्बर', 'Indra Jatra', 'इन्द्रजात्रा', '30201e ffba6e fff8ed 422219 884123 f7d9af', 'september', 66],
  ['October', 'अक्टोबर', 'Annapurna', 'अन्नपूर्ण', '242338 ffbc96 fff7f2 342939 8a4343 f7d9d0', 'october', 68],
  ['November', 'नोभेम्बर', 'Tihar lamps', 'तिहारका दियो', '29171c ffb758 382127 fff5e5 ffb961 502d2a', 'november', 75],
  ['December', 'डिसेम्बर', 'Annapurna south face', 'अन्नपूर्णको दक्षिणी मोहडा', '121d34 ffccce 1c2b46 ecf4ff f5bfd2 30405c', 'december', 83],
];
export const SEASONS = list.map(([en, ne, name, nameNe, colors, file, focus], id) => ({ id, en, ne, name, nameNe, file, focus, slug: en.toLowerCase(), colors: colors.split(' ').map((c) => `#${c}`) }));

// The background picture for a season: its slug, except Poush, which shows
// the Summit picture. The same file the calendar page loads in app.js.
export const monthImage = (s) => `assets/months/${s.slug === 'poush' ? 'summit' : s.slug}.webp`;
