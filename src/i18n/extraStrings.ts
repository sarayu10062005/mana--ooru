import type { Language } from '../types';

export interface ExtraMessages {
  // Village Selector
  selectVillageTitle: string;
  selectVillageSubtitle: string;
  searchVillagePlaceholder: string;
  allStates: string;
  selectWardLabel: string;
  selectedBadge: string;
  noVillageMatch: string;
  addCustomVillageTitle: string;
  customVillageName: string;
  customMandal: string;
  customDistrict: string;
  customState: string;
  customPincode: string;
  customWard: string;
  saveCustomVillage: string;
  villageUpdatedToast: string;
  changeVillageBtn: string;
  // Reminders & Scheduled Bell
  remindersTab: string;
  alertsTab: string;
  scheduleReminderBtn: string;
  remindMeBtn: string;
  reminderModalTitle: string;
  reminderModalSubtitle: string;
  reminderTitleLabel: string;
  reminderTitlePlaceholder: string;
  reminderNotePlaceholder: string;
  reminderCategoryLabel: string;
  catPension: string;
  catRation: string;
  catUpdate: string;
  catMedicine: string;
  catCustom: string;
  pickDateLabel: string;
  pickTimeLabel: string;
  quickPresetLabel: string;
  preset1Min: string;
  preset5Min: string;
  presetTomorrow9: string;
  presetNextMonth1: string;
  repeatLabel: string;
  repeatNone: string;
  repeatDaily: string;
  repeatWeekly: string;
  repeatMonthly: string;
  speakOnTriggerLabel: string;
  saveReminderBtn: string;
  noReminders: string;
  noRemindersHint: string;
  upcomingRemindersLabel: string;
  completedRemindersLabel: string;
  reminderSavedToast: string;
  reminderFiredBanner: string;
  dismissBtn: string;
  stopBellBtn: string;
  deleteBtn: string;
  futureTimeError: string;
  testRingNow: string;
  // Volunteer scheduled alert
  scheduleToggleLabel: string;
  publishNowLabel: string;
  scheduleForLaterLabel: string;
  scheduledSuccessToast: string;
  upcomingLabel: string;
}

export const EXTRA_UI: Record<Language, ExtraMessages> = {
  en: {
    selectVillageTitle: 'Select Your Village',
    selectVillageSubtitle: 'Choose your village & ward to see local alerts, updates, and reminders.',
    searchVillagePlaceholder: 'Search village, mandal, district, or PIN...',
    allStates: 'All States',
    selectWardLabel: 'Select Ward / Area',
    selectedBadge: 'Selected',
    noVillageMatch: 'No village found in the list. Add your own village below!',
    addCustomVillageTitle: 'Add My Own Village',
    customVillageName: 'Village Name (e.g. Gopalapuram)',
    customMandal: 'Mandal / Block',
    customDistrict: 'District',
    customState: 'State',
    customPincode: 'PIN Code (optional)',
    customWard: 'Ward / Street (optional)',
    saveCustomVillage: 'Select This Village',
    villageUpdatedToast: 'Village updated to',
    changeVillageBtn: 'Change Village',
    remindersTab: 'Reminders',
    alertsTab: 'Alerts',
    scheduleReminderBtn: 'New Date & Time Reminder',
    remindMeBtn: 'Set Reminder',
    reminderModalTitle: 'Schedule Notification Bell',
    reminderModalSubtitle: 'Pick a date and time — the notification bell will ring automatically!',
    reminderTitleLabel: 'Reminder Title',
    reminderTitlePlaceholder: 'e.g. Collect Pension / Take BP Tablet',
    reminderNotePlaceholder: 'Extra note (location, documents, amount...)',
    reminderCategoryLabel: 'Category',
    catPension: 'Pension',
    catRation: 'Ration',
    catUpdate: 'Village Update',
    catMedicine: 'Medicine',
    catCustom: 'Custom',
    pickDateLabel: 'Date',
    pickTimeLabel: 'Time',
    quickPresetLabel: 'Quick Presets',
    preset1Min: '+1 Min (Test)',
    preset5Min: '+5 Min',
    presetTomorrow9: 'Tomorrow 9 AM',
    presetNextMonth1: '1st of Next Month',
    repeatLabel: 'Repeat',
    repeatNone: 'Once',
    repeatDaily: 'Daily',
    repeatWeekly: 'Weekly',
    repeatMonthly: 'Monthly',
    speakOnTriggerLabel: 'Read aloud automatically when bell rings',
    saveReminderBtn: 'Save Scheduled Bell',
    noReminders: 'No scheduled reminders yet',
    noRemindersHint: 'Set a date & time for pension, ration, water timing, or medicines.',
    upcomingRemindersLabel: 'Upcoming Reminders',
    completedRemindersLabel: 'Bell Already Rang',
    reminderSavedToast: 'Notification bell scheduled for',
    reminderFiredBanner: 'Scheduled Reminder Bell!',
    dismissBtn: 'Got it',
    stopBellBtn: 'Stop Ringing',
    deleteBtn: 'Delete',
    futureTimeError: 'Please choose a future date & time.',
    testRingNow: 'Test Bell',
    scheduleToggleLabel: 'When to send alert?',
    publishNowLabel: 'Send Now',
    scheduleForLaterLabel: 'Schedule Date & Time',
    scheduledSuccessToast: 'Alert scheduled! Bell will ring at the chosen time.',
    upcomingLabel: 'Scheduled',
  },
  te: {
    selectVillageTitle: 'మీ గ్రామాన్ని ఎంచుకోండి',
    selectVillageSubtitle: 'స్థానిక అలర్ట్‌లు, వార్తలు మరియు రిమైండర్ల కోసం మీ ఊరు & వార్డును ఎంచుకోండి.',
    searchVillagePlaceholder: 'గ్రామం, మండలం, జిల్లా లేదా పిన్ వెతకండి...',
    allStates: 'అన్ని రాష్ట్రాలు',
    selectWardLabel: 'వార్డు / ప్రాంతం ఎంచుకోండి',
    selectedBadge: 'ఎంచుకున్నారు',
    noVillageMatch: 'లిస్ట్‌లో మీ ఊరు కనిపించలేదు. క్రింద మీ గ్రామాన్ని జోడించండి!',
    addCustomVillageTitle: 'నా గ్రామాన్ని జోడించండి',
    customVillageName: 'గ్రామం పేరు (ఉదా: గోపాలపురం)',
    customMandal: 'మండలం',
    customDistrict: 'జిల్లా',
    customState: 'రాష్ట్రం',
    customPincode: 'పిన్ కోడ్ (ఐచ్ఛికం)',
    customWard: 'వార్డు / వీధి (ఐచ్ఛికం)',
    saveCustomVillage: 'ఈ గ్రామాన్ని ఎంచుకోండి',
    villageUpdatedToast: 'మీ గ్రామం మార్చబడింది:',
    changeVillageBtn: 'గ్రామం మార్చు',
    remindersTab: 'రిమైండర్లు',
    alertsTab: 'అలర్ట్‌లు',
    scheduleReminderBtn: 'కొత్త తేదీ & సమయం రిమైండర్',
    remindMeBtn: 'రిమైండర్ పెట్టు',
    reminderModalTitle: 'నోటిఫికేషన్ బెల్ సెట్ చేయండి',
    reminderModalSubtitle: 'తేదీ & సమయం ఎంచుకోండి — ఆ సమయం రాగానే బెల్ మోగి అలర్ట్ వస్తుంది!',
    reminderTitleLabel: 'రిమైండర్ పేరు',
    reminderTitlePlaceholder: 'ఉదా: పెన్షన్ తీసుకోవాలి / బీపీ టాబ్లెట్ వేసుకోవాలి',
    reminderNotePlaceholder: 'అదనపు వివరాలు (స్థలం, డాక్యుమెంట్లు...)',
    reminderCategoryLabel: 'రకం',
    catPension: 'పెన్షన్',
    catRation: 'రేషన్',
    catUpdate: 'ఊరి వార్త',
    catMedicine: 'మందులు',
    catCustom: 'ఇతర',
    pickDateLabel: 'తేదీ',
    pickTimeLabel: 'సమయం',
    quickPresetLabel: 'త్వరిత ఎంపిక',
    preset1Min: '+1 ని. (టెస్ట్)',
    preset5Min: '+5 ని.',
    presetTomorrow9: 'రేపు ఉ. 9:00',
    presetNextMonth1: 'వచ్చే నెల 1వ తేదీ',
    repeatLabel: 'మళ్లీ మళ్లీ',
    repeatNone: 'ఒక్కసారి',
    repeatDaily: 'ప్రతిరోజూ',
    repeatWeekly: 'వారం వారం',
    repeatMonthly: 'నెల నెలా',
    speakOnTriggerLabel: 'బెల్ మోగినప్పుడు వాయిస్‌తో చదివి వినిపించాలి',
    saveReminderBtn: 'బెల్ రిమైండర్ సేవ్ చేయండి',
    noReminders: 'ఇంకా రిమైండర్లు లేవు',
    noRemindersHint: 'పెన్షన్, రేషన్, నీటి సమయం లేదా మందుల కోసం తేదీ & సమయం సెట్ చేయండి.',
    upcomingRemindersLabel: 'రాబోయే రిమైండర్లు',
    completedRemindersLabel: 'బెల్ మోగినవి',
    reminderSavedToast: 'నోటిఫికేషన్ బెల్ సెట్ అయింది:',
    reminderFiredBanner: 'మీ రిమైండర్ సమయం అయింది!',
    dismissBtn: 'సరే',
    stopBellBtn: 'బెల్ ఆపండి',
    deleteBtn: 'తొలగించు',
    futureTimeError: 'దయచేసి భవిష్యత్ తేదీ & సమయం ఎంచుకోండి.',
    testRingNow: 'టెస్ట్ బెల్',
    scheduleToggleLabel: 'ఎప్పుడు అలర్ట్ పంపాలి?',
    publishNowLabel: 'ఇప్పుడే పంపు',
    scheduleForLaterLabel: 'తేదీ & సమయం సెట్ చెయ్యి',
    scheduledSuccessToast: 'అలర్ట్ షెడ్యూల్ అయింది! ఆ సమయం రాగానే బెల్ మోగుతుంది.',
    upcomingLabel: 'షెడ్యూల్ అయింది',
  },
  hi: {
    selectVillageTitle: 'अपना गाँव चुनें',
    selectVillageSubtitle: 'स्थानीय अलर्ट, खबरों और रिमाइंडर के लिए अपना गाँव व वार्ड चुनें।',
    searchVillagePlaceholder: 'गाँव, मंडल, ज़िला या पिन कोड खोजें...',
    allStates: 'सभी राज्य',
    selectWardLabel: 'वार्ड / क्षेत्र चुनें',
    selectedBadge: 'चयनित',
    noVillageMatch: 'सूची में आपका गाँव नहीं मिला। नीचे अपना गाँव जोड़ें!',
    addCustomVillageTitle: 'मेरा अपना गाँव जोड़ें',
    customVillageName: 'गाँव का नाम (जैसे: गोपालपुरम)',
    customMandal: 'ब्लॉक / मंडल',
    customDistrict: 'ज़िला',
    customState: 'राज्य',
    customPincode: 'पिन कोड (वैकल्पिक)',
    customWard: 'वार्ड / गली (वैकल्पिक)',
    saveCustomVillage: 'यह गाँव चुनें',
    villageUpdatedToast: 'गाँव बदलकर हो गया:',
    changeVillageBtn: 'गाँव बदलें',
    remindersTab: 'रिमाइंडर',
    alertsTab: 'अलर्ट',
    scheduleReminderBtn: 'नया दिनांक व समय रिमाइंडर',
    remindMeBtn: 'रिमाइंडर लगाएं',
    reminderModalTitle: 'नोटिफिकेशन घंटी सेट करें',
    reminderModalSubtitle: 'तारीख़ और समय चुनें — समय होते ही घंटी बजेगी और अलर्ट मिलेगा!',
    reminderTitleLabel: 'रिमाइंडर का नाम',
    reminderTitlePlaceholder: 'जैसे: पेंशन लेनी है / बीपी की दवा लेनी है',
    reminderNotePlaceholder: 'अतिरिक्त जानकारी (स्थान, कागज़ात...)',
    reminderCategoryLabel: 'श्रेणी',
    catPension: 'पेंशन',
    catRation: 'राशन',
    catUpdate: 'गाँव की खबर',
    catMedicine: 'दवाई',
    catCustom: 'अन्य',
    pickDateLabel: 'तारीख़',
    pickTimeLabel: 'समय',
    quickPresetLabel: 'जल्दी चुनें',
    preset1Min: '+1 मि. (टेस्ट)',
    preset5Min: '+5 मि.',
    presetTomorrow9: 'कल सुबह 9:00',
    presetNextMonth1: 'अगले महीने की 1 तारीख़',
    repeatLabel: 'दोहराएं',
    repeatNone: 'एक बार',
    repeatDaily: 'रोज़',
    repeatWeekly: 'हर हफ्ते',
    repeatMonthly: 'हर महीने',
    speakOnTriggerLabel: 'घंटी बजने पर आवाज़ में पढ़कर सुनाएं',
    saveReminderBtn: 'घंटी रिमाइंडर सेव करें',
    noReminders: 'अभी कोई रिमाइंडर नहीं है',
    noRemindersHint: 'पेंशन, राशन, पानी के समय या दवाइयों के लिए तारीख़ व समय चुनें।',
    upcomingRemindersLabel: 'आगामी रिमाइंडर',
    completedRemindersLabel: 'घंटी बज चुकी है',
    reminderSavedToast: 'नोटिफिकेशन घंटी सेट हो गई:',
    reminderFiredBanner: 'आपके रिमाइंडर का समय हो गया!',
    dismissBtn: 'ठीक है',
    stopBellBtn: 'घंटी रोकें',
    deleteBtn: 'हटाएं',
    futureTimeError: 'कृपया आगे की तारीख़ और समय चुनें।',
    testRingNow: 'टेस्ट घंटी',
    scheduleToggleLabel: 'अलर्ट कब भेजें?',
    publishNowLabel: 'अभी भेजें',
    scheduleForLaterLabel: 'तारीख़ व समय सेट करें',
    scheduledSuccessToast: 'अलर्ट शेड्यूल हो गया! समय होने पर घंटी बजेगी।',
    upcomingLabel: 'शेड्यूल',
  },
};
