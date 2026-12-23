// Who keeps each festival and where, for the story of a day. The map lights up the districts named here.
// t: short Nepali name for the title. who, where: the text. on: districts on the map ('all' for the whole country). also: a second group in another colour.
// spots: [name, longitude, latitude, side of the label]. big: shown in the list of festivals.
const VALLEY = ['Kathmandu', 'Lalitpur', 'Bhaktapur'];
const MADHESH = ['Saptari', 'Siraha', 'Dhanusa', 'Mahottari', 'Sarlahi', 'Rautahat', 'Bara', 'Parsa'];
const WEST_TERAI = ['Dang', 'Banke', 'Bardiya', 'Kailali', 'Kanchanpur'];
export const TERAI = ['Jhapa', 'Morang', 'Sunsari', ...MADHESH, 'Chitwan', 'Nawalpur', 'Parasi', 'Rupandehi', 'Kapilvastu', ...WEST_TERAI];
const FAR_WEST = ['Darchula', 'Baitadi', 'Dadeldhura', 'Doti', 'Achham', 'Bajhang', 'Bajura'];
const KIRAT = ['Khotang', 'Bhojpur', 'Sankhuwasabha', 'Dhankuta', 'Tehrathum', 'Panchthar', 'Taplejung', 'Ilam', 'Udayapur', 'Okhaldhunga', 'Solukhumbu'];
const NEWAR = [...VALLEY, 'Kavrepalanchowk'];
const HIGH = ['Humla', 'Mugu', 'Dolpa', 'Mustang', 'Manang'];
const KTM = (name, side) => [name, 85.32, 27.71, side], PASHUPATI = KTM('Pashupatinath');

const DASHAIN = { group: 'dashain', on: 'all', spots: [KTM('Taleju, Kathmandu', 'left'), ['Gorkha', 84.63, 28.0, 'left']],
  who: 'Hindu families in every part of Nepal, and many of their neighbours. Some Kirat, Buddhist and other communities choose not to keep it.',
  where: 'The whole country. Cities empty as people travel to the village they come from. Fulpati is brought from Gorkha to the old palace in Kathmandu.' };
const TIHAR = { group: 'tihar', on: 'all', spots: [KTM('Kathmandu Valley')],
  who: 'Hindu families across Nepal. Newars call it Swanti and add Mha Puja, which is also their new year.',
  where: 'The whole country, and brightest after dark. In the Terai many families call the night of lamps Diyari.' };

export const PLACES = {
  'new-year': { big: true, t: 'नयाँ वर्ष', on: ['Bhaktapur'], spots: [['Bhaktapur', 85.43, 27.67]], who: 'The whole country counts the new year. Bisket Jatra belongs to the Newars of Bhaktapur.', where: 'Bhaktapur for the chariot. In Thimi, next door, people carry palanquins through clouds of orange powder.' },
  'mothers-day': { t: 'आमाको मुख हेर्ने दिन', on: 'all', spots: [['Mata Tirtha', 85.22, 27.68, 'left']], who: 'Sons and daughters all over Nepal.', where: 'At home. Those who have lost their mother go to the pond at Mata Tirtha, on the edge of the Kathmandu Valley.' },
  'buddha-jayanti': { big: true, t: 'बुद्ध जयन्ती', on: ['Rupandehi', 'Kathmandu'], spots: [['Lumbini', 83.28, 27.47, 'top'], KTM('Swayambhu and Boudha')], who: 'Buddhists first of all: Newar, Tamang, Sherpa, Gurung and Tibetan families. Many Hindus join them.', where: 'Lumbini, where he was born, and the great stupas of Kathmandu.' },
  ubhauli: { big: true, t: 'उभौली', on: KIRAT, spots: [['Khotang', 86.8, 27.2, 'left']], who: 'Kirat communities: Rai, Limbu, Yakkha and Sunuwar.', where: 'The hills of eastern Nepal. In Kathmandu, Kirat people dance sakela together in the open.' },
  'sithi-nakha': { t: 'सिठी नखः', on: VALLEY, spots: [KTM('Kathmandu Valley')], who: 'Newars.', where: 'The old towns of the Kathmandu Valley.' },
  'asar-15': { big: true, t: 'असार १५', on: 'rice', spots: [], who: 'Farming families of every community.', where: 'Wherever rice grows, from the plains of the Terai to the terraces of the hills. Only the high mountains are too cold for it.' },
  'shrawan-mondays': { t: 'साउने सोमबार', on: 'all', spots: [PASHUPATI], who: 'Hindus, above all women.', where: 'Shiva temples everywhere. The longest queues are at Pashupatinath.' },
  harishayani: { on: 'all', spots: [], who: 'Hindu families, above all those who follow Vishnu.', where: 'In courtyards all over the country.' },
  'guru-purnima': { on: 'all', spots: [], who: 'Students and teachers of every community.', where: 'Schools and homes all over the country.' },
  gathemangal: { t: 'गठेमंगल', on: VALLEY, spots: [KTM('Kathmandu Valley')], who: 'Newars.', where: 'Street crossings in the old towns of the Kathmandu Valley.' },
  'nag-panchami': { t: 'नाग पञ्चमी', on: VALLEY, spots: [['Taudaha', 85.28, 27.65, 'left']], who: 'Hindu and Newar families.', where: 'On front doors all over the hills. In Kathmandu people also visit Taudaha and Nagpokhari.' },
  'janai-purnima': { big: true, t: 'जनै पूर्णिमा', on: ['Rasuwa', 'Lalitpur'], spots: [['Gosaikunda', 85.41, 28.08, 'top'], ['Kumbheshwar, Patan', 85.32, 27.67]], who: 'Brahmin and Chhetri men change the thread. Newars cook kwati. Families in the Terai tie rakhi. Tamang shamans walk to the holy lakes.', where: 'Everywhere, with great crowds at Gosaikunda in Rasuwa and at the Kumbheshwar temple in Patan.' },
  'gai-jatra': { big: true, t: 'गाईजात्रा', on: NEWAR, spots: [KTM('Kathmandu, Patan, Bhaktapur', 'left')], who: 'Newars, in memory of family who died during the year.', where: 'The old cities of the Kathmandu Valley, and Newar towns such as Banepa. Each city has its own way: Bhaktapur dances with sticks.' },
  janmashtami: { big: true, t: 'कृष्ण जन्माष्टमी', on: 'all', spots: [['Krishna Mandir, Patan', 85.32, 27.67]], who: 'Hindus, above all those who follow Vishnu and Krishna.', where: 'Krishna temples all over the country. The heart of it is Patan Durbar Square.' },
  gaura: { big: true, t: 'गौरा पर्व', on: FAR_WEST, spots: [['Doti', 80.93, 29.26]], who: 'Hindu families of the far west. Married women fast and lead the worship, and everyone joins the deuda.', where: 'Darchula, Baitadi, Dadeldhura, Doti, Achham, Bajhang and Bajura, and wherever people from there have moved.' },
  'fathers-day': { t: 'बुबाको मुख हेर्ने दिन', on: 'all', spots: [['Gokarna', 85.39, 27.74]], who: 'Sons and daughters all over Nepal.', where: 'At home. Those who have lost their father go to the temple at Gokarna, by the Bagmati.' },
  teej: { big: true, t: 'तीज', on: 'all', spots: [PASHUPATI], who: 'Hindu women. It began with Brahmin and Chhetri families, and today women of many communities dance together. Maithil women keep it in their own way.', where: 'The whole country. Pashupatinath turns red with the saris of the women who come to pray.' },
  'rishi-panchami': { on: 'all', spots: [], who: 'Hindu women.', where: 'Rivers and ponds all over the country.' },
  'indra-jatra': { big: true, t: 'इन्द्रजात्रा', on: ['Kathmandu'], spots: [KTM('Basantapur')], who: 'The Newars of Kathmandu, Hindu and Buddhist.', where: 'The old city of Kathmandu, around Basantapur and Hanuman Dhoka. Offices in the valley close for the day.' },
  jitiya: { t: 'जितिया', on: TERAI, spots: [], who: 'Tharu, Maithil and Bhojpuri mothers.', where: 'The Terai, from Jhapa in the east to Kanchanpur in the west.' },
  ghatasthapana: { ...DASHAIN, t: 'घटस्थापना' }, fulpati: { ...DASHAIN, t: 'फूलपाती' }, 'maha-ashtami': { ...DASHAIN, t: 'महाअष्टमी' }, 'maha-navami': { ...DASHAIN, t: 'महानवमी' }, 'vijaya-dashami': { ...DASHAIN, t: 'विजया दशमी' }, kojagrat: { ...DASHAIN, t: 'कोजाग्रत' },
  'kag-tihar': { ...TIHAR, t: 'काग तिहार' }, 'kukur-tihar': { ...TIHAR, t: 'कुकुर तिहार' }, 'laxmi-puja': { ...TIHAR, t: 'लक्ष्मी पूजा' }, 'mha-puja': { ...TIHAR, t: 'म्ह पूजा' }, 'bhai-tika': { ...TIHAR, t: 'भाइटीका' },
  chhath: { big: true, t: 'छठ', on: TERAI, spots: [['Janakpur', 85.92, 26.73], ['Birgunj', 84.88, 27.01, 'left'], KTM('Kathmandu', 'top')], who: 'Maithil, Bhojpuri, Bajjika and Awadhi speaking families, and Tharu families too. Every year more people from the hills join in.', where: 'Ponds and rivers all along the Terai. Janakpur and Birgunj draw the largest crowds, and in Kathmandu people stand by the Bagmati.' },
  'bala-chaturdashi': { on: ['Kathmandu'], spots: [PASHUPATI], who: 'Hindu families who lost someone in the past year.', where: 'Pashupatinath, and other Shiva temples in the country.' },
  'vivah-panchami': { big: true, t: 'विवाह पञ्चमी', on: ['Dhanusa'], spots: [['Janakpur', 85.92, 26.73]], who: 'Maithil families, with pilgrims from all over Nepal and India.', where: 'Janakpur, in Dhanusha. It was the capital of old Mithila.' },
  'yomari-punhi': { big: true, t: 'योमरी पुन्ही', on: NEWAR, spots: [KTM('Kathmandu Valley')], who: 'Newars.', where: 'The Kathmandu Valley and Newar towns around the country.' },
  udhauli: { big: true, t: 'उधौली', on: KIRAT, spots: [['Khotang', 86.8, 27.2, 'left']], who: 'Kirat communities: Rai, Limbu, Yakkha and Sunuwar. For Limbu people it is Chasok Tangnam, their most important festival.', where: 'The hills of eastern Nepal, and Kathmandu, where many Kirat families live now.' },
  christmas: { t: 'क्रिसमस', on: 'all', spots: [], who: 'Christians of many communities.', where: 'Churches all over the country.' },
  'tamu-lhosar': { big: true, t: 'तमु ल्होसार', on: ['Kaski', 'Lamjung', 'Gorkha', 'Manang', 'Tanahu', 'Syangja', 'Parbat'], spots: [['Pokhara', 83.98, 28.21], KTM('Tundikhel', 'right')], who: 'Gurungs, who call themselves Tamu.', where: 'The hills below the Annapurnas, Pokhara, and Tundikhel in Kathmandu.' },
  'maghe-sankranti': { big: true, t: 'माघे संक्रान्ति', on: [...WEST_TERAI, 'Kapilvastu', 'Rupandehi', 'Parasi'], spots: [['Devghat', 84.43, 27.74], ['Tharu villages', 81.5, 28.2, 'top']], who: 'Almost everyone. For the Tharu this is Maghi, their new year, and it is one of the great festivals of the Magars. Newars call it Ghyah Chaku Sanhu.', where: 'All of Nepal. Maghi is biggest in the Tharu villages of the western Terai. Pilgrims bathe at Devghat, where the Kaligandaki and the Trishuli meet.' },
  swasthani: { on: ['Kathmandu'], spots: [['Sankhu', 85.46, 27.73]], who: 'Hindu and Newar families.', where: 'At home every evening. At Sankhu, east of Kathmandu, a month-long fair is held by the Shali river.' },
  'sonam-lhosar': { big: true, t: 'सोनाम ल्होसार', on: ['Rasuwa', 'Nuwakot', 'Dhading', 'Sindhupalchok', 'Kavrepalanchowk', 'Makwanpur', 'Ramechhap', 'Dolakha', 'Sindhuli', 'Lalitpur'], spots: [KTM('Tundikhel', 'left')], who: 'Tamangs and Hyolmos.', where: 'The hills around the Kathmandu Valley, and Tundikhel in the middle of the city.' },
  'saraswati-puja': { big: true, t: 'सरस्वती पूजा', on: 'all', spots: [KTM('Swayambhu')], who: 'Students, teachers and musicians of every community, Hindu and Buddhist.', where: 'Schools all over the country. In the Terai, neighbourhoods set up clay statues of the goddess. In Kathmandu people climb to her temple at Swayambhu.' },
  shivaratri: { big: true, t: 'महाशिवरात्रि', on: 'all', spots: [PASHUPATI, ['Halesi', 86.62, 27.19]], who: 'Hindus, above all those who follow Shiva, and sadhus from Nepal and India.', where: 'Pashupatinath in Kathmandu first, then Shiva temples everywhere. In the east people go to the caves of Halesi.' },
  'gyalpo-lhosar': { big: true, t: 'ग्याल्पो ल्होसार', on: ['Solukhumbu', 'Dolakha', 'Sankhuwasabha', 'Taplejung', 'Kathmandu'], spots: [['Boudha', 85.36, 27.72, 'left'], ['Khumbu', 86.71, 27.81, 'top']], who: 'Sherpas, Tibetans and other people of the high Himalaya.', where: 'Sherpa villages in Solukhumbu and along the northern border, and Boudha in Kathmandu.' },
  holi: { big: true, t: 'होली', on: 'hills', also: TERAI, spots: [KTM('Basantapur', 'left'), ['Janakpur', 85.92, 26.73]], keys: ['7 Chaitra, hills and mountains', '8 Chaitra, Terai'], who: 'Everyone who does not mind getting wet. It began as a Hindu festival, and young people of every community play it now.', where: 'The whole country, on two days. The hills and mountains play first and the Terai a day later. Basantapur and Janakpur are the liveliest.' },
  'ram-navami': { t: 'राम नवमी', on: ['Dhanusa', 'Kathmandu'], spots: [['Janakpur', 85.92, 26.73], KTM('Kathmandu', 'left')], who: 'Hindus, above all those who follow Ram and Vishnu.', where: 'Janaki Mandir in Janakpur and the Ram temple at Battisputali in Kathmandu draw the largest crowds.' },
  'ghode-jatra': { big: true, t: 'घोडेजात्रा', on: ['Kathmandu'], spots: [KTM('Tundikhel')], who: 'The people of the Kathmandu Valley, with the Nepal Army.', where: 'Tundikhel, the long field in the centre of Kathmandu.' },
};
PLACES['terai-holi'] = { ...PLACES.holi, big: false };
export const districts = (on, all) => (on === 'all' ? all : on === 'hills' ? all.filter((d) => !TERAI.includes(d)) : on === 'rice' ? all.filter((d) => !HIGH.includes(d)) : on);

// The two that last for days
export const GROUPS = {
  dashain: { id: 'dashain', en: 'Dashain', ne: 'दशैं', from: [6, 25], to: [7, 8], days: ['ghatasthapana', 'fulpati', 'maha-ashtami', 'maha-navami', 'vijaya-dashami', 'kojagrat'], ...DASHAIN,
    what: 'Fifteen days when Nepal goes home.',
    why: 'The goddess Durga fought the demon Mahishasur for nine days and nights and beat him on the tenth. Dashain remembers that good won.',
    how: 'Barley is sown on the first day. On the tenth, elders press red tika and golden jamara on everyone younger and give them a blessing. In between there are new clothes, meat, cards, kites and tall bamboo swings.',
    rule: 'From the new Moon to the full Moon of Ashoj. In 2083 it comes late, because of the extra month.' },
  tihar: { id: 'tihar', en: 'Tihar', ne: 'तिहार', from: [7, 21], to: [7, 25], days: ['kag-tihar', 'kukur-tihar', 'laxmi-puja', 'mha-puja', 'bhai-tika'], ...TIHAR,
    what: 'Five days of lamps, marigolds, dogs and brothers.',
    why: 'Yama, the god of death, visited his sister Yamuna, who had waited a long time for him. Each day thanks someone close to us: crows, dogs, cows, oxen, and at last brothers and sisters.',
    how: 'Houses are hung with marigolds and lit with oil lamps. Groups go from door to door singing deusi and bhailo. On the last day sisters give their brothers a tika of seven colours.',
    rule: 'From the thirteenth day of the waning Moon of Kartik to the second day of the waxing Moon.' },
};
