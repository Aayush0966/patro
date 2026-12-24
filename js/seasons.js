// The colours and picture of each month: 12 Nepali months, then 12 English ones.
// colors: night (page), light (accent on the picture), base (calendar), fg (text), tone (accent on the calendar), tint (side page).
const list = [
  ['Baisakh', 'वैशाख', 'Rhododendron', 'लालीगुराँस', '301013 ffbba4 fff9f0 4b1d18 b8332f ffd9c2', 'baisakh'],
  ['Jestha', 'जेठ', 'River gold', 'सुनौलो नदी', '2d1b09 f8cf79 fff9eb 47300e 90500f fbe3ac', 'jestha'],
  ['Asar', 'असार', 'Rice terraces', 'धानका गरा', '122518 c7e895 f7fbef 213c24 396723 dcecbf', 'asar'],
  ['Shrawan', 'साउन', 'Monsoon falls', 'वर्षाको झरना', '061d21 8bebce 102e31 e6fff9 86dfcb 194545', 'shrawan'],
  ['Bhadra', 'भदौ', 'Blue poppies', 'नीलो फूल', '101d39 becaff f5f8ff 192f55 465ca2 d6e3ff', 'bhadra'],
  ['Ashoj', 'असोज', 'Kite season', 'चङ्गाको मौसम', '102440 ffca89 fff9ee 253858 2a528c ffdfb6', 'ashoj'],
  ['Kartik', 'कात्तिक', 'Lamplight', 'दीपमाला', '170f1d ffc575 251b2a fff2dc ffbc64 42263a', 'kartik'],
  ['Mangsir', 'मंसिर', 'Afterglow', 'सन्ध्याको आभा', '0e172c ffd0a8 18253b fff4eb f5b598 2f374e', 'dusk'],
  ['Poush', 'पुष', 'Bloom', 'फूलको बगैँचा', '230f18 ffc2c5 fffaf5 42182a b62048 ffdbdc', 'bloom'],
  ['Magh', 'माघ', 'Stillwater', 'शान्त ताल', '071f2a 93e3ee 0e3039 e6faf9 8be0dd 1a4552', 'stillwater'],
  ['Falgun', 'फागुन', 'Holi skies', 'रङ्गीन आकाश', '2c0c25 f6acdf fff6fa 4f193b 9b2165 f6cce7', 'falgun'],
  ['Chaitra', 'चैत', 'Magnolia', 'चाँप', '321712 ffc8a2 fff9f0 502a20 973f23 f6d6bf', 'chaitra'],
  ['January', 'जनवरी', 'Silver pines', 'हिउँले ढाकेको वन', '0e2133 c2e2ff f1f7fc 1e3850 275e84 cfe3f4', 'january'],
  ['February', 'फेब्रुअरी', 'Mustard fields', 'तोरीबारी', '281f07 ffdf86 fffcef 46370b 815a00 ffe69e', 'february'],
  ['March', 'मार्च', 'Peach orchard', 'आरुबारी', '35151c ffbba9 fff6f3 53242c b63b4e ffd1c7', 'march'],
  ['April', 'अप्रिल', 'Jacaranda', 'जाकारान्डा', '221a38 d1baff faf6ff 342452 69469a e5d5fa', 'april'],
  ['May', 'मे', 'Silk cotton', 'सिमल', '30100b ffaa74 fff6eb 501e11 ac381a ffcda8', 'may'],
  ['June', 'जुन', 'Bamboo mist', 'बाँसघारी', '09271c a8e5b6 f5fff8 163d31 146447 bfe8d1', 'june'],
  ['July', 'जुलाई', 'Lotus rain', 'वर्षा र कमल', '051d2d 95ebff 0b2c42 e3f7ff 7adaf2 144760', 'july'],
  ['August', 'अगस्ट', 'Wildflower hills', 'लेकका फूल', '211630 d8c3f7 faf8ff 3f275c 77448c ead6f2', 'august'],
  ['September', 'सेप्टेम्बर', 'Amber harvest', 'सुनौलो बाली', '292008 ffd679 fff9eb 3f3215 84601a efd89e', 'september'],
  ['October', 'अक्टोबर', 'Annapurna dawn', 'अन्नपूर्णको बिहान', '1d2032 ffc291 fff6ef 362c41 94452a ffcfaf', 'october'],
  ['November', 'नोभेम्बर', 'Marigold nights', 'सयपत्रीको रात', '271010 ffb44b 351f1e fff3e5 ffb955 55312a', 'november'],
  ['December', 'डिसेम्बर', 'Frosted lake', 'हिउँताल', '141b34 ffcedd 202e4c eff2ff f4bbd3 394464', 'december'],
];
export const SEASONS = list.map(([en, ne, name, nameNe, colors, file], id) => ({ id, en, ne, name, nameNe, file, slug: en.toLowerCase(), colors: colors.split(' ').map((c) => `#${c}`) }));
