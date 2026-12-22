import type { Language, StaffRole } from '../types';

export interface RoleMessages {
  staffBtn: string;
  staffPanelNav: string;
  loginTitle: string;
  loginSubtitle: string;
  chooseRoleLabel: string;
  enterPinLabel: string;
  loginBtn: string;
  invalidPinError: string;
  demoHint: string;
  logoutBtn: string;
  loggedInAs: string;
  verifiedBadge: string;
  villageScopeLabel: string;
  thisVillageOnly: string;
  allVillagesOption: string;
  scheduledQueueTitle: string;
  noScheduledQueue: string;
  cancelBtn: string;
  auditLogTitle: string;
  noAuditYet: string;
  staffOnlyNotice: string;
  openStaffLoginBtn: string;
  roles: Record<StaffRole, { label: string; desc: string; demoPin: string }>;
  villagerEasyNote: string;
}

export const ROLE_UI: Record<Language, RoleMessages> = {
  en: {
    staffBtn: 'Staff',
    staffPanelNav: 'Staff Panel',
    loginTitle: 'Volunteer / Staff Login',
    loginSubtitle: 'Normal villagers do NOT need login. Only authorized village staff enter alerts.',
    chooseRoleLabel: 'Choose Your Role',
    enterPinLabel: 'Enter 4-Digit PIN',
    loginBtn: 'Unlock Staff Panel',
    invalidPinError: 'Wrong PIN for this role. Please try again.',
    demoHint: 'Demo PINs shown below each role (change via STAFF_PINS env in production).',
    logoutBtn: 'Exit Staff Mode',
    loggedInAs: 'Signed in as',
    verifiedBadge: 'Verified Official',
    villageScopeLabel: 'Send alert to',
    thisVillageOnly: 'This Village Only',
    allVillagesOption: 'All Villages',
    scheduledQueueTitle: 'Pending Scheduled Village Alerts',
    noScheduledQueue: 'No scheduled village alerts waiting.',
    cancelBtn: 'Cancel',
    auditLogTitle: 'Transparency Audit Log',
    noAuditYet: 'Actions by verified staff will be logged here.',
    staffOnlyNotice: 'This panel is for authorized volunteers & panchayat staff only.',
    openStaffLoginBtn: 'Staff PIN Login',
    villagerEasyNote: 'Villager Mode • No login needed',
    roles: {
      panchayat: { label: 'Panchayat / Sarpanch', desc: 'Pension, Gram Sabha & Notices', demoPin: '1111' },
      ration: { label: 'Ration Dealer', desc: 'Ration Stock & Timing Alerts', demoPin: '2222' },
      health: { label: 'ASHA / Health', desc: 'Health Camps & Medical Info', demoPin: '3333' },
      volunteer: { label: 'Volunteer / Shop', desc: 'Market Items & Deliveries', demoPin: '4444' },
    },
  },
  te: {
    staffBtn: 'స్టాఫ్',
    staffPanelNav: 'స్టాఫ్ ప్యానెల్',
    loginTitle: 'వాలంటీర్ / స్టాఫ్ లాగిన్',
    loginSubtitle: 'సాధారణ గ్రామస్థులకు లాగిన్ అవసరం లేదు. అధికారిక సిబ్బంది మాత్రమే అలర్ట్‌లు పంపగలరు.',
    chooseRoleLabel: 'మీ బాధ్యత ఎంచుకోండి',
    enterPinLabel: '4 అంకెల PIN నమోదు చేయండి',
    loginBtn: 'ప్యానెల్ ఓపెన్ చేయండి',
    invalidPinError: 'ఈ రోల్‌కు తప్పు PIN. మళ్లీ ప్రయత్నించండి.',
    demoHint: 'డెమో PINలు ప్రతి కార్డ్ క్రింద చూపించబడ్డాయి (రియల్ లైఫ్‌లో STAFF_PINS తో మార్చవచ్చు).',
    logoutBtn: 'స్టాఫ్ మోడ్ ఆపండి',
    loggedInAs: 'లాగిన్ అయిన వారు',
    verifiedBadge: 'అధికారిక ధృవీకరణ',
    villageScopeLabel: 'ఎవరికి పంపాలి?',
    thisVillageOnly: 'ఈ గ్రామానికి మాత్రమే',
    allVillagesOption: 'అన్ని గ్రామాలకు',
    scheduledQueueTitle: 'షెడ్యూల్ చేసిన గ్రామ అలర్ట్‌లు',
    noScheduledQueue: 'వేచి ఉన్న షెడ్యూల్ అలర్ట్‌లు లేవు.',
    cancelBtn: 'రద్దు',
    auditLogTitle: 'పారదర్శక ఆడిట్ రికార్డ్',
    noAuditYet: 'అధికారిక సిబ్బంది పంపిన ప్రతి అలర్ట్ వివరాలు ఇక్కడ కనిపిస్తాయి.',
    staffOnlyNotice: 'ఈ ప్యానెల్ గ్రామ వాలంటీర్లు & పంచాయతీ సిబ్బంది కోసం మాత్రమే.',
    openStaffLoginBtn: 'స్టాఫ్ PIN లాగిన్',
    villagerEasyNote: 'గ్రామస్థుల మోడ్ • లాగిన్ అవసరం లేదు',
    roles: {
      panchayat: { label: 'పంచాయతీ / సర్పంచ్', desc: 'పెన్షన్, గ్రామ సభ & ప్రకటనలు', demoPin: '1111' },
      ration: { label: 'రేషన్ డీలర్', desc: 'రేషన్ సరుకులు & సమయాలు', demoPin: '2222' },
      health: { label: 'ఆశా / ఆరోగ్యం', desc: 'ఆరోగ్య శిబిరాలు & వైద్య సమాచారం', demoPin: '3333' },
      volunteer: { label: 'వాలంటీర్ / షాప్', desc: 'మార్కెట్ వస్తువులు & డెలివరీలు', demoPin: '4444' },
    },
  },
  hi: {
    staffBtn: 'स्टाफ',
    staffPanelNav: 'स्टाफ पैनल',
    loginTitle: 'वॉलंटियर / स्टाफ लॉगिन',
    loginSubtitle: 'आम ग्रामवासियों को लॉगिन की ज़रूरत नहीं है। केवल अधिकृत स्टाफ ही अलर्ट भेज सकते हैं।',
    chooseRoleLabel: 'अपनी भूमिका चुनें',
    enterPinLabel: '4 अंकों का PIN दर्ज करें',
    loginBtn: 'स्टाफ पैनल खोलें',
    invalidPinError: 'गलत PIN। कृपया फिर से प्रयास करें।',
    demoHint: 'डेमो PIN नीचे दिखाए गए हैं (प्रोडक्शन में STAFF_PINS से बदलें)।',
    logoutBtn: 'स्टाफ मोड बंद करें',
    loggedInAs: 'लॉगिन',
    verifiedBadge: 'सत्यापित आधिकारिक',
    villageScopeLabel: 'अलर्ट किसे भेजें?',
    thisVillageOnly: 'केवल इस गाँव को',
    allVillagesOption: 'सभी गाँवों को',
    scheduledQueueTitle: 'शेड्यूल किए गए ग्राम अलर्ट',
    noScheduledQueue: 'कोई शेड्यूल अलर्ट लंबित नहीं है।',
    cancelBtn: 'रद्द करें',
    auditLogTitle: 'पारदर्शी ऑडिट लॉग',
    noAuditYet: 'सत्यापित स्टाफ की हर गतिविधि यहाँ दिखेगी।',
    staffOnlyNotice: 'यह पैनल केवल अधिकृत वॉलंटियर और पंचायत स्टाफ के लिए है।',
    openStaffLoginBtn: 'स्टाफ PIN लॉगिन',
    villagerEasyNote: 'ग्रामवासी मोड • लॉगिन आवश्यक नहीं',
    roles: {
      panchayat: { label: 'पंचायत / सरपंच', desc: 'पेंशन, ग्राम सभा और सूचनाएं', demoPin: '1111' },
      ration: { label: 'राशन डीलर', desc: 'राशन स्टॉक और समय अलर्ट', demoPin: '2222' },
      health: { label: 'आशा / स्वास्थ्य', desc: 'स्वास्थ्य शिविर और दवा जानकारी', demoPin: '3333' },
      volunteer: { label: 'वॉलंटियर / दुकान', desc: 'मार्केट सामान और डिलीवरी', demoPin: '4444' },
    },
  },
};
