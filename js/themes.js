// The 24 themes of Bloom: one for each Bikram Sambat month and one for each English month.
// accent: buttons, today and links on the card. petal: the lighter partner colour. paper and ink: the card. deep: the shade behind the title.
// on: colour of the title over the picture. sat: Saturdays and holidays. petals: colours of the falling petals. fx: focus of the picture on narrow screens, 0 to 100.
const T = (scene, ne, accent, petal, paper, ink, deep, petals, o = {}) => ({ scene, ne, accent, petal, paper, ink, deep, petals, on: '#ffffff', sat: '#c01f3c', onAccent: '#ffffff', fx: 50, ...o });
const NIGHT = { sat: '#ffadb5', dark: true };
export const THEMES = {
  'bs-1': T('Himalayan rhododendrons', 'हिमाली लालीगुराँस', '#b01e3c', '#ffc2a3', '#fff6f1', '#3d1220', '#4a1226', ['#d8304f', '#f0607a', '#ffb394']),
  'bs-2': T('Golden riverside', 'सुनौलो नदी किनार', '#8f5400', '#ffd67a', '#fffaed', '#392405', '#4f2f05', ['#f7bf45', '#ffdc8a', '#e39a22']),
  'bs-3': T('Rice terraces', 'धानका गरा', '#4b631d', '#cadd9f', '#f8fbef', '#20290f', '#22330f', ['#9dbb5e', '#d7e6a8', '#7a9a45']),
  'bs-4': T('Monsoon waterfalls', 'वर्षायामका झरना', '#8debcb', '#1f6f6c', '#083a3e', '#eafbf4', '#04292d', ['#9ff0d2', '#d6fff0', '#58c9ad'], { ...NIGHT, onAccent: '#04292d' }),
  'bs-5': T('Alpine blue poppies', 'हिमाली नीलो पोस्ता', '#4350b4', '#c8dafb', '#f6f9ff', '#1a2150', '#26307c', ['#8fa2f2', '#c5d3ff', '#6c7fe0']),
  'bs-6': T('Dashain kite skies', 'दशैंको चङ्गा उडेको आकाश', '#1a45b4', '#ffcda3', '#f7faff', '#0e1e4e', '#0c2a7c', ['#ffb27a', '#ffd7b0', '#ff9152']),
  'bs-7': T('Tihar oil lamps', 'तिहारका दियो', '#f9c552', '#3a3f86', '#11183f', '#fff4dc', '#090e2b', ['#ffb01f', '#ffd35c', '#ff8a1e'], { ...NIGHT, onAccent: '#1b1503' }),
  'bs-8': T('Afterglow mountains', 'साँझको लालीमा हिमाल', '#ffbd9b', '#3d4f8b', '#1a2850', '#fff0e6', '#111c40', ['#ffbd9b', '#ffd9c6', '#f58e72'], { ...NIGHT, onAccent: '#2c1408' }),
  'bs-9': T('Bloom', 'फूलको बहार', '#97204f', '#fbc6d1', '#fff6f7', '#43112a', '#571235', ['#f49db3', '#ffd3dc', '#c9446f']),
  'bs-10': T('Stillwater', 'शान्त ताल', '#0a596b', '#a5e3df', '#f1fbfa', '#08303c', '#063846', ['#7fd8d3', '#d3f6f2', '#3fb3b6']),
  'bs-11': T('Holi powder clouds', 'होलीका अबिरका बादल', '#ad0f6b', '#ffbfe0', '#fff4fa', '#3f0f3d', '#4c0f48', ['#ff4fa8', '#ff9fd0', '#ffc247']),
  'bs-12': T('Magnolia blossoms', 'म्याग्नोलियाका फूल', '#924420', '#ffd2b5', '#fff8f2', '#3e1d0d', '#4c2411', ['#ffd0b3', '#fff0e4', '#e89a75']),
  'ad-1': T('Snow-covered pine forests', 'हिउँले ढाकेको सल्लाघारी', '#285f88', '#cfe2f1', '#f7fbfe', '#172c3f', '#1f4563', ['#ffffff', '#dcebf6', '#b9d3e6']),
  'ad-2': T('Mustard fields', 'तोरीबारी', '#7d5a00', '#ffe06b', '#fffcec', '#352903', '#4c3b04', ['#ffd52e', '#ffe978', '#f2b90c']),
  'ad-3': T('Peach orchards', 'आरुका बगैंचा', '#bb3a49', '#ffc7c9', '#fff7f5', '#481820', '#5f1b2a', ['#ff9fa6', '#ffd4d3', '#f2707d']),
  'ad-4': T('Kathmandu jacarandas', 'काठमाडौंका जाकारान्डा', '#6343aa', '#dccdf8', '#faf7ff', '#2a1c4d', '#33215f', ['#b497ee', '#dccdf8', '#8b69d3']),
  'ad-5': T('Simal flowers at sunset', 'सूर्यास्तमा सिमलका फूल', '#ae2d16', '#ffc394', '#fff7f0', '#401408', '#4f160a', ['#ff5a36', '#ff9560', '#d8331b']),
  'ad-6': T('Misty bamboo forests', 'कुहिरोले ढाकेको बाँसघारी', '#0a6547', '#aee6c8', '#f2fbf5', '#0a3022', '#063b2a', ['#79cf9e', '#c6f0d6', '#3fa877']),
  'ad-7': T('Rainy lotus lake', 'पानी परेको कमल ताल', '#7be3f0', '#17597a', '#082a3f', '#e6f9fc', '#041d2e', ['#ffd6e4', '#ffffff', '#f7aecb'], { ...NIGHT, onAccent: '#03212c' }),
  'ad-8': T('Alpine wildflowers', 'हिमाली जङ्गली फूल', '#69329e', '#e6c8ee', '#fcf7fe', '#2f1745', '#3a1a58', ['#bd86dd', '#ead0f3', '#8f55bd']),
  'ad-9': T('Harvest terraces', 'धान काट्ने बेलाका गरा', '#8a4c00', '#f6d48f', '#fefaef', '#392306', '#4a2c06', ['#ecb84f', '#f8dfa3', '#cf8a26']),
  'ad-10': T('Annapurna sunrise', 'अन्नपूर्णामा सूर्योदय', '#a34611', '#ffd2ac', '#fffbf4', '#3c1e0b', '#6a3316', ['#ffbf90', '#ffe7d1', '#f39455']),
  'ad-11': T('Marigold lanterns', 'सयपत्री र लाल्टिन', '#ffb23a', '#852038', '#470f20', '#fff0db', '#30081a', ['#ff9d1c', '#ffc451', '#ff7a12'], { ...NIGHT, onAccent: '#2e0f04' }),
  'ad-12': T('Frozen Himalayan lake', 'जमेको हिमाली ताल', '#ffbdd6', '#4a549c', '#222a5c', '#f6f0ff', '#161d49', ['#ffc4da', '#ffffff', '#b9c6ff'], { ...NIGHT, onAccent: '#30122a' }),
};
