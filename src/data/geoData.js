export const CANONICAL_PASCHIMBANGA = 'Paschimbanga';
export const PASCHIMBANGA_ALIASES = ['Paschimbanga', 'Paschim Banga', 'West Bengal'];

const PASCHIMBANGA_MATCH_SET = new Set([
  'paschimbanga',
  'paschim banga',
  'west bengal',
  'পশ্চিমবঙ্গ',
  'पश्चिमबंग',
  'पश्चिम बंगाल',
]);

export const GEO_DATA = {
  "Paschimbanga": {
    "Purba Bardhaman": ["Burdwan I", "Burdwan II", "Memari I", "Memari II", "Kalna I", "Kalna II", "Katwa I", "Katwa II", "Bhatar", "Galsi I", "Galsi II", "Ausgram I", "Ausgram II", "Jamalpur", "Monteswar", "Purbasthali I", "Purbasthali II", "Raina I", "Raina II", "Khandaghosh"],
    "Paschim Bardhaman": ["Asansol Municipal Corp", "Durgapur Municipal Corp", "Kanksa", "Andal", "Pandabeswar", "Faridpur-Durgapur", "Barabani", "Salanpur", "Jamuria", "Raniganj"],
    "North 24 Parganas": ["Barasat I", "Barasat II", "Habra I", "Habra II", "Amdanga", "Deganga", "Gaighata", "Bagdah", "Bongaon", "Rajarhat", "Haroa", "Hasnabad", "Hingalganj", "Minakhan", "Sandeshkhali I", "Sandeshkhali II", "Swarupnagar", "Baduria", "Barrackpore I", "Barrackpore II"],
    "South 24 Parganas": ["Baruipur", "Bhangar I", "Bhangar II", "Canning I", "Canning II", "Jaynagar I", "Jaynagar II", "Kultali", "Basanti", "Gosaba", "Diamond Harbour I", "Diamond Harbour II", "Falta", "Kulpi", "Magrahat I", "Magrahat II", "Mandirbazar", "Mathurapur I", "Mathurapur II", "Kakdwip", "Namkhana", "Patharpratima", "Sagar", "Budge Budge I", "Budge Budge II", "Thakurpukur Maheshtala", "Sonarpur"],
    "Kolkata": ["KMC Ward 1-25", "KMC Ward 26-50", "KMC Ward 51-75", "KMC Ward 76-100", "KMC Ward 101-125", "KMC Ward 126-144", "Central Kolkata", "North Kolkata", "South Kolkata", "East Kolkata", "West Kolkata"],
    "Howrah": ["Howrah Municipal Corp", "Bally-Jagachha", "Domjur", "Panchla", "Sankrail", "Jagatballavpur", "Uluberia I", "Uluberia II", "Bagnan I", "Bagnan II", "Amta I", "Amta II", "Udaynarayanpur", "Shyampur I", "Shyampur II"],
    "Hooghly": ["Chinsurah-Mogra", "Polba-Dadpur", "Dhaniakhali", "Pandua", "Balagarh", "Singur", "Tarakeswar", "Haripal", "Chanditala I", "Chanditala II", "Jangipara", "Serampore-Uttarpara", "Arambagh", "Khanakul I", "Khanakul II", "Goghat I", "Goghat II", "Pursurah"],
    "Nadia": ["Krishnanagar I", "Krishnanagar II", "Nabadwip", "Nakashipara", "Chapra", "Kaliganj", "Tehatta I", "Tehatta II", "Karimpur I", "Karimpur II", "Ranaghat I", "Ranaghat II", "Santipur", "Hanskhali", "Chakdaha", "Kalyani", "Haringhata"],
    "Murshidabad": ["Berhampore", "Beldanga I", "Beldanga II", "Hariharpara", "Naoda", "Domkal", "Jalangi", "Raninagar I", "Raninagar II", "Kandi", "Khargram", "Burwan", "Bharatpur I", "Bharatpur II", "Lalgola", "Bhagawangola I", "Bhagawangola II", "Murshidabad-Jiaganj", "Nabagram", "Raghunathganj I", "Raghunathganj II", "Suti I", "Suti II", "Samserganj", "Farakka"],
    "Birbhum": ["Suri I", "Suri II", "Sainthia", "Mohammad Bazar", "Rajnagar", "Dubrajpur", "Khoyrasol", "Bolpur Sriniketan", "Ilambazar", "Nanoor", "Labpur", "Rampurhat I", "Rampurhat II", "Nalhati I", "Nalhati II", "Murarai I", "Murarai II", "Mayureswar I", "Mayureswar II"],
    "Bankura": ["Bankura I", "Bankura II", "Chhatna", "Saltora", "Mejia", "Gangajalghati", "Barjora", "Onda", "Bishnupur", "Joypur", "Kotulpur", "Sonamukhi", "Patrasayer", "Indas", "Khatra", "Ranibandh", "Raipur", "Sarenga", "Simlapal", "Taldangra", "Hirbandh", "Indpur"],
    "Purulia": ["Purulia I", "Purulia II", "Balarampur", "Barabazar", "Baghmundi", "Arsha", "Jhalda I", "Jhalda II", "Joypur", "Kashipur", "Hura", "Puncha", "Manbazar I", "Manbazar II", "Bandwan", "Para", "Raghunathpur I", "Raghunathpur II", "Neturia", "Santuri"],
    "Paschim Medinipur": ["Midnapore Sadar", "Debra", "Pingla", "Kharagpur I", "Kharagpur II", "Keshpur", "Garhbeta I", "Garhbeta II", "Garhbeta III", "Salboni", "Chandrakona I", "Chandrakona II", "Ghatal", "Daspur I", "Daspur II", "Dantan I", "Dantan II", "Mohanpur", "Narayangarh", "Keshiary", "Sabang"],
    "Purba Medinipur": ["Tamluk", "Panskura", "Kolaghat", "Moyna", "Nandakumar", "Mahishadal", "Haldia", "Sutahata", "Nandigram I", "Nandigram II", "Khejuri I", "Khejuri II", "Contai I", "Contai II", "Contai III", "Ramnagar I", "Ramnagar II", "Egra I", "Egra II", "Patashpur I", "Patashpur II", "Bhagabanpur I", "Bhagabanpur II"],
    "Jhargram": ["Jhargram", "Binpur I", "Binpur II", "Jamboni", "Gopiballavpur I", "Gopiballavpur II", "Sankrail", "Nayagram"],
    "Malda": ["English Bazar", "Old Malda", "Habibpur", "Gazole", "Bamangola", "Chanchal I", "Chanchal II", "Ratua I", "Ratua II", "Harischandrapur I", "Harischandrapur II", "Kaliachak I", "Kaliachak II", "Kaliachak III", "Manikchak"],
    "Uttar Dinajpur": ["Raiganj", "Kaliyaganj", "Hemtabad", "Itahar", "Karandighi", "Dalkhola", "Goalpokhar I", "Goalpokhar II", "Islampur", "Chopra"],
    "Dakshin Dinajpur": ["Balurghat", "Hili", "Kumarganj", "Tapan", "Gangarampur", "Banshihari", "Harirampur", "Kushmandi"],
    "Jalpaiguri": ["Jalpaiguri Sadar", "Rajganj", "Mal", "Matiali", "Nagrakata", "Dhupguri", "Maynaguri", "Banarhat"],
    "Alipurduar": ["Alipurduar I", "Alipurduar II", "Falakata", "Kalchini", "Kumargram", "Madarihat-Birpara"],
    "Cooch Behar": ["Cooch Behar I", "Cooch Behar II", "Dinhata I", "Dinhata II", "Mathabhanga I", "Mathabhanga II", "Mekhliganj", "Haldibari", "Sitalkuchi", "Sitai", "Tufanganj I", "Tufanganj II"],
    "Darjeeling": ["Darjeeling Pulbazar", "Rangli Rangliot", "Jorebunglow Sukhiapokhri", "Kurseong", "Mirik", "Matigara", "Naxalbari", "Phansidewa", "Kharibari"],
    "Kalimpong": ["Kalimpong I", "Kalimpong II", "Gorubathan"]
  },
  "Bihar": {
    "Patna": ["Patna Sadar", "Danapur", "Phulwari Sharif", "Fatuha", "Bakhtiarpur", "Barh", "Mokama", "Bikram", "Bihta", "Maner", "Masaurhi", "Paliganj"],
    "Gaya": ["Gaya Town", "Bodh Gaya", "Manpur", "Sherghati", "Tekari", "Wazirganj", "Belaganj", "Atri", "Imamganj", "Barachatti"],
    "Muzaffarpur": ["Musahari", "Kanti", "Motipur", "Paroo", "Sahebganj", "Bochahan", "Gaighat", "Aurai", "Minapur", "Sakra", "Kudra"],
    "Bhagalpur": ["Jagdishpur", "Nathnagar", "Sabour", "Sultanganj", "Kahalgaon", "Pirpainti", "Colgong", "Bihpur", "Naugachia"],
    "Purnia": ["Purnia East", "Kasba", "Jalalgarh", "Banmankhi", "Dhamdaha", "Baisi", "Amour", "Rupauli", "Bhawanipur"],
    "Darbhanga": ["Darbhanga Sadar", "Bahadurpur", "Keoti", "Singhwara", "Jale", "Hayaghat", "Baheri", "Benipur", "Alinagar", "Biraul"],
    "Saran": ["Chapra", "Revelganj", "Garkha", "Marhaura", "Amnour", "Dighwara", "Sonepur", "Parsa", "Manjhi", "Ekma"],
    "Begusarai": ["Begusarai", "Barauni", "Teghra", "Bachhwara", "Bakhri", "Ballia", "Sahebpur Kamal", "Cheria Bariarpur", "Matihani"],
    "Katihar": ["Katihar Sadar", "Korha", "Barari", "Falka", "Amdabad", "Manihari"],
    "Munger": ["Munger Sadar", "Jamalpur", "Bariarpur", "Dharhara", "Kharagpur"]
  },
  "Jharkhand": {
    "Ranchi": ["Kanke", "Ratu", "Namkum", "Ormanjhi", "Angara", "Bero", "Mandar", "Nagri", "Chanho", "Itki", "Bundu", "Tamar", "Silli", "Sonahatu"],
    "East Singhbhum (Jamshedpur)": ["Golmuri-cum-Jugsalai", "Potka", "Patamda", "Borasole", "Ghatshila", "Musabani", "Dumaria", "Dhalbhumgarh", "Baharagora", "Chakulia"],
    "Dhanbad": ["Dhanbad", "Jharia", "Baghmara", "Govindpur", "Nirsa", "Tundi", "Topchanchi", "Baliapur"],
    "Bokaro": ["Chas", "Chandankiyari", "Jaridih", "Kasmar", "Petarwar", "Gumia", "Bermo", "Nawadih"],
    "Hazaribagh": ["Sadar Hazaribagh", "Katkamsandi", "Barkagaon", "Barhi", "Chauparan", "Ichak", "Bishnugarh", "Churchu"],
    "Deoghar": ["Deoghar", "Madhupur", "Sarath", "Palojori", "Karon", "Devipur", "Mohanpur", "Margomunda", "Sarwan", "Sonaraithari"],
    "Dumka": ["Dumka", "Jama", "Jarmundi", "Kathikund", "Gopikandar", "Masalia", "Ramgarh", "Ranishwar", "Saraiyahat", "Shikaripara"]
  },
  "Odisha": {
    "Khurda (Bhubaneswar)": ["Bhubaneswar", "Jatni", "Khurda", "Begunia", "Bolagarh", "Banapur", "Chilika", "Tangi", "Balianta", "Balipatna"],
    "Cuttack": ["Cuttack Sadar", "Baranga", "Salepur", "Mahanga", "Nischintakoili", "Tirtol", "Athagarh", "Tigiria", "Baramba", "Narasinghpur", "Choudwar"],
    "Balasore": ["Balasore Sadar", "Remuna", "Basta", "Baliapal", "Jaleswar", "Bhograi", "Soro", "Simulia", "Khaira", "Oupada"],
    "Mayurbhanj": ["Baripada", "Betnoti", "Badasahi", "Morada", "Rairangpur", "Karanjia", "Udala", "Bangriposi", "Kuliana"],
    "Ganjam": ["Berhampur", "Chhatrapur", "Ganjam", "Hinjilicut", "Aska", "Bhanjanagar", "Digapahandi", "Polasara", "Purushottampur", "Surada"],
    "Puri": ["Puri Sadar", "Brahmagiri", "Krushnaprasad", "Satyabadi", "Pipili", "Delanga", "Nimapara", "Gop", "Kakatpur", "Astaranga"]
  },
  "Assam": {
    "Kamrup (Guwahati)": ["Guwahati", "Hajo", "Rangia", "Boko", "Chaygaon", "Palasbari", "Sualkuchi", "Kamalpur", "Goreswar"],
    "Cachar": ["Silchar", "Sonai", "Lakhipur", "Udarbond", "Katigorah", "Dholai", "Borkhola"],
    "Dibrugarh": ["Dibrugarh", "Barbaruah", "Tingkhong", "Naharkatia", "Khowang", "Panitola", "Tengakhat"],
    "Nagaon": ["Nagaon", "Raha", "Kaliabor", "Samaguri", "Rupahihat", "Dhing", "Batadrava", "Kampur", "Barhampur"]
  },
  "Uttar Pradesh": {
    "Varanasi": ["Varanasi Sadar", "Pindra", "Araziline", "Kashi Vidyapeeth", "Sewapuri", "Harahua", "Cholapur", "Baragaon"],
    "Prayagraj": ["Sadar Prayagraj", "Phulpur", "Soraon", "Handia", "Karchhana", "Meja", "Koraon", "Bara", "Mauaima", "Bahria"],
    "Lucknow": ["Lucknow Sadar", "Bakshi Ka Talab", "Mohanlalganj", "Malihabad", "Sarojini Nagar", "Chinhat", "Kakori", "Gosainganj"],
    "Gorakhpur": ["Gorakhpur Sadar", "Sahjanwa", "Campierganj", "Pipraich", "Bansgaon", "Khajni", "Gola", "Barhalganj", "Chauri Chaura"],
    "Kanpur": ["Kanpur Sadar", "Bilhaur", "Ghatampur", "Kalyanpur", "Chaubepur", "Sarsaul", "Bidhnu", "Patara", "Kakwan"]
  },
  "Tripura": {
    "West Tripura": ["Agartala Sadar", "Dukli", "Jirania", "Mandwi", "Mohanpur", "Hezamara", "Lefunga", "Belbari"],
    "South Tripura": ["Belonia", "Rajnagar", "Hrishyamukh", "Santirbazar", "Jolaibari", "Bokafa", "Rupaichhari", "Satchand"],
    "Gomati": ["Udaipur", "Matabari", "Kakraban", "Killa", "Amarpur", "Ompi", "Karbook", "Silachhari"],
    "North Tripura": ["Dharmanagar", "Kadamtala", "Kalacherra", "Panisagar", "Damcherra", "Jubarajnagar"]
  },
  "Delhi": {
    "New Delhi": ["Connaught Place", "Chanakyapuri", "Parliament Street", "Vasant Vihar"],
    "North Delhi": ["Civil Lines", "Kotwali", "Sadar Bazar", "Model Town"],
    "South Delhi": ["Hauz Khas", "Saket", "Mehrauli", "Defence Colony"],
    "East Delhi": ["Preet Vihar", "Mayur Vihar", "Gandhi Nagar", "Patparganj"],
    "West Delhi": ["Patel Nagar", "Punjabi Bagh", "Rajouri Garden", "Janakpuri"]
  },
  "Maharashtra": {
    "Mumbai": ["Mumbai City", "Bandra", "Andheri", "Borivali", "Kurla"],
    "Pune": ["Pune City", "Haveli", "Baramati", "Shirur", "Khed", "Maval"],
    "Nagpur": ["Nagpur Urban", "Nagpur Rural", "Hingna", "Kamptee", "Katol"],
    "Nashik": ["Nashik", "Malegaon", "Sinnar", "Niphad", "Igatpuri"]
  },
  "Gujarat": {
    "Ahmedabad": ["Ahmedabad City", "Daskroi", "Sanand", "Dholka", "Viramgam"],
    "Surat": ["Surat City", "Chorasi", "Olpad", "Bardoli", "Kamrej"],
    "Vadodara": ["Vadodara City", "Padra", "Waghodia", "Savli", "Karjan"]
  },
  "Rajasthan": {
    "Jaipur": ["Jaipur City", "Sanganer", "Amer", "Chaksu", "Bassi"],
    "Jodhpur": ["Jodhpur City", "Luni", "Bilara", "Bhopalgarh", "Osian"],
    "Udaipur": ["Girwa", "Mavli", "Vallabhnagar", "Salumber", "Kherwara"]
  },
  "Madhya Pradesh": {
    "Bhopal": ["Bhopal City", "Huzur", "Berasia"],
    "Indore": ["Indore City", "Sanwer", "Depalpur", "Mhow"],
    "Jabalpur": ["Jabalpur City", "Panagar", "Sihora", "Patan"]
  },
  "Punjab": {
    "Ludhiana": ["Ludhiana East", "Ludhiana West", "Jagraon", "Khanna"],
    "Amritsar": ["Amritsar I", "Amritsar II", "Ajnala", "Baba Bakala"],
    "Jalandhar": ["Jalandhar I", "Jalandhar II", "Phillaur", "Nakodar"]
  },
  "Haryana": {
    "Gurugram": ["Gurugram", "Sohna", "Pataudi", "Farrukhnagar"],
    "Faridabad": ["Faridabad", "Ballabgarh", "Badkhal"],
    "Ambala": ["Ambala City", "Ambala Cantt", "Barara", "Naraingarh"]
  },
  "Chhattisgarh": {
    "Raipur": ["Raipur", "Arang", "Abhanpur", "Tilda"],
    "Bilaspur": ["Bilaspur", "Kota", "Takhatpur", "Bilha"],
    "Durg": ["Durg", "Bhilai", "Patan", "Dhamdha"]
  },
  "Uttarakhand": {
    "Dehradun": ["Dehradun", "Rishikesh", "Vikasnagar", "Chakrata"],
    "Haridwar": ["Haridwar", "Roorkee", "Laksar", "Bhagwanpur"],
    "Nainital": ["Nainital", "Haldwani", "Ramnagar", "Dhari"]
  },
  "Himachal Pradesh": {
    "Shimla": ["Shimla Urban", "Shimla Rural", "Theog", "Rampur"],
    "Kangra": ["Dharamshala", "Kangra", "Palampur", "Nurpur"]
  },
  "Jammu & Kashmir": {
    "Srinagar": ["Srinagar North", "Srinagar South", "Eidgah"],
    "Jammu": ["Jammu Urban", "Jammu Rural", "RS Pura", "Akhnoor"]
  },
  "Andhra Pradesh": {
    "Visakhapatnam": ["Visakhapatnam Urban", "Anakapalle", "Bheemunipatnam"],
    "Vijayawada (NTR)": ["Vijayawada Urban", "Vijayawada Rural", "Nandigama"]
  },
  "Telangana": {
    "Hyderabad": ["Charminar", "Secunderabad", "Khairatabad", "Golconda"],
    "Rangareddy": ["Rajendranagar", "Serilingampally", "Chevella"]
  },
  "Karnataka": {
    "Bengaluru Urban": ["Bengaluru North", "Bengaluru South", "Bengaluru East", "Anekal"],
    "Mysuru": ["Mysuru", "Nanjangud", "Hunsur", "T. Narasipura"]
  },
  "Tamil Nadu": {
    "Chennai": ["Chennai Central", "Chennai North", "Chennai South", "Alandur"],
    "Coimbatore": ["Coimbatore North", "Coimbatore South", "Pollachi"]
  },
  "Kerala": {
    "Thiruvananthapuram": ["Thiruvananthapuram", "Neyyattinkara", "Nedumangad"],
    "Ernakulam (Kochi)": ["Kanayannur", "Kochi", "Aluva", "Paravur"]
  },
  "Goa": {
    "North Goa": ["Panaji", "Mapusa", "Bicholim", "Pernem"],
    "South Goa": ["Margao", "Vasco da Gama", "Ponda", "Quepem"]
  },
  "Sikkim": {
    "East Sikkim (Gangtok)": ["Gangtok", "Pakyong", "Rongli"],
    "West Sikkim": ["Gyalshing", "Soreng"]
  },
  "Meghalaya": {
    "East Khasi Hills (Shillong)": ["Mylliem", "Mawphlang", "Pynursla", "Sohra"]
  },
  "Manipur": {
    "Imphal West": ["Lamphelpat", "Patsoi", "Wangoi"]
  },
  "Mizoram": {
    "Aizawl": ["Aizawl East", "Aizawl West", "Tlangnuam"]
  },
  "Nagaland": {
    "Kohima": ["Kohima Sadar", "Chiephobozou", "Sechu Zubza"]
  },
  "Arunachal Pradesh": {
    "Papum Pare (Itanagar)": ["Itanagar", "Naharlagun", "Doimukh"]
  },
  "Chandigarh": {
    "Chandigarh": ["Chandigarh Sector 1-20", "Chandigarh Sector 21-40", "Chandigarh Sector 41-60"]
  },
  "Puducherry": {
    "Puducherry": ["Puducherry Municipality", "Ozhukarai", "Villianur"]
  }
};

const DISALLOWED_LOCATION_NAMES = new Set(['other', 'others', 'other state', '__other__']);

export function cleanLocationName(value) {
  return String(value || '').trim().replace(/\s+/g, ' ');
}

export function isDisallowedLocationName(value) {
  return DISALLOWED_LOCATION_NAMES.has(cleanLocationName(value).toLowerCase());
}

export function isPaschimbangaAlias(value) {
  const cleaned = cleanLocationName(value).toLowerCase();
  return Boolean(cleaned && PASCHIMBANGA_MATCH_SET.has(cleaned));
}

export function normalizeStateName(value) {
  const cleaned = cleanLocationName(value);
  if (!cleaned) return '';
  if (isPaschimbangaAlias(cleaned)) return CANONICAL_PASCHIMBANGA;
  return cleaned;
}

export function getEquivalentStateNames(state) {
  const cleaned = cleanLocationName(state);
  if (!cleaned) return [];
  if (isPaschimbangaAlias(cleaned)) return [...PASCHIMBANGA_ALIASES];
  return [cleaned];
}

export function isSameState(stateA, stateB) {
  const normA = normalizeStateName(stateA).toLowerCase();
  const normB = normalizeStateName(stateB).toLowerCase();
  return Boolean(normA && normB && normA === normB);
}

export function formatStateLabel(state, lang = 'en') {
  const normalized = normalizeStateName(state);
  if (!normalized) return '';
  if (normalized === CANONICAL_PASCHIMBANGA) {
    if (lang === 'bn') return 'পশ্চিমবঙ্গ';
    if (lang === 'hi') return 'पश्चिमबंग';
    return CANONICAL_PASCHIMBANGA;
  }
  return normalized;
}

export function replaceStateAliasesInText(text, lang = 'en') {
  const raw = String(text || '');
  if (!raw) return '';
  const target = formatStateLabel(CANONICAL_PASCHIMBANGA, lang);
  return raw
    .replace(/\b(?:West\s+Bengal|Paschim\s+Banga|Paschimbanga)\b/gi, target)
    .replace(/পশ্চিমবঙ্গ|पश्चिम\s*बंगाल|पश्चिमबंग/g, target);
}

export function matchesStateSearch(state, queryText) {
  const q = cleanLocationName(queryText).toLowerCase();
  if (!q) return false;
  const variants = new Set([
    ...getEquivalentStateNames(state),
    formatStateLabel(state, 'bn'),
    formatStateLabel(state, 'hi'),
    isPaschimbangaAlias(state) ? 'पश्चिम बंगाल' : '',
  ]);
  return Array.from(variants)
    .filter(Boolean)
    .some((v) => v.toLowerCase().includes(q));
}

function resolveStateKeyInGeoData(state, source) {
  const normalized = normalizeStateName(state);
  if (!normalized || !source) return '';
  if (source[normalized]) return normalized;
  return Object.keys(source).find((k) => isSameState(k, normalized)) || '';
}

/**
 * Normalizes a nested `{ [state]: { [district]: string[] } }` object by trimming
 * names, mapping legacy West Bengal keys to Paschimbanga, and deduplicating entries
 * case-insensitively while preserving casing.
 */
export function normalizeGeoData(raw) {
  if (!raw || typeof raw !== 'object') return {};
  const normalized = {};
  const stateKeyMap = new Map();

  Object.entries(raw).forEach(([rawState, distMap]) => {
    const state = normalizeStateName(rawState);
    if (!state || isDisallowedLocationName(state)) return;
    const stateLower = state.toLowerCase();
    const targetStateName = stateKeyMap.get(stateLower) || state;
    if (!stateKeyMap.has(stateLower)) {
      stateKeyMap.set(stateLower, targetStateName);
      normalized[targetStateName] = {};
    }

    const nextDists = normalized[targetStateName];
    const distKeyMap = new Map(Object.keys(nextDists).map((d) => [d.toLowerCase(), d]));

    if (distMap && typeof distMap === 'object') {
      Object.entries(distMap).forEach(([rawDist, rawBlocks]) => {
        const dist = cleanLocationName(rawDist);
        if (!dist || isDisallowedLocationName(dist)) return;
        const distLower = dist.toLowerCase();
        const targetDistName = distKeyMap.get(distLower) || dist;
        if (!distKeyMap.has(distLower)) {
          distKeyMap.set(distLower, targetDistName);
          nextDists[targetDistName] = [];
        }

        const nextBlocks = nextDists[targetDistName];
        const seenBlocks = new Set(nextBlocks.map((b) => b.toLowerCase()));
        if (Array.isArray(rawBlocks)) {
          rawBlocks.forEach((rawBlock) => {
            const block = cleanLocationName(rawBlock);
            if (!block || isDisallowedLocationName(block)) return;
            const blockKey = block.toLowerCase();
            if (seenBlocks.has(blockKey)) return;
            seenBlocks.add(blockKey);
            nextBlocks.push(block);
          });
        }
      });
    }
  });

  return normalized;
}

export const STATES_LIST = Object.keys(GEO_DATA);

export function getStatesList(geoData = GEO_DATA) {
  return Object.keys(geoData || {});
}

// Get districts for a given state; if no state given, returns all districts across states
export function getDistrictsForState(state, geoData = GEO_DATA) {
  const source = geoData || GEO_DATA;
  const resolvedKey = resolveStateKeyInGeoData(state, source);
  if (resolvedKey && source[resolvedKey]) {
    return Object.keys(source[resolvedKey]);
  }
  const allDistricts = [];
  for (const st of Object.keys(source)) {
    if (source[st]) {
      allDistricts.push(...Object.keys(source[st]));
    }
  }
  return Array.from(new Set(allDistricts));
}

// Get blocks for a given state & district; if state is omitted, searches across all states
export function getBlocksForDistrict(state, district, geoData = GEO_DATA) {
  const source = geoData || GEO_DATA;
  const resolvedKey = resolveStateKeyInGeoData(state, source);
  if (resolvedKey && district && source[resolvedKey] && source[resolvedKey][district]) {
    return source[resolvedKey][district];
  }
  if (district) {
    for (const st of Object.keys(source)) {
      if (source[st] && source[st][district]) {
        return source[st][district];
      }
    }
  }
  return [];
}

// Helper: Given a district name, finds its state
export function findStateForDistrict(district, geoData = GEO_DATA) {
  if (!district) return '';
  const source = geoData || GEO_DATA;
  for (const st of Object.keys(source)) {
    if (source[st] && source[st][district]) {
      return st;
    }
  }
  return '';
}

// Helper: Given a block name, finds its state and district
export function findDistrictAndStateForBlock(block, geoData = GEO_DATA) {
  if (!block) return { state: '', dist: '' };
  const source = geoData || GEO_DATA;
  for (const st of Object.keys(source)) {
    if (source[st]) {
      for (const dist of Object.keys(source[st])) {
        if (Array.isArray(source[st][dist]) && source[st][dist].includes(block)) {
          return { state: st, dist };
        }
      }
    }
  }
  return { state: '', dist: '' };
}
