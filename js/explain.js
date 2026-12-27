// Use the same conversion tables as the calendar, including the year boundary.
export function explain({w,n,month,monthLengths,disc,at,bs,ad}) {
  const faq = [
    [w('How do I read २०८३/०१/०१?', '२०८३/०१/०१ कसरी पढ्ने?'),
      w('In BS year/month/day order this is 2083/01/01. Month 01 is Baisakh, so the date is 14 April 2026. Check whether a form asks for BS or AD before entering a birthday.','वर्ष/महिना/दिनको क्रममा यो २०८३ सालको पहिलो महिना वैशाखको पहिलो दिन हो। यो १४ अप्रिल २०२६ पर्छ। जन्ममिति लेख्नुअघि फाराममा वि.सं. वा ई.सं. कुन मागिएको छ हेर्नुहोस्।')],
    [w('Why does Dashain move each year?', 'दशैँको मिति किन सर्छ?'),
      w('Vijaya Dashami falls on the tenth tithi of the bright half of the lunar month of Ashwin. Lunar cycles and solar months rarely start together. The tithi stays the same while its calendar date moves. Nepali New Year follows the Sun instead.','विजया दशमी आश्विन शुक्ल दशमीमा पर्छ। चन्द्रमास र सौर महिनाको सुरुआत प्रायः फरक हुन्छ। त्यसैले तिथि उही रहे पनि गते फरक पर्छ। नयाँ वर्ष भने सौर गणनाअनुसार सुरु हुन्छ।')],
    [w('Is Nepal Sambat the same as BS?', 'नेपाल संवत् र विक्रम संवत् एउटै हुन्?'),
      w('Nepal Sambat is a separate lunar calendar with a different starting year. Its new year comes during Tihar, around Mha Puja. The BS year changes in Baisakh.','नेपाल संवत् छुट्टै चन्द्र पात्रो हो। यसको नयाँ वर्ष तिहारमा म्ह पूजाको आसपास सुरु हुन्छ। विक्रम संवत्को वर्ष वैशाखमा फेरिन्छ।')],
    [w('Will offices close for every festival?', 'हरेक पर्वमा सबै कार्यालय बन्द हुन्छन्?'),
      w('Some holidays apply only in certain regions or to people celebrating them. Saturday is the usual weekly day off. Check with your destination before a visit, especially during Dashain and Tihar.','केही बिदा निश्चित ठाउँ वा पर्व मनाउने समुदायका लागि मात्र हुन्छन्। सामान्यतया शनिबार साप्ताहिक बिदा हुन्छ। विशेष गरी दशैँ र तिहारमा जानुअघि कार्यालय खुल्ने समय बुझ्नुहोस्।')],
    [w('Why might Today differ from my phone?', 'आजको मिति फोनमा भन्दा किन फरक देखिन्छ?'),
      w('Sambat uses Nepal Time, UTC+5:45, throughout the year. When it is 18:15 UTC on Monday, it is already midnight on Tuesday in Kathmandu.','पात्रोले वर्षभरि नेपालको समय प्रयोग गर्छ। यो यूटीसीभन्दा ५ घण्टा ४५ मिनेट अगाडि छ। सोमबार यूटीसीमा साँझ ६:१५ हुँदा काठमाडौँमा मङ्गलबार सुरु हुन्छ।')],
    [w('How do I switch dates and save reminders?', 'मिति कसरी बदल्ने र कार्यक्रम कसरी राख्ने?'),
      w('Select a day on Calendar. Switch BS and AD to keep that day while changing the month grid. The larger number follows the chosen calendar. Add event saves one note per day in this browser only. It does not send alerts.','पात्रोमा दिन छानेर वि.सं. वा ई.सं. बदल्नुहोस्। दिन उही रहन्छ। ठूलो अङ्क छानिएको पात्रोको हो। कार्यक्रम राख्दा यसै ब्राउजरमा प्रतिदिन एउटा टिपोट रहन्छ। सूचना आउँदैन।')],
  ];
  return `<header class="intro"><div class="season">${w('A guide to Nepali dates','नेपाली मिति बुझ्ने तरिका')}</div><h1>${w('How it works','पात्रो बुझौँ')}</h1>
    <p>${w('How can the same Tuesday be in 2026 and 2083?','एउटै मङ्गलबार सन् २०२६ र वि.सं. २०८३ मा कसरी पर्छ?')}</p></header>
  <article class="paper lessons">
    <section><div><small>${w('01 / The year','०१ / वर्ष')}</small>
    <h2>${w('Why is Nepal 56 or 57 years ahead?', 'नेपालमा वर्षको अन्तर ५६ वा ५७ किन हुन्छ?')}</h2>
    <p>${w('Nepal uses Bikram Sambat (BS) for civil dates. Its count begins in 57 BCE. The Gregorian calendar counts years from a different starting point, labelled AD or CE. Both dates describe the same day.', 'नेपालमा दैनिक कामकाजका लागि विक्रम संवत् प्रयोग हुन्छ। यसको गणना इसापूर्व ५७ देखि हुन्छ। इस्वी संवत्को गणना अर्कै बिन्दुबाट सुरु हुन्छ। दुवै मितिले उही दिन जनाउँछन्।')}</p>
    <p>${w('The AD year starts on 1 January. Nepal’s new year arrives on 1 Baisakh in mid-April. Watch the gap change twice below. For an exact conversion, look up the whole date instead of adding 57.', 'जनवरीमा इस्वी वर्ष बदलिन्छ। नेपाली नयाँ वर्ष अप्रिलको मध्यतिर वैशाख १ मा आउँछ। तल वर्षको अन्तर कसरी फेरिन्छ हेर्नुहोस्। सही मिति पत्ता लगाउन ५७ मात्र नजोडी पूरा मिति मिलाउनुहोस्।')}</p></div>
    <div class="example"><div class="compare"><b>AD</b><b>BS</b><b>${w('Gap','अन्तर')}</b></div>
    ${[[-1,30],[0,1],[8,17]].map(([m,d])=>`<a class="compare" href="./#date-${at(m,d).iso}"><span>${ad(m,d,true)}</span><span>${bs(m,d,true)}</span><b>+${n(m===0?57:56)}</b></a>`).join('')}
    <p>${w('Select a row to see that day in Sambat.','पात्रोमा दिन हेर्न पङ्क्ति छान्नुहोस्।')}</p>
    <label for="convert">${w('Look up an AD date','इस्वी मिति छान्नुहोस्')}</label>
    <input type="date" id="convert" value="2026-04-14" min="2026-01-01" max="2027-04-13">
    <output for="convert" id="converted"></output></div></section>
    <section><div><small>${w('02 / The Sun','०२ / सूर्य')}</small><h2>${w('How long is a month?', 'महिना कति दिनको हुन्छ?')}</h2>
    <p>${w('Each solar month begins when the Sun appears to enter the next sign of the sidereal zodiac. These crossings are unevenly spaced. A BS month can have 29 to 32 days, and its length can change from year to year.','सूर्य अर्को राशिमा प्रवेश गर्दा नयाँ सौर महिना सुरु हुन्छ। प्रत्येक राशिमा बित्ने समय बराबर हुँदैन। महिना २९ देखि ३२ दिनको हुन्छ र वर्षअनुसार दिनको सङ्ख्या बदलिन सक्छ।')}</p></div>
    <div><h3>${w('Days per month in 2083 BS','वि.सं. २०८३ मा महिनाका दिन')}</h3><div class="months">${monthLengths().map((l,i)=>`<span>${month(i)} <b>${n(l)}</b></span>`).join('')}</div></div></section>
    <section id="moon"><div><small>${w('03 / The Moon','०३ / चन्द्रमा')}</small><h2>${w('What is a tithi?', 'तिथि के हो?')}</h2>
    <p>${w('A tithi is a lunar day. A new one begins each time the Moon gains another 12° on the Sun along the zodiac. Fifteen tithis lead from new moon to full moon (Shukla Paksha), then fifteen lead back (Krishna Paksha).','चन्द्रमाले सूर्यको तुलनामा राशिचक्रमा १२ डिग्री दूरी पार गर्दा एक तिथि पूरा हुन्छ। औँसीदेखि पूर्णिमासम्मका पन्ध्र तिथि शुक्ल पक्ष र त्यसपछि औँसीसम्मका पन्ध्र तिथि कृष्ण पक्ष हुन्।')}</p>
    <p>${w('Sambat shows the tithi at sunrise. One tithi can span two sunrises, or start and finish between them. That explains repeated and skipped labels.','पात्रोमा सूर्योदयको तिथि देखिन्छ। एउटै तिथि दुई सूर्योदयसम्म रहन वा दुई सूर्योदयबीच सुरु भएर सकिन सक्छ। त्यसैले तिथि दोहोरिन्छ वा छुट्छ।')}</p></div>
    <div class="moons">${[0,4,8,12,15].map(t=>disc({t,waning:false})).join('')}<span>${w('New moon','औँसी')}</span><span>${w('Full moon','पूर्णिमा')}</span></div></section>
    <section><div><h2>${w('Common questions','प्रायः सोधिने प्रश्न')}</h2><p>० १ २ ३ ४ ५ ६ ७ ८ ९<br>0 1 2 3 4 5 6 7 8 9</p></div>
    <div>${faq.map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></section>
    <p class="references">${w('Further reading','थप जानकारी')} · <a href="https://www.nrb.org.np/contents/uploads/2026/03/Holiday-List-2083-English.pdf">Nepal Rastra Bank</a> · <a href="https://insa.nic.in/writereaddata/UpLoadedFiles/IJHS/Vol31_1_3_AMShastri_vikrama.pdf">Vikrama era</a> · <a href="https://tithipatra.com/en/blog/what-is-a-tithi">Tithi</a> · <a href="https://trade.ntb.gov.np/travel-essentials/time-and-business-hours/">Nepal Tourism Board</a></p>
  </article>`;
}
