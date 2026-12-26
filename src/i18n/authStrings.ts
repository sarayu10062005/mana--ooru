import type { Language } from '../types';

export interface AuthMessages {
  title: string;
  subtitle: string;
  editProfileTitle: string;
  nameLabel: string;
  namePlaceholder: string;
  signInWithLabel: string;
  phoneTab: string;
  emailTab: string;
  phoneLabel: string;
  phonePlaceholder: string;
  emailLabel: string;
  emailPlaceholder: string;
  villageLabel: string;
  chooseVillageBtn: string;
  houseLabel: string;
  housePlaceholder: string;
  submitBtn: string;
  saveBtn: string;
  signOutBtn: string;
  invalidPhone: string;
  invalidEmail: string;
  invalidName: string;
  registeredToast: string;
  profileUpdatedToast: string;
  orderingAsLabel: string;
  guestLabel: string;
  signInBtn: string;
  registeredUsersTitle: string;
  noUsersYet: string;
  // Village Selector enhancements
  selectBtn: string;
  wardsBtn: string;
  searchOnlineBtn: string;
  searchingOnline: string;
  onlineResultsLabel: string;
  onlineNoResults: string;
  onlineHint: string;
  onlineOfflineError: string;
  quickSelectNote: string;
  useGpsBtn: string;
  detectingGps: string;
  gpsFailed: string;
  liveMatchesLabel: string;
  typeMoreHint: string;
}

export const AUTH_UI: Record<Language, AuthMessages> = {
  en: {
    title: 'Welcome! Register to Continue',
    subtitle: 'Enter your name and phone number or email so local volunteers know who is ordering.',
    editProfileTitle: 'My Account',
    nameLabel: 'Full Name',
    namePlaceholder: 'e.g. Ramesh Kumar / Lakshmi Devi',
    signInWithLabel: 'Sign in using',
    phoneTab: 'Phone Number',
    emailTab: 'Email ID',
    phoneLabel: 'Mobile Number (10 digits)',
    phonePlaceholder: 'e.g. 9848012345',
    emailLabel: 'Email Address',
    emailPlaceholder: 'e.g. ramesh@gmail.com',
    villageLabel: 'Your Village & Ward',
    chooseVillageBtn: 'Choose Village',
    houseLabel: 'House No. / Street / Landmark (optional)',
    housePlaceholder: 'e.g. H.No. 2-44, Near Hanuman Temple',
    submitBtn: 'Register & Enter App',
    saveBtn: 'Save Profile',
    signOutBtn: 'Switch / Log Out',
    invalidPhone: 'Please enter a valid 10-digit mobile number.',
    invalidEmail: 'Please enter a valid email address.',
    invalidName: 'Please enter your full name.',
    registeredToast: 'Registered successfully! Welcome',
    profileUpdatedToast: 'Profile updated!',
    orderingAsLabel: 'Ordering as',
    guestLabel: 'Sign In',
    signInBtn: 'Sign In / Register',
    registeredUsersTitle: 'Registered Villagers',
    noUsersYet: 'No villagers registered yet.',
    selectBtn: 'Select',
    wardsBtn: 'Wards',
    searchOnlineBtn: 'Search All India Villages',
    searchingOnline: 'Searching India Post...',
    onlineResultsLabel: 'Live India Post Results',
    onlineNoResults: 'No matching village found online. You can add it manually below!',
    onlineHint: 'Tip: Enter any 6-digit PIN code or village name to find villages across India.',
    onlineOfflineError: 'Could not reach online village lookup (offline?). Use built-in list or Add My Village.',
    quickSelectNote: 'Tap "Select" to pick immediately, or "Wards" for exact ward. Even small villages work!',
    useGpsBtn: 'Use My Current Location (GPS)',
    detectingGps: 'Finding your exact village...',
    gpsFailed: 'Could not detect location. Allow GPS permission or type your village/PIN above.',
    liveMatchesLabel: 'All-India Villages Found (OSM + India Post)',
    typeMoreHint: 'Search any small village, hamlet, mandal, or 6-digit PIN (e.g. "Shantinagar Gadwal" or "509126").',
  },
  te: {
    title: 'స్వాగతం! రిజిస్ట్రేషన్ చేయండి',
    subtitle: 'ఎవరు ఆర్డర్ చేస్తున్నారో వాలంటీర్లకు తెలియడానికి మీ పేరు మరియు ఫోన్ నంబర్ లేదా ఈమెయిల్ నమోదు చేయండి.',
    editProfileTitle: 'నా ఖాతా (Profile)',
    nameLabel: 'పూర్తి పేరు',
    namePlaceholder: 'ఉదా: రమేష్ కుమార్ / లక్ష్మి దేవి',
    signInWithLabel: 'దేనితో సైన్ ఇన్ అవుతారు?',
    phoneTab: 'ఫోన్ నంబర్',
    emailTab: 'ఈమెయిల్ ID',
    phoneLabel: 'మొబైల్ నంబర్ (10 అంకెలు)',
    phonePlaceholder: 'ఉదా: 9848012345',
    emailLabel: 'ఈమెయిల్ అడ్రస్',
    emailPlaceholder: 'ఉదా: ramesh@gmail.com',
    villageLabel: 'మీ గ్రామం & వార్డు',
    chooseVillageBtn: 'గ్రామం ఎంచుకోండి',
    houseLabel: 'ఇంటి నంబర్ / వీధి / గుర్తు (ఐచ్ఛికం)',
    housePlaceholder: 'ఉదా: ఇంటి నం. 2-44, హనుమాన్ గుడి దగ్గర',
    submitBtn: 'రిజిస్టర్ చేసి యాప్ ఓపెన్ చేయండి',
    saveBtn: 'ప్రొఫైల్ సేవ్ చేయండి',
    signOutBtn: 'వేరే ఖాతా / లాగ్ అవుట్',
    invalidPhone: 'దయచేసి సరైన 10 అంకెల మొబైల్ నంబర్ నమోదు చేయండి.',
    invalidEmail: 'దయచేసి సరైన ఈమెయిల్ అడ్రస్ నమోదు చేయండి.',
    invalidName: 'దయచేసి మీ పూర్తి పేరు నమోదు చేయండి.',
    registeredToast: 'రిజిస్ట్రేషన్ పూర్తయింది! స్వాగతం',
    profileUpdatedToast: 'ప్రొఫైల్ అప్‌డేట్ అయింది!',
    orderingAsLabel: 'ఆర్డర్ చేస్తున్న వారు',
    guestLabel: 'సైన్ ఇన్',
    signInBtn: 'సైన్ ఇన్ / రిజిస్టర్',
    registeredUsersTitle: 'రిజిస్టర్ అయిన గ్రామస్థులు',
    noUsersYet: 'ఇంకా గ్రామస్థులు రిజిస్టర్ కాలేదు.',
    selectBtn: 'ఎంచుకో',
    wardsBtn: 'వార్డులు',
    searchOnlineBtn: 'భారతదేశంలోని అన్ని గ్రామాలు వెతకండి',
    searchingOnline: 'ఇండియా పోస్ట్‌లో వెతుకుతోంది...',
    onlineResultsLabel: 'లైవ్ ఇండియా పోస్ట్ ఫలితాలు',
    onlineNoResults: 'ఆన్లైన్‌లో కనిపించలేదు. క్రింద మీ గ్రామాన్ని నేరుగా జోడించండి!',
    onlineHint: 'చిట్కా: ఏదైనా 6 అంకెల పిన్ కోడ్ లేదా గ్రామం పేరు టైప్ చేసి వెతకండి.',
    onlineOfflineError: 'ఆన్లైన్ వెతుకుడు సాధ్యపడలేదు (ఆఫ్‌లైన్?). క్రింద లిస్ట్ లేదా జోడించు బటన్ వాడండి.',
    quickSelectNote: 'వెంటనే ఎంచుకోవడానికి "ఎంచుకో" నొక్కండి, లేదా వార్డు కోసం "వార్డులు" నొక్కండి.',
    useGpsBtn: 'నా ప్రస్తుత లొకేషన్ వాడండి (GPS)',
    detectingGps: 'మీ గ్రామాన్ని గుర్తిస్తోంది...',
    gpsFailed: 'లొకేషన్ గుర్తించలేకపోయాము. GPS అనుమతి ఇవ్వండి లేదా గ్రామం/పిన్ టైప్ చేయండి.',
    liveMatchesLabel: 'లైవ్‌లో దొరికిన గ్రామాలు (OSM + India Post)',
    typeMoreHint: 'చిన్న గ్రామం, పల్లె, మండలం లేదా 6 అంకెల పిన్ కోడ్ టైప్ చేయండి (ఉదా: "Shantinagar Gadwal" / "509126").',
  },
  hi: {
    title: 'स्वागत है! रजिस्ट्रेशन करें',
    subtitle: 'स्थानीय वॉलंटियर को पता चले कि कौन ऑर्डर कर रहा है, इसलिए अपना नाम और फ़ोन नंबर या ईमेल दर्ज करें।',
    editProfileTitle: 'मेरा खाता (Profile)',
    nameLabel: 'पूरा नाम',
    namePlaceholder: 'जैसे: रमेश कुमार / लक्ष्मी देवी',
    signInWithLabel: 'किससे साइन इन करें?',
    phoneTab: 'फ़ोन नंबर',
    emailTab: 'ईमेल ID',
    phoneLabel: 'मोबाइल नंबर (10 अंक)',
    phonePlaceholder: 'जैसे: 9848012345',
    emailLabel: 'ईमेल पता',
    emailPlaceholder: 'जैसे: ramesh@gmail.com',
    villageLabel: 'आपका गाँव और वार्ड',
    chooseVillageBtn: 'गाँव चुनें',
    houseLabel: 'मकान नं. / गली / पहचान (वैकल्पिक)',
    housePlaceholder: 'जैसे: म.नं. 2-44, हनुमान मंदिर के पास',
    submitBtn: 'रजिस्टर करें और ऐप खोलें',
    saveBtn: 'प्रोफ़ाइल सेव करें',
    signOutBtn: 'दूसरा खाता / लॉग आउट',
    invalidPhone: 'कृपया सही 10 अंकों का मोबाइल नंबर दर्ज करें।',
    invalidEmail: 'कृपया सही ईमेल पता दर्ज करें।',
    invalidName: 'कृपया अपना पूरा नाम दर्ज करें।',
    registeredToast: 'रजिस्ट्रेशन सफल! स्वागत है',
    profileUpdatedToast: 'प्रोफ़ाइल अपडेट हो गई!',
    orderingAsLabel: 'ऑर्डरकर्ता',
    guestLabel: 'साइन इन',
    signInBtn: 'साइन इन / रजिस्टर',
    registeredUsersTitle: 'रजिस्टर्ड ग्रामवासी',
    noUsersYet: 'अभी कोई ग्रामवासी रजिस्टर नहीं हुआ है।',
    selectBtn: 'चुनें',
    wardsBtn: 'वार्ड',
    searchOnlineBtn: 'पूरे भारत के गाँव खोजें',
    searchingOnline: 'इंडिया पोस्ट में खोज रहे हैं...',
    onlineResultsLabel: 'लाइव इंडिया पोस्ट परिणाम',
    onlineNoResults: 'ऑनलाइन कोई गाँव नहीं मिला। नीचे मैन्युअल रूप से जोड़ें!',
    onlineHint: 'सुझाव: भारत के किसी भी गाँव के लिए 6 अंकों का पिन कोड या नाम लिखें।',
    onlineOfflineError: 'ऑनलाइन खोज उपलब्ध नहीं है। नीचे की सूची से चुनें या अपना गाँव जोड़ें।',
    quickSelectNote: 'सीधे चुनने के लिए "चुनें" या वार्ड चुनने के लिए "वार्ड" दबाएं।',
    useGpsBtn: 'मेरी वर्तमान लोकेशन चुनें (GPS)',
    detectingGps: 'आपका गाँव खोजा जा रहा है...',
    gpsFailed: 'लोकेशन नहीं मिली। GPS अनुमति दें या गाँव/पिन कोड लिखें।',
    liveMatchesLabel: 'पूरे भारत से मिले गाँव (OSM + इंडिया पोस्ट)',
    typeMoreHint: 'किसी भी छोटे गाँव, मज़रे या 6 अंकों के पिन कोड से खोजें (जैसे "Shantinagar Gadwal" / "509126")।',
  },
};
