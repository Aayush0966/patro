// The colours and picture of each month: 12 Nepali months, then 12 English ones.
// colors: night (page), light (accent on the picture), base (calendar), fg (text), tone (accent on the calendar), tint (side page).
// Keep legacy month links separate from the photo and its vertical focus (%).
const list = [
  ['Baisakh', 'वैशाख', 'Bisket Jatra', 'बिस्केट जात्रा', '301013 ffbba4 fff9f0 4b1d18 b8332f ffd9c2', 'baisakh', 'bisket', 55],
  ['Jestha', 'जेठ', 'Phewa sunset', 'फेवाको सूर्यास्त', '2d1b09 f8cf79 fff9eb 47300e 90500f fbe3ac', 'jestha', 'phewa', 50],
  ['Asar', 'असार', 'Rice planting', 'धान रोपाइँ', '122518 c7e895 f7fbef 213c24 396723 dcecbf', 'asar', 'ropai', 61],
  ['Shrawan', 'साउन', 'Monsoon mist', 'वर्षाको कुहिरो', '061d21 8bebce 102e31 e6fff9 86dfcb 194545', 'shrawan', 'mist', 45],
  ['Bhadra', 'भदौ', 'Gosaikunda pilgrimage', 'गोसाइँकुण्ड यात्रा', '101d39 becaff f5f8ff 192f55 465ca2 d6e3ff', 'bhadra', 'pilgrimage', 65],
  ['Ashoj', 'असोज', 'Clear skies over Rara', 'राराको खुला आकाश', '102440 ffca89 fff9ee 253858 2a528c ffdfb6', 'ashoj', 'rara', 57],
  ['Kartik', 'कात्तिक', 'Tihar lights', 'तिहारको झिलिमिली', '170f1d ffc575 251b2a fff2dc ffbc64 42263a', 'kartik', 'kathmandu', 58],
  ['Mangsir', 'मंसिर', 'Pokhara peaks', 'पोखराका हिमाल', '0e172c ffd0a8 18253b fff4eb f5b598 2f374e', 'dusk', 'pokhara', 49],
  ['Poush', 'पुष', 'Winter in Mugu', 'मुगुको हिउँद', '102237 cae6ff f8fbff 203553 305980 d5e6ff', 'bloom', 'snow', 45],
  ['Magh', 'माघ', 'Mustard flowers', 'तोरीको फूल', '271e0b ffd873 fff9e8 483012 855016 f6dfa3', 'stillwater', 'mustard', 40],
  ['Falgun', 'फागुन', 'Peach blossom', 'आरुको फूल', '2c0c25 f6acdf fff6fa 4f193b 9b2165 f6cce7', 'falgun', 'blossom', 47],
  ['Chaitra', 'चैत', 'Rhododendron', 'लालीगुराँस', '310f16 ffafa9 fff8ef 481c20 a52539 ffd5cb', 'chaitra', 'gurans', 60],
  ['January', 'जनवरी', 'Winter reflections', 'हिउँदको प्रतिबिम्ब', '0e2133 c2e2ff f1f7fc 1e3850 275e84 cfe3f4', 'january', 'frost', 52],
  ['February', 'फेब्रुअरी', 'Antu Pond', 'अन्तु पोखरी', '102136 f7d88f f6faef 2a341c 516424 e9edbe', 'february', 'antu', 53],
  ['March', 'मार्च', 'Spring orchard', 'वसन्तको बगैँचा', '35151c ffbba9 fff6f3 53242c b63b4e ffd1c7', 'march', 'orchard', 44],
  ['April', 'अप्रिल', 'Bhaktapur chariot', 'भक्तपुरको रथ', '2e1019 ffcc8c fff5e7 48152a 902736 f8d3b5', 'april', 'chariot', 36],
  ['May', 'मे', 'Lumbini Peace Pagoda', 'लुम्बिनीको शान्ति स्तूप', '30100b ffaa74 fff6eb 501e11 ac381a ffcda8', 'may', 'lumbini', 40],
  ['June', 'जुन', 'Tea gardens', 'चियाबारी', '09271c a8e5b6 f5fff8 163d31 146447 bfe8d1', 'june', 'ilam', 55],
  ['July', 'जुलाई', 'Lotus in bloom', 'फुलेको कमल', '0b2423 ffcedc 102d2e fff6f3 ffb5ca 204746', 'july', 'lotus', 53],
  ['August', 'अगस्ट', 'Kanyam hills', 'कन्यामका डाँडा', '15270c d8f699 f9fbef 303f16 496817 e4edbd', 'august', 'kanyam', 53],
  ['September', 'सेप्टेम्बर', 'Indra Jatra', 'इन्द्रजात्रा', '292008 ffd679 fff9eb 3f3215 84601a efd89e', 'september', 'jatra', 56],
  ['October', 'अक्टोबर', 'Annapurna', 'अन्नपूर्ण', '1d2032 ffc291 fff6ef 362c41 94452a ffcfaf', 'october', 'annapurna', 42],
  ['November', 'नोभेम्बर', 'Tihar lamps', 'तिहारका दियो', '271010 ffb44b 351f1e fff3e5 ffb955 55312a', 'november', 'lamps', 56],
  ['December', 'डिसेम्बर', 'Annapurna south face', 'अन्नपूर्णको दक्षिणी मोहडा', '141b34 ffcedd 202e4c eff2ff f4bbd3 394464', 'december', 'south-face', 46],
];
export const SEASONS = list.map(([en, ne, name, nameNe, colors, file, photo, focus], id) => ({ id, en, ne, name, nameNe, file, photo, focus, slug: en.toLowerCase(), colors: colors.split(' ').map((c) => `#${c}`) }));
