/* KBO Taramandal: all words. hl = Hinglish (on screen), en = English, v = Hindi script for the phone's voice. */
const CITIES = [['Lucknow', 26.85, 80.95], ['Agra', 27.18, 78.01], ['Ahmedabad', 23.02, 72.57], ['Amritsar', 31.63, 74.87], ['Bengaluru', 12.97, 77.59],
  ['Bhopal', 23.26, 77.41], ['Bhubaneswar', 20.3, 85.82], ['Chandigarh', 30.73, 76.78], ['Chennai', 13.08, 80.27], ['Dehradun', 30.32, 78.03], ['Delhi', 28.61, 77.21],
  ['Gorakhpur', 26.76, 83.37], ['Guwahati', 26.14, 91.74], ['Hyderabad', 17.39, 78.49], ['Indore', 22.72, 75.86], ['Jaipur', 26.91, 75.79], ['Jammu', 32.73, 74.86],
  ['Kanpur', 26.45, 80.33], ['Kochi', 9.93, 76.27], ['Kolkata', 22.57, 88.36], ['Leh', 34.15, 77.58], ['Mumbai', 19.08, 72.88], ['Nagpur', 21.15, 79.09],
  ['Patna', 25.59, 85.14], ['Prayagraj', 25.44, 81.85], ['Pune', 18.52, 73.86], ['Raipur', 21.25, 81.63], ['Ranchi', 23.34, 85.31], ['Shimla', 31.1, 77.17],
  ['Srinagar', 34.08, 74.8], ['Thiruvananthapuram', 8.52, 76.94], ['Varanasi', 25.32, 82.97], ['Visakhapatnam', 17.69, 83.22]];

const DIRS = {
  hl: ['Uttar', 'Uttar-Poorv', 'Poorv', 'Dakshin-Poorv', 'Dakshin', 'Dakshin-Paschim', 'Paschim', 'Uttar-Paschim'],
  en: ['North', 'North-east', 'East', 'South-east', 'South', 'South-west', 'West', 'North-west'],
  v: ['उत्तर', 'उत्तर-पूर्व', 'पूर्व', 'दक्षिण-पूर्व', 'दक्षिण', 'दक्षिण-पश्चिम', 'पश्चिम', 'उत्तर-पश्चिम']
};

const UI = {
  hl: { sub: 'Aaj raat ka aasman', start: 'Tour shuru karo', now: 'Abhi', play: 'Time chalao', pause: 'Roko', search: 'Khojo', opts: 'Settings', close: 'Band karo',
    find: 'Taara, grah ya tara-samooh ka naam', city: 'Sheher', date: 'Raat ki tareekh', lang: 'Bhasha', lines: 'Tara-samooh ki lakeerein', names: 'Naam dikhao', red: 'Laal night mode',
    redNote: 'Bahar chhat par ankhon ko aaram', voice: 'Tour mein awaaz', pickV: 'Awaaz chuno', auto: 'Sabse achhi (apne aap)', test: 'Sunkar dekho', upNow: 'Abhi aasman mein', none: 'Yeh naam nahi mila. Doosri spelling try karo.', below: 'Abhi kshitij ke neeche',
    rise: 'Uday', set: 'Ast', dir: 'Disha', height: 'Oonchai', mag: 'Chamak', dist: 'Doori', fist: 'mutthi upar', allUp: 'Raat bhar upar', never: 'Yahan se nahi dikhta',
    go: 'Uday ke baad ka time dikhao', prev: 'Pichla', next: 'Agla', hold: 'Roko', resume: 'Chalao', end: 'Tour khatam', of: 'mein se', ly: 'light year', cr: 'crore km', lakh: 'lakh km',
    star: 'Taara', planet: 'Grah', con: 'Tara-samooh', sun: 'Suraj', moon: 'Chaand', lit: 'roshan', near: 'ki taraf', live: 'Live', tip: 'Tip: haath seedha karke band mutthi kshitij par rakho. Ek mutthi lagbhag 10° hoti hai.',
    done: 'Tour poora hua. Ab bahar jaakar asli aasman dekhiye.', day: 'Din hai, taare chhupe hain', time: 'Raat ka time', drag: 'Khincho, zoom karo, kisi bhi cheez ko chhuo', tonight: 'Aaj raat', from: 'se',
    credit: 'Taaron ka data: d3-celestial (Olaf Frohn, BSD licence), Hipparcos catalogue par aadharit. Badal aur light pollution yahan nahi dikhte.', noVoice: 'Is device par Hindi awaaz nahi mili, captions chalte rahenge.',
    geo: 'Meri location use karo', geoNote: 'Location sirf aapke device par rehti hai, kahin bheji nahi jaati.', mine: 'Meri location', geoNo: 'Location nahi mili. Permission check karo ya sheher chuno.', geoWait: 'Location dhoondh rahe hain...',
    aim: 'Compass', aimOn: 'Phone ko pehle seedha neeche ki taraf rakho, phir aasman ki taraf uthao', aimNo: 'Compass nahi mila ya permission nahi mili. Ungli se ghumao.',
    mw: 'Akash Ganga', cat: 'Khaas cheez' },
  en: { sub: "Tonight's sky", start: 'Start the tour', now: 'Now', play: 'Run time', pause: 'Stop', search: 'Search', opts: 'Settings', close: 'Close',
    find: 'Name of a star, planet or constellation', city: 'City', date: 'Night of', lang: 'Language', lines: 'Constellation lines', names: 'Show names', red: 'Red night mode',
    redNote: 'Easier on the eyes outdoors', voice: 'Voice in the tour', pickV: 'Choose a voice', auto: 'Best available (automatic)', test: 'Listen', upNow: 'In the sky now', none: 'No match. Try another spelling.', below: 'Below the horizon now',
    rise: 'Rises', set: 'Sets', dir: 'Direction', height: 'Height', mag: 'Magnitude', dist: 'Distance', fist: 'fists up', allUp: 'Up all night', never: 'Never seen from here',
    go: 'Go to a time after it rises', prev: 'Previous', next: 'Next', hold: 'Pause', resume: 'Resume', end: 'End tour', of: 'of', ly: 'light years', cr: 'crore km', lakh: 'lakh km',
    star: 'Star', planet: 'Planet', con: 'Constellation', sun: 'The Sun', moon: 'The Moon', lit: 'lit', near: '', live: 'Live', tip: 'Tip: hold your arm straight and rest a closed fist on the horizon. One fist is about 10°.',
    done: 'Tour complete. Now step outside and see the real sky.', day: 'It is daytime, the stars are hidden', time: 'Time of night', drag: 'Drag, zoom, and tap anything', tonight: 'Tonight', from: 'from',
    credit: 'Star data: d3-celestial (Olaf Frohn, BSD licence), based on the Hipparcos catalogue. Clouds and light pollution are not shown.', noVoice: 'No English voice found on this device; captions continue.',
    geo: 'Use my location', geoNote: 'Your location stays on your device and is not sent anywhere.', mine: 'My location', geoNo: 'Could not get your location. Check the permission or choose a city.', geoWait: 'Finding your location...',
    aim: 'Compass', aimOn: 'Hold the phone low and level first, then raise it to the sky', aimNo: 'No compass found, or permission was refused. Drag to look around.',
    mw: 'Milky Way', cat: 'Deep-sky object' }
};

const PHASE = {
  hl: ['Amavasya', 'Badhta patla chaand', 'Aadha chaand (Shukla Paksha)', 'Badhta chaand (Shukla Paksha)', 'Purnima', 'Ghatta chaand (Krishna Paksha)', 'Aadha chaand (Krishna Paksha)', 'Ghatta patla chaand'],
  en: ['New Moon', 'Waxing crescent', 'First quarter', 'Waxing gibbous', 'Full Moon', 'Waning gibbous', 'Last quarter', 'Waning crescent']
};

// Indian names for constellations
const CON_HI = { And: 'Devayani', Aql: 'Garuda', Aqr: 'Kumbh', Ari: 'Mesh', Aur: 'Sarathi', Boo: 'Bhootesh', Cnc: 'Kark', Cap: 'Makar', Cas: 'Sharmishtha', Crv: 'Hasta', Cru: 'Trishanku',
  Cyg: 'Hans', Gem: 'Mithun', Leo: 'Simha', Lib: 'Tula', Lyr: 'Veena', Ori: 'Kaalpurush', Psc: 'Meen', Sco: 'Vrishchik', Sgr: 'Dhanu', Tau: 'Vrishabh', UMa: 'Saptarishi', Vir: 'Kanya', Del: 'Dhanishtha' };
// Indian name, distance in light years (rounded)
const STAR = { Sirius: ['Vyadh', 8.6], Canopus: ['Agastya', 310], Arcturus: ['Swati', 37], Vega: ['Abhijit', 25], Capella: ['Brahmahridaya', 43], Rigel: ['', 860], Procyon: ['', 11.5],
  Betelgeuse: ['Ardra', '500-700'], Altair: ['Shravana', 17], Aldebaran: ['Rohini', 65], Spica: ['Chitra', 250], Antares: ['Jyeshtha', 550], Pollux: ['Punarvasu', 34], Castor: ['Punarvasu', 51],
  Fomalhaut: ['', 25], Regulus: ['Magha', 79], Polaris: ['Dhruv Tara', 430], Achernar: ['', 139], 'Rigil Kentaurus': ['', 4.4], Alcyone: ['Krittika', 440] };
const PLANET = { sun: ['Suraj', 'Sun', 'सूरज'], moon: ['Chaand', 'Moon', 'चाँद'], mercury: ['Budh', 'Mercury', 'बुध'], venus: ['Shukra', 'Venus', 'शुक्र'], mars: ['Mangal', 'Mars', 'मंगल'],
  jupiter: ['Brihaspati', 'Jupiter', 'बृहस्पति'], saturn: ['Shani', 'Saturn', 'शनि'] };
// key, English, Indian, ra, dec (J2000 degrees), light years, naked-eye glow size
const DEEP = [['pleiades', 'Pleiades', 'Krittika', 56.75, 24.12, '440', 5], ['m42', 'Orion Nebula', '', 83.82, -5.39, '1,300', 5], ['m31', 'Andromeda Galaxy', '', 10.68, 41.27, '25 lakh', 7],
  ['m44', 'Beehive Cluster', 'Pushya', 130.1, 19.67, '580', 6], ['m7', "Ptolemy's Cluster", '', 268.46, -34.79, '980', 6], ['wcen', 'Omega Centauri', '', 201.69, -47.48, '17,000', 5]];

/* Tour stops. at = body, star, constellation or deep object; con = figure to highlight; min = lowest useful height in degrees.
   For stars the first entries are the most rewarding; the app picks those that are up. */
const TOUR = [
  { at: 'moon', min: 8, fov: 34, hl: '', en: '', v: '' },
  { at: 'venus', min: 6, fov: 45, hl: 'Suraj aur Chaand ke baad aasman ki sabse chamakdaar cheez. Yeh taara nahi, grah hai. Shaam ko paschim mein ya subah poorv mein dikhta hai.', en: 'The brightest object in the sky after the Sun and Moon. It is a planet, not a star, seen in the west after sunset or in the east before sunrise.', v: 'सूरज और चाँद के बाद आसमान की सबसे चमकदार चीज़। यह तारा नहीं, ग्रह है। यह शाम को पश्चिम में, या सुबह पूर्व में दिखता है।' },
  { at: 'jupiter', min: 8, fov: 45, hl: 'Solar system ka sabse bada grah. Iske andar 1,300 se zyada Earth sama jaayein. Achhe binoculars se iske 4 bade chaand bhi dikh sakte hain.', en: 'The biggest planet in the solar system: more than 1,300 Earths would fit inside. Good binoculars can show its four large moons.', v: 'सौरमंडल का सबसे बड़ा ग्रह। इसके अंदर तेरह सौ से ज़्यादा पृथ्वी समा जाएँ। अच्छी दूरबीन से इसके चार बड़े चाँद भी दिख सकते हैं।' },
  { at: 'saturn', min: 8, fov: 45, hl: 'Rings wala grah. Rings dekhne ke liye chhota telescope chahiye. Bina telescope yeh halka peela, bina timtimaye chamakta bindu dikhta hai.', en: 'The planet with the rings. You need a small telescope to see them; by eye it is a steady, pale yellow point of light.', v: 'छल्लों वाला ग्रह। छल्ले देखने के लिए छोटा टेलिस्कोप चाहिए। आँखों से यह हल्का पीला, स्थिर बिंदु दिखता है।' },
  { at: 'mars', min: 8, fov: 45, hl: 'Laal grah. Rang isliye laal hai kyunki iski mitti mein lohe ka zang, yaani iron oxide, hai.', en: 'The red planet. Its colour comes from iron oxide, or rust, in the soil.', v: 'लाल ग्रह। इसका रंग लाल है, क्योंकि इसकी मिट्टी में लोहे का ज़ंग है।' },
  { at: 'mercury', min: 6, fov: 45, hl: 'Suraj ke sabse paas wala grah. Isliye yeh sirf shaam ya subah thodi der ke liye, kshitij ke paas dikhta hai.', en: 'The planet closest to the Sun, so it is seen only briefly, near the horizon, at dusk or dawn.', v: 'सूरज के सबसे पास वाला ग्रह। इसलिए यह सिर्फ़ शाम या सुबह, थोड़ी देर के लिए दिखता है।' },
  { at: 'Ori', con: ['Ori'], min: 12, fov: 50, hl: 'Teen taare ek seedhi line mein? Wahi Orion ki belt hai. Is shikari ko Kaalpurush bhi kehte hain, aur iske sir ke paas Mrigashira nakshatra hai.', en: 'Three stars in a straight line? That is the belt of Orion the hunter, known in India as Kaalpurush. The nakshatra Mrigashira is at his head.', v: 'तीन तारे एक सीधी लाइन में? वही ओरायन की बेल्ट है। इस शिकारी को कालपुरुष भी कहते हैं, और इसके सिर के पास मृगशिरा नक्षत्र है।' },
  { at: 'Sirius', con: ['CMa'], min: 10, fov: 50, hl: 'Raat ka sabse chamakdaar taara. Orion ki belt ki line neeche badhao, seedha Vyadh milega. Jo roshni aaj dikh rahi hai, woh 8.6 saal pehle nikli thi.', en: 'The brightest star of the night. Follow the line of Orion’s belt downwards to find it. The light you see left it 8.6 years ago.', v: 'रात का सबसे चमकदार तारा, व्याध। ओरायन की बेल्ट की लाइन आगे बढ़ाइए, आप यहीं पहुँचेंगे। जो रोशनी आज दिख रही है, वह साढ़े आठ साल से भी पहले निकली थी।' },
  { at: 'pleiades', con: ['Tau'], min: 12, fov: 30, hl: 'Taaron ka chhota sa guchchha. Bina doorbeen zyadatar logon ko 6 taare dikhte hain, par ismein sainkdon taare hain.', en: 'A small cluster of stars. Most people see six by eye, but it holds hundreds.', v: 'कृत्तिका। तारों का छोटा सा गुच्छा। ज़्यादातर लोगों को छह तारे दिखते हैं, पर इसमें सैकड़ों तारे हैं।' },
  { at: 'UMa', con: ['UMa'], min: 22, fov: 65, hl: 'Saat taare, bade chamche ya patang jaisi shakl. Bharat mein yeh saat rishi hain. Aage ke do taaron ki line badhao to seedha Dhruv Tara milta hai.', en: 'Seven stars shaped like a ladle, called the seven sages in India. The two stars at the front of the bowl point straight to the Pole Star.', v: 'सप्तर्षि। सात तारे, बड़े चम्मच जैसी शक्ल। आगे के दो तारों की लाइन बढ़ाइए, तो सीधा ध्रुव तारा मिलता है।' },
  { at: 'Polaris', con: ['UMi'], min: 6, fov: 60, hl: 'Poora aasman ghoomta dikhta hai, par yeh taara lagbhag wahin rehta hai. Jahan Dhruv Tara hai, wahi Uttar disha hai.', en: 'The whole sky seems to turn while this star stays almost still. Where it stands is north.', v: 'पूरा आसमान घूमता दिखता है, पर ध्रुव तारा लगभग वहीं रहता है। जहाँ ध्रुव तारा है, वही उत्तर दिशा है।' },
  { at: 'Aldebaran', con: ['Tau'], min: 12, fov: 50, hl: 'Vrishabh yaani bail ki naarangi aankh. Yeh taara Suraj se lagbhag 45 guna chauda hai.', en: 'The orange eye of Taurus the bull. This star is roughly 45 times as wide as the Sun.', v: 'रोहिणी। वृषभ यानी बैल की नारंगी आँख। यह तारा सूरज से लगभग पैंतालीस गुना चौड़ा है।' },
  { at: 'Scorpius', ref: 'Sco', con: ['Sco'], min: 14, fov: 60, hl: 'Bichhu jaisi saaf shakl, mudi hui poonchh ke saath. Dil ki jagah laal taara Jyeshtha (Antares) hai.', en: 'A clear scorpion shape with a curved tail. The red star at its heart is Antares, or Jyeshtha.', v: 'वृश्चिक। बिच्छू जैसी साफ़ शक्ल, मुड़ी हुई पूँछ के साथ। दिल की जगह लाल तारा ज्येष्ठा है।' },
  { at: 'Vega', con: ['Lyr'], min: 12, fov: 55, hl: 'Neela-safed, tez chamakta taara. Lagbhag 12,000 saal baad yahi Uttar disha ka taara hoga.', en: 'A bright blue-white star. In about 12,000 years it will be the pole star.', v: 'अभिजित। नीला-सफ़ेद, तेज़ चमकता तारा। लगभग बारह हज़ार साल बाद यही उत्तर दिशा का तारा होगा।' },
  { at: 'Arcturus', con: ['Boo'], min: 12, fov: 55, hl: 'Naarangi rang ka chamakdaar taara. Saptarishi ki poonchh ka mod aage badhao, seedha Swati tak pahunch jaoge.', en: 'A bright orange star. Follow the curve of the Big Dipper’s handle and you arrive here.', v: 'स्वाति। नारंगी रंग का चमकदार तारा। सप्तर्षि की पूँछ का मोड़ आगे बढ़ाइए, आप सीधा यहाँ पहुँचेंगे।' },
  { at: 'Leo', con: ['Leo'], min: 16, fov: 55, hl: 'Sher ki shakl, jiski ayaal ulte question mark jaisi dikhti hai. Neeche ka chamakta taara Magha (Regulus) hai.', en: 'A lion whose mane looks like a backwards question mark. The bright star at the bottom is Regulus, or Magha.', v: 'सिंह। उल्टे प्रश्नचिह्न जैसी अयाल वाला शेर। नीचे का चमकता तारा मघा है।' },
  { at: 'Capella', con: ['Aur'], min: 12, fov: 55, hl: 'Dikhta ek hai, par asal mein yeh chaar taaron ka samooh hai. Doori lagbhag 43 light year.', en: 'It looks like one star but is really a system of four, about 43 light years away.', v: 'ब्रह्महृदय। दिखता एक है, पर असल में यह चार तारों का समूह है। दूरी, लगभग तैंतालीस प्रकाश वर्ष।' },
  { at: 'Gem', con: ['Gem'], min: 14, fov: 50, hl: 'Do paas-paas ke taare, Castor aur Pollux: judwa bhai. Bharat mein inhe Punarvasu kehte hain.', en: 'Two stars side by side, Castor and Pollux: the twins. In India the pair is called Punarvasu.', v: 'मिथुन। पास-पास के दो तारे, कैस्टर और पोलक्स, जुड़वाँ भाई। भारत में इन्हें पुनर्वसु कहते हैं।' },
  { at: 'Canopus', con: [], min: 5, fov: 55, hl: 'Raat ka doosra sabse chamakdaar taara, jo dakshin mein neeche rehta hai. Rishi Agastya ke naam par. Jitna dakshin jaoge, utna upar dikhega.', en: 'The second brightest star of the night, low in the south and named after the sage Agastya. The further south you go, the higher it climbs.', v: 'अगस्त्य। रात का दूसरा सबसे चमकदार तारा, जो दक्षिण में नीचे रहता है। जितना दक्षिण जाओगे, उतना ऊपर दिखेगा।' },
  { at: 'Spica', con: ['Vir'], min: 12, fov: 55, hl: 'Kanya rashi ka neela-safed taara. Swati se line aage badhao, Chitra mil jayega.', en: 'The blue-white star of Virgo. Carry the curve on past Arcturus and you reach it.', v: 'चित्रा। कन्या राशि का नीला-सफ़ेद तारा। स्वाति से लाइन आगे बढ़ाइए, चित्रा मिल जाएगा।' },
  { at: 'Cas', con: ['Cas'], min: 14, fov: 50, hl: 'Aasman mein bada W, jo ghoomne par M jaisa dikhta hai. Bharat mein iska naam Sharmishtha hai.', en: 'A large W in the sky, which looks like an M as it turns. In India it is Sharmishtha.', v: 'शर्मिष्ठा। आसमान में बड़ा डब्ल्यू, जो घूमने पर एम जैसा दिखता है।' },
  { at: 'Altair', con: ['Aql'], min: 12, fov: 55, hl: 'Garuda ka sabse chamakdaar taara. Yeh itni tezi se ghoomta hai ki beech se phoola hua hai.', en: 'The brightest star of the Eagle. It spins so fast that it bulges at the middle.', v: 'श्रवण। गरुड़ का सबसे चमकदार तारा। यह इतनी तेज़ी से घूमता है, कि बीच से फूला हुआ है।' },
  { at: 'm31', con: ['And'], min: 25, fov: 40, hl: 'Yeh dhundhla dhabba poori ki poori galaxy hai, 25 lakh light year door. Andheri jagah se bina telescope bhi dikh jaati hai.', en: 'This faint smudge is an entire galaxy, 2.5 million light years away. From a dark place you can see it without a telescope.', v: 'एंड्रोमेडा। यह धुँधला धब्बा पूरी की पूरी गैलेक्सी है, पच्चीस लाख प्रकाश वर्ष दूर। अँधेरी जगह से यह बिना टेलिस्कोप भी दिख जाती है।' },
  { at: 'Cyg', con: ['Cyg'], min: 14, fov: 55, hl: 'Pankh phailaye hans, jo Akash Ganga ke upar ud raha hai. Shakl bade cross jaisi hai.', en: 'A swan with its wings spread, flying along the Milky Way. Look for a large cross.', v: 'हंस। पंख फैलाए हंस, जो आकाशगंगा के ऊपर उड़ रहा है। शक्ल बड़े क्रॉस जैसी है।' },
  { at: 'Peg', con: ['Peg'], min: 18, fov: 60, hl: 'Aasman ka bada chaukor. Iske andar bahut kam taare dikhte hain, isliye pehchanna aasan hai.', en: 'The great square of the sky. Very few stars show inside it, which makes it easy to spot.', v: 'पेगासस। आसमान का बड़ा चौकोर। इसके अंदर बहुत कम तारे दिखते हैं, इसलिए पहचानना आसान है।' }
];
