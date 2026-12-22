import type { Language } from '../types';

export interface UIMessages {
  appName: string;
  tagline: string;
  nonCommercialBadge: string;
  openSourceBadge: string;
  chooseLanguageTitle: string;
  chooseLanguageSubtitle: string;
  continueBtn: string;
  elderMode: string;
  elderModeOn: string;
  notifications: string;
  noNotifications: string;
  markAllRead: string;
  enableAlerts: string;
  alertsEnabled: string;
  alertsBlocked: string;
  navHome: string;
  navWelfare: string;
  navMarket: string;
  navOrders: string;
  navVolunteer: string;
  // Home
  greeting: string;
  homeHeroTitle: string;
  homeHeroSubtitle: string;
  quickActions: string;
  actionPension: string;
  actionRation: string;
  actionGroceries: string;
  actionFood: string;
  actionUpdates: string;
  actionEmergency: string;
  urgentAlertLabel: string;
  viewAll: string;
  listen: string;
  stopListening: string;
  activeOrderBanner: string;
  trackOrder: string;
  popularNearYou: string;
  zeroCommissionNote: string;
  // Welfare
  welfareTitle: string;
  welfareSubtitle: string;
  filterAll: string;
  filterPension: string;
  filterRation: string;
  filterScheme: string;
  statusLive: string;
  statusUpcoming: string;
  statusCollected: string;
  locationLabel: string;
  timingLabel: string;
  docsLabel: string;
  reserveToken: string;
  tokenReservedLabel: string;
  markCollected: string;
  collectedDone: string;
  villageUpdatesTitle: string;
  emergencyTitle: string;
  callNow: string;
  // Market
  marketTitle: string;
  marketSubtitle: string;
  searchPlaceholder: string;
  catAll: string;
  catGroceries: string;
  catFood: string;
  catProduce: string;
  catEssentials: string;
  allShops: string;
  deliveryIn: string;
  min: string;
  addBtn: string;
  outOfStock: string;
  viewCart: string;
  itemsCount: string;
  emptySearch: string;
  // Cart
  cartTitle: string;
  cartEmpty: string;
  cartEmptyHint: string;
  browseMarket: string;
  deliveryDetails: string;
  fullName: string;
  phoneNumber: string;
  addressPlaceholder: string;
  paymentMethod: string;
  payCod: string;
  payUpi: string;
  payCommunity: string;
  orderNotes: string;
  subtotal: string;
  deliveryFee: string;
  freeLabel: string;
  grandTotal: string;
  placeOrder: string;
  orderSuccessTitle: string;
  orderSuccessSub: string;
  // Orders
  ordersTitle: string;
  ordersSubtitle: string;
  noOrders: string;
  noOrdersHint: string;
  orderIdLabel: string;
  stagePlaced: string;
  stagePreparing: string;
  stageOut: string;
  stageDelivered: string;
  volunteerAssigned: string;
  etaLabel: string;
  reorderBtn: string;
  advanceStatusBtn: string;
  // Volunteer
  volunteerTitle: string;
  volunteerSubtitle: string;
  publishAlertCard: string;
  alertTypeLabel: string;
  alertTitlePlaceholder: string;
  alertDescPlaceholder: string;
  alertAmountPlaceholder: string;
  alertLocationPlaceholder: string;
  alertTimingPlaceholder: string;
  publishAlertBtn: string;
  postUpdateCard: string;
  updateCategoryLabel: string;
  updateTitlePlaceholder: string;
  updateBodyPlaceholder: string;
  postUpdateBtn: string;
  addItemCard: string;
  itemNamePlaceholder: string;
  itemUnitPlaceholder: string;
  itemPricePlaceholder: string;
  itemShopLabel: string;
  addItemBtn: string;
  manageOrdersCard: string;
  dataToolsTitle: string;
  exportData: string;
  resetData: string;
  alertPublishedToast: string;
  updatePostedToast: string;
  itemAddedToast: string;
  tokenToast: string;
  footerMission: string;
  localFirstStatus: string;
  serverSyncedStatus: string;
  changeVillage: string;
  saveLabel: string;
}

export const UI: Record<Language, UIMessages> = {
  en: {
    appName: 'ManaOoru',
    tagline: 'Smart Village Community Hub',
    nonCommercialBadge: 'Non-Commercial • ₹0 Commission',
    openSourceBadge: 'Open Source (MIT)',
    chooseLanguageTitle: 'Select Your Language',
    chooseLanguageSubtitle: 'Choose the language you are most comfortable reading and listening in.',
    continueBtn: 'Enter ManaOoru',
    elderMode: 'Elder Mode',
    elderModeOn: 'Elder Mode ON',
    notifications: 'Alerts & Updates',
    noNotifications: 'No alerts yet. Pension, ration & order alerts will appear here.',
    markAllRead: 'Mark all read',
    enableAlerts: 'Enable Instant Phone Alerts',
    alertsEnabled: 'Instant Phone Alerts Active',
    alertsBlocked: 'Notifications blocked in browser settings',
    navHome: 'Home',
    navWelfare: 'Pension & News',
    navMarket: 'Food & Market',
    navOrders: 'Orders',
    navVolunteer: 'Volunteer',
    greeting: 'Welcome back',
    homeHeroTitle: 'City convenience with village care.',
    homeHeroSubtitle: 'Instant pension & ration alerts for elders, village updates, and zero-commission local food & grocery delivery.',
    quickActions: 'Quick Access',
    actionPension: 'Pension Status',
    actionRation: 'Ration Alerts',
    actionGroceries: 'Order Groceries',
    actionFood: 'Order Food',
    actionUpdates: 'Village News',
    actionEmergency: 'Emergency',
    urgentAlertLabel: 'Live Alert Today',
    viewAll: 'View all',
    listen: 'Listen',
    stopListening: 'Stop',
    activeOrderBanner: 'Active Delivery',
    trackOrder: 'Track live',
    popularNearYou: 'Fresh Food & Essentials Nearby',
    zeroCommissionNote: 'Delivered directly by local village volunteers & shops with zero platform fees.',
    welfareTitle: 'Pension, Ration & Village Updates',
    welfareSubtitle: 'Clear, verified alerts with audio read-aloud and queue tokens for senior citizens.',
    filterAll: 'All',
    filterPension: 'Pension',
    filterRation: 'Ration',
    filterScheme: 'Schemes',
    statusLive: 'Available Today',
    statusUpcoming: 'Coming Soon',
    statusCollected: 'Collected',
    locationLabel: 'Location',
    timingLabel: 'Timing',
    docsLabel: 'Bring',
    reserveToken: 'Get Queue Token',
    tokenReservedLabel: 'Your Token',
    markCollected: 'Mark Collected',
    collectedDone: 'Collected',
    villageUpdatesTitle: 'Village Announcements',
    emergencyTitle: 'Emergency & Village Helpline',
    callNow: 'Call',
    marketTitle: 'Village Market & Home Food',
    marketSubtitle: 'Groceries like Blinkit, home-cooked meals like Zomato — 100% local & zero commission.',
    searchPlaceholder: 'Search rice, milk, idli, vegetables, medicines...',
    catAll: 'All',
    catGroceries: 'Groceries',
    catFood: 'Home Food',
    catProduce: 'Fresh Farm',
    catEssentials: 'Essentials',
    allShops: 'All Shops',
    deliveryIn: 'Delivery in',
    min: 'min',
    addBtn: 'ADD',
    outOfStock: 'Out of Stock',
    viewCart: 'View Cart',
    itemsCount: 'items',
    emptySearch: 'No items match your search. Try a different word or category.',
    cartTitle: 'Your Village Basket',
    cartEmpty: 'Your basket is empty',
    cartEmptyHint: 'Add groceries, fresh farm produce, or hot village meals.',
    browseMarket: 'Browse Market',
    deliveryDetails: 'Delivery Details',
    fullName: 'Your Name',
    phoneNumber: 'Phone Number',
    addressPlaceholder: 'House No., Street, Landmark / Ward',
    paymentMethod: 'Payment Method',
    payCod: 'Cash on Delivery',
    payUpi: 'UPI (Demo)',
    payCommunity: 'Volunteer Support (Free for Elders)',
    orderNotes: 'Note for volunteer (optional)',
    subtotal: 'Subtotal',
    deliveryFee: 'Community Delivery',
    freeLabel: 'FREE',
    grandTotal: 'Total Payable',
    placeOrder: 'Place Order',
    orderSuccessTitle: 'Order sent to local volunteer!',
    orderSuccessSub: 'You can track live delivery status in the Orders tab.',
    ordersTitle: 'Your Orders & Live Tracking',
    ordersSubtitle: 'Real-time updates from local shopkeepers and village volunteers.',
    noOrders: 'No orders placed yet',
    noOrdersHint: 'Order fresh food or groceries from the Market tab.',
    orderIdLabel: 'Order',
    stagePlaced: 'Placed',
    stagePreparing: 'Packing / Cooking',
    stageOut: 'On the Way',
    stageDelivered: 'Delivered',
    volunteerAssigned: 'Volunteer',
    etaLabel: 'Est. arrival',
    reorderBtn: 'Reorder',
    advanceStatusBtn: 'Next Step',
    volunteerTitle: 'Community Volunteer Panel',
    volunteerSubtitle: 'Send live pension/ration alerts, post village updates, and manage local deliveries.',
    publishAlertCard: 'Send Pension / Ration Alert',
    alertTypeLabel: 'Alert Type',
    alertTitlePlaceholder: 'e.g. Monthly Old Age Pension Arrived',
    alertDescPlaceholder: 'Instructions for elders, ward timings, or helper info',
    alertAmountPlaceholder: 'e.g. ₹4,000 Cash / 10 kg Rice + 1 kg Dal',
    alertLocationPlaceholder: 'e.g. Gram Panchayat Hall / Ration Shop #1',
    alertTimingPlaceholder: 'e.g. 9:00 AM – 4:00 PM',
    publishAlertBtn: 'Send Live Notification',
    postUpdateCard: 'Post Village Update',
    updateCategoryLabel: 'Category',
    updateTitlePlaceholder: 'e.g. Drinking water supply timing today',
    updateBodyPlaceholder: 'Write clear details for all residents...',
    postUpdateBtn: 'Publish Update',
    addItemCard: 'Add Grocery / Food Item',
    itemNamePlaceholder: 'Item name (e.g. Ragi Mudde Meal)',
    itemUnitPlaceholder: 'Unit (e.g. 1 plate / 1 kg)',
    itemPricePlaceholder: 'Price (₹)',
    itemShopLabel: 'Local Shop',
    addItemBtn: 'Add to Market',
    manageOrdersCard: 'Manage Active Orders',
    dataToolsTitle: 'Open-Source Transparency & Backup',
    exportData: 'Export JSON Data',
    resetData: 'Reset Demo Data',
    alertPublishedToast: 'Live alert sent to all villagers!',
    updatePostedToast: 'Village update published!',
    itemAddedToast: 'New item added to Village Market!',
    tokenToast: 'Queue token reserved! Show it at the counter.',
    footerMission: 'Open-source (MIT) • Non-commercial • Built for everyone, usable offline anytime.',
    localFirstStatus: 'Offline-Ready Local Mode',
    serverSyncedStatus: 'Connected to Village Server',
    changeVillage: 'Village',
    saveLabel: 'Save',
  },
  te: {
    appName: 'మన ఊరు',
    tagline: 'స్మార్ట్ విలేజ్ కమ్యూనిటీ యాప్',
    nonCommercialBadge: 'లాభాపేక్ష లేనిది • ₹0 కమిషన్',
    openSourceBadge: 'ఓపెన్ సోర్స్ (MIT)',
    chooseLanguageTitle: 'మీ భాషను ఎంచుకోండి',
    chooseLanguageSubtitle: 'చదవడానికి మరియు వినడానికి మీకు అనుకూలమైన భాషను ఎంచుకోండి.',
    continueBtn: 'మన ఊరు లోకి వెళ్లండి',
    elderMode: 'పెద్దల మోడ్',
    elderModeOn: 'పెద్దల మోడ్ ఆన్',
    notifications: 'అలర్ట్‌లు & సమాచారం',
    noNotifications: 'ఇంకా అలర్ట్‌లు లేవు. పెన్షన్, రేషన్ మరియు ఆర్డర్ అలర్ట్‌లు ఇక్కడ కనిపిస్తాయి.',
    markAllRead: 'అన్నీ చదివినట్లు గుర్తించు',
    enableAlerts: 'ఫోన్ నోటిఫికేషన్‌లు ఆన్ చేయండి',
    alertsEnabled: 'నోటిఫికేషన్‌లు ఆన్‌లో ఉన్నాయి',
    alertsBlocked: 'బ్రౌజర్ సెట్టింగ్‌లలో నోటిఫికేషన్‌లు బ్లాక్ అయ్యాయి',
    navHome: 'హోమ్',
    navWelfare: 'పెన్షన్ & వార్తలు',
    navMarket: 'ఫుడ్ & మార్కెట్',
    navOrders: 'ఆర్డర్లు',
    navVolunteer: 'వాలంటీర్',
    greeting: 'స్వాగతం',
    homeHeroTitle: 'సిటీ సౌకర్యాలు, మన ఊరి ప్రేమతో.',
    homeHeroSubtitle: 'పెద్దలకు పెన్షన్ & రేషన్ అలర్ట్‌లు, ఊరి సమాచారం, మరియు కమిషన్ లేకుండా ఇంటికే ఫుడ్ & కిరాణా డెలివరీ.',
    quickActions: 'త్వరిత సేవలు',
    actionPension: 'పెన్షన్ వివరాలు',
    actionRation: 'రేషన్ అలర్ట్‌లు',
    actionGroceries: 'కిరాణా ఆర్డర్',
    actionFood: 'ఫుడ్ ఆర్డర్',
    actionUpdates: 'ఊరి వార్తలు',
    actionEmergency: 'అత్యవసరం',
    urgentAlertLabel: 'ఈరోజు ముఖ్య అలర్ట్',
    viewAll: 'అన్నీ చూడండి',
    listen: 'వినండి',
    stopListening: 'ఆపండి',
    activeOrderBanner: 'మీ ఆర్డర్ వస్తోంది',
    trackOrder: 'ట్రాక్ చేయండి',
    popularNearYou: 'మీ దగ్గర తాజా ఫుడ్ & సరుకులు',
    zeroCommissionNote: 'ఎలాంటి కమిషన్ లేకుండా మన ఊరి వాలంటీర్లు & దుకాణాల ద్వారా నేరుగా డెలివరీ.',
    welfareTitle: 'పెన్షన్, రేషన్ & ఊరి సమాచారం',
    welfareSubtitle: 'పెద్దలు సులభంగా అర్థం చేసుకునేలా వాయిస్ (వినండి) మరియు క్యూ టోకెన్ సదుపాయం.',
    filterAll: 'అన్నీ',
    filterPension: 'పెన్షన్',
    filterRation: 'రేషన్',
    filterScheme: 'పథకాలు',
    statusLive: 'ఈరోజు అందుబాటులో ఉంది',
    statusUpcoming: 'త్వరలో వస్తుంది',
    statusCollected: 'తీసుకున్నాము',
    locationLabel: 'స్థలం',
    timingLabel: 'సమయం',
    docsLabel: 'తీసుకెళ్లాల్సినవి',
    reserveToken: 'క్యూ టోకెన్ తీసుకోండి',
    tokenReservedLabel: 'మీ టోకెన్',
    markCollected: 'తీసుకున్నట్లు గుర్తించు',
    collectedDone: 'తీసుకున్నాము',
    villageUpdatesTitle: 'గ్రామ ప్రకటనలు',
    emergencyTitle: 'అత్యవసర & గ్రామ ఫోన్ నంబర్లు',
    callNow: 'కాల్',
    marketTitle: 'విలేజ్ మార్కెట్ & ఇంటి భోజనం',
    marketSubtitle: 'Blinkit లాగా కిరాణా, Zomato లాగా వేడి భోజనం — 100% స్థానిక సేవ, కమిషన్ లేదు.',
    searchPlaceholder: 'బియ్యం, పాలు, ఇడ్లీ, కూరగాయలు, మందులు వెతకండి...',
    catAll: 'అన్నీ',
    catGroceries: 'కిరాణా',
    catFood: 'ఇంటి ఫుడ్',
    catProduce: 'తాజా కూరగాయలు',
    catEssentials: 'అవసరాలు',
    allShops: 'అన్ని షాపులు',
    deliveryIn: 'డెలివరీ సమయం',
    min: 'నిమి.',
    addBtn: 'జోడించు',
    outOfStock: 'అందుబాటులో లేదు',
    viewCart: 'కార్ట్ చూడండి',
    itemsCount: 'వస్తువులు',
    emptySearch: 'మీరు వెతికిన వస్తువు కనిపించలేదు. వేరే పదంతో ప్రయత్నించండి.',
    cartTitle: 'మీ ఊరి బుట్ట',
    cartEmpty: 'మీ బుట్ట ఖాళీగా ఉంది',
    cartEmptyHint: 'కిరాణా సరుకులు, తాజా కూరగాయలు లేదా ఇంటి భోజనం జోడించండి.',
    browseMarket: 'మార్కెట్ చూడండి',
    deliveryDetails: 'డెలివరీ వివరాలు',
    fullName: 'మీ పేరు',
    phoneNumber: 'ఫోన్ నంబర్',
    addressPlaceholder: 'ఇంటి నంబర్, వీధి, వార్డు / గుర్తు',
    paymentMethod: 'చెల్లింపు విధానం',
    payCod: 'వచ్చినప్పుడు నగదు (COD)',
    payUpi: 'UPI (డెమో)',
    payCommunity: 'వాలంటీర్ సహాయం (పెద్దలకు ఉచితం)',
    orderNotes: 'వాలంటీర్‌కు సూచన (ఐచ్ఛికం)',
    subtotal: 'వస్తువుల మొత్తం',
    deliveryFee: 'కమ్యూనిటీ డెలివరీ',
    freeLabel: 'ఉచితం',
    grandTotal: 'మొత్తం చెల్లింపు',
    placeOrder: 'ఆర్డర్ చేయండి',
    orderSuccessTitle: 'మీ ఆర్డర్ వాలంటీర్‌కు చేరింది!',
    orderSuccessSub: 'ఆర్డర్ల ట్యాబ్‌లో లైవ్ స్టేటస్ చూడవచ్చు.',
    ordersTitle: 'మీ ఆర్డర్లు & లైవ్ ట్రాకింగ్',
    ordersSubtitle: 'స్థానిక దుకాణాలు & గ్రామ వాలంటీర్ల నుండి రియల్-టైమ్ సమాచారం.',
    noOrders: 'ఇంకా ఆర్డర్లు లేవు',
    noOrdersHint: 'మార్కెట్ ట్యాబ్ నుండి ఫుడ్ లేదా కిరాణా ఆర్డర్ చేయండి.',
    orderIdLabel: 'ఆర్డర్',
    stagePlaced: 'ఆర్డర్ అయింది',
    stagePreparing: 'సిద్ధమవుతోంది',
    stageOut: 'దారిలో ఉంది',
    stageDelivered: 'చేరింది',
    volunteerAssigned: 'వాలంటీర్',
    etaLabel: 'చేరే సమయం',
    reorderBtn: 'మళ్లీ ఆర్డర్',
    advanceStatusBtn: 'తదుపరి దశ',
    volunteerTitle: 'గ్రామ వాలంటీర్ ప్యానెల్',
    volunteerSubtitle: 'పెన్షన్/రేషన్ అలర్ట్‌లు పంపండి, ఊరి వార్తలు పోస్ట్ చేయండి, ఆర్డర్లు నిర్వహించండి.',
    publishAlertCard: 'పెన్షన్ / రేషన్ అలర్ట్ పంపండి',
    alertTypeLabel: 'అలర్ట్ రకం',
    alertTitlePlaceholder: 'ఉదా: నెలవారీ వృద్ధాప్య పెన్షన్ వచ్చింది',
    alertDescPlaceholder: 'పెద్దలకు సూచనలు, వార్డు సమయాలు లేదా సహాయం వివరాలు',
    alertAmountPlaceholder: 'ఉదా: ₹4,000 నగదు / 10 కి. బియ్యం + 1 కి. పప్పు',
    alertLocationPlaceholder: 'ఉదా: గ్రామ పంచాయతీ హాల్ / రేషన్ షాప్ #1',
    alertTimingPlaceholder: 'ఉదా: ఉదయం 9:00 – సాయంత్రం 4:00',
    publishAlertBtn: 'లైవ్ నోటిఫికేషన్ పంపండి',
    postUpdateCard: 'ఊరి వార్త పోస్ట్ చేయండి',
    updateCategoryLabel: 'వర్గం',
    updateTitlePlaceholder: 'ఉదా: ఈరోజు తాగునీటి సరఫరా సమయం',
    updateBodyPlaceholder: 'గ్రామస్థుల కోసం స్పష్టమైన వివరాలు రాయండి...',
    postUpdateBtn: 'ప్రకటన పంపండి',
    addItemCard: 'కొత్త కిరాణా / ఫుడ్ వస్తువు జోడించండి',
    itemNamePlaceholder: 'వస్తువు పేరు (ఉదా: రాగి సంగటి భోజనం)',
    itemUnitPlaceholder: 'యూనిట్ (ఉదా: 1 ప్లేట్ / 1 కిలో)',
    itemPricePlaceholder: 'ధర (₹)',
    itemShopLabel: 'స్థానిక షాప్',
    addItemBtn: 'మార్కెట్‌లో జోడించు',
    manageOrdersCard: 'ఆర్డర్లను నిర్వహించండి',
    dataToolsTitle: 'ఓపెన్ సోర్స్ డేటా & బ్యాకప్',
    exportData: 'JSON డేటా ఎగుమతి',
    resetData: 'డెమో డేటా రీసెట్',
    alertPublishedToast: 'గ్రామస్థులందరికీ లైవ్ అలర్ట్ పంపబడింది!',
    updatePostedToast: 'ఊరి ప్రకటన ప్రచురించబడింది!',
    itemAddedToast: 'మార్కెట్‌లో కొత్త వస్తువు చేర్చబడింది!',
    tokenToast: 'క్యూ టోకెన్ రిజర్వ్ అయింది! కౌంటర్ వద్ద చూపించండి.',
    footerMission: 'ఓపెన్ సోర్స్ (MIT) • లాభాపేక్ష లేనిది • ఆఫ్‌లైన్‌లో కూడా అందరికీ అందుబాటులో.',
    localFirstStatus: 'ఆఫ్‌లైన్ లోకల్ మోడ్',
    serverSyncedStatus: 'విలేజ్ సర్వర్‌తో కనెక్ట్ అయింది',
    changeVillage: 'గ్రామం',
    saveLabel: 'సేవ్',
  },
  hi: {
    appName: 'हमारा गाँव',
    tagline: 'स्मार्ट गाँव कम्युनिटी हब',
    nonCommercialBadge: 'गैर-व्यावसायिक • ₹0 कमीशन',
    openSourceBadge: 'ओपन सोर्स (MIT)',
    chooseLanguageTitle: 'अपनी भाषा चुनें',
    chooseLanguageSubtitle: 'पढ़ने और सुनने के लिए अपनी पसंदीदा भाषा चुनें।',
    continueBtn: 'हमारा गाँव में प्रवेश करें',
    elderMode: 'वरिष्ठ मोड',
    elderModeOn: 'वरिष्ठ मोड चालू',
    notifications: 'अलर्ट और सूचनाएं',
    noNotifications: 'अभी कोई अलर्ट नहीं है। पेंशन, राशन और ऑर्डर अलर्ट यहाँ दिखेंगे।',
    markAllRead: 'सभी पढ़ा हुआ मानें',
    enableAlerts: 'फ़ोन नोटिफिकेशन चालू करें',
    alertsEnabled: 'फ़ोन अलर्ट सक्रिय हैं',
    alertsBlocked: 'ब्राउज़र सेटिंग में नोटिफिकेशन बंद हैं',
    navHome: 'होम',
    navWelfare: 'पेंशन व खबरें',
    navMarket: 'फ़ूड व मार्केट',
    navOrders: 'ऑर्डर',
    navVolunteer: 'वॉलंटियर',
    greeting: 'स्वागत है',
    homeHeroTitle: 'शहर जैसी सुविधा, गाँव की देखभाल के साथ।',
    homeHeroSubtitle: 'बुजुर्गों के लिए पेंशन व राशन अलर्ट, गाँव की ताज़ा खबरें और बिना कमीशन घर तक भोजन व किराना डिलीवरी।',
    quickActions: 'त्वरित सेवाएं',
    actionPension: 'पेंशन स्थिति',
    actionRation: 'राशन अलर्ट',
    actionGroceries: 'किराना ऑर्डर',
    actionFood: 'खाना ऑर्डर',
    actionUpdates: 'गाँव की खबरें',
    actionEmergency: 'आपातकाल',
    urgentAlertLabel: 'आज का मुख्य अलर्ट',
    viewAll: 'सभी देखें',
    listen: 'सुनें',
    stopListening: 'रोकें',
    activeOrderBanner: 'ऑर्डर आ रहा है',
    trackOrder: 'लाइव ट्रैक करें',
    popularNearYou: 'आपके पास ताज़ा भोजन और सामान',
    zeroCommissionNote: 'स्थानीय गाँव के वॉलंटियर और दुकानों द्वारा बिना किसी प्लेटफॉर्म शुल्क के सीधी डिलीवरी।',
    welfareTitle: 'पेंशन, राशन और गाँव की खबरें',
    welfareSubtitle: 'बुजुर्गों के लिए आवाज़ (सुनें) और कतार टोकन सुविधा के साथ सटीक जानकारी।',
    filterAll: 'सभी',
    filterPension: 'पेंशन',
    filterRation: 'राशन',
    filterScheme: 'योजनाएं',
    statusLive: 'आज उपलब्ध',
    statusUpcoming: 'जल्द आ रहा है',
    statusCollected: 'प्राप्त किया',
    locationLabel: 'स्थान',
    timingLabel: 'समय',
    docsLabel: 'साथ लाएं',
    reserveToken: 'कतार टोकन लें',
    tokenReservedLabel: 'आपका टोकन',
    markCollected: 'प्राप्त चिह्नित करें',
    collectedDone: 'प्राप्त किया',
    villageUpdatesTitle: 'ग्राम घोषणाएं',
    emergencyTitle: 'आपातकालीन व ग्राम हेल्पलाइन',
    callNow: 'कॉल',
    marketTitle: 'गाँव मार्केट और घर का खाना',
    marketSubtitle: 'Blinkit जैसा किराना, Zomato जैसा घर का खाना — 100% स्थानीय और शून्य कमीशन।',
    searchPlaceholder: 'चावल, दूध, इडली, सब्ज़ी, दवाइयाँ खोजें...',
    catAll: 'सभी',
    catGroceries: 'किराना',
    catFood: 'घर का खाना',
    catProduce: 'ताज़ी सब्ज़ी',
    catEssentials: 'ज़रूरी सामान',
    allShops: 'सभी दुकानें',
    deliveryIn: 'डिलीवरी समय',
    min: 'मिनट',
    addBtn: 'जोड़ें',
    outOfStock: 'स्टॉक समाप्त',
    viewCart: 'टोकरी देखें',
    itemsCount: 'सामान',
    emptySearch: 'आपकी खोज से कोई सामान नहीं मिला। दूसरा शब्द आज़माएं।',
    cartTitle: 'आपकी गाँव टोकरी',
    cartEmpty: 'आपकी टोकरी खाली है',
    cartEmptyHint: 'किराना, ताज़ी सब्ज़ियाँ या गर्म घर का खाना जोड़ें।',
    browseMarket: 'मार्केट देखें',
    deliveryDetails: 'डिलीवरी विवरण',
    fullName: 'आपका नाम',
    phoneNumber: 'फ़ोन नंबर',
    addressPlaceholder: 'मकान नं., गली, वार्ड / पहचान',
    paymentMethod: 'भुगतान का तरीका',
    payCod: 'कैश ऑन डिलीवरी',
    payUpi: 'UPI (डेमो)',
    payCommunity: 'वॉलंटियर मदद (बुजुर्गों के लिए निःशुल्क)',
    orderNotes: 'वॉलंटियर के लिए नोट (वैकल्पिक)',
    subtotal: 'उप-कुल',
    deliveryFee: 'कम्युनिटी डिलीवरी',
    freeLabel: 'निःशुल्क',
    grandTotal: 'कुल राशि',
    placeOrder: 'ऑर्डर करें',
    orderSuccessTitle: 'आपका ऑर्डर वॉलंटियर को भेजा गया!',
    orderSuccessSub: 'ऑर्डर टैब में लाइव स्थिति देखें।',
    ordersTitle: 'आपके ऑर्डर और लाइव ट्रैकिंग',
    ordersSubtitle: 'स्थानीय दुकानदारों और गाँव वॉलंटियर से रियल-टाइम अपडेट।',
    noOrders: 'अभी कोई ऑर्डर नहीं है',
    noOrdersHint: 'मार्केट टैब से खाना या किराना ऑर्डर करें।',
    orderIdLabel: 'ऑर्डर',
    stagePlaced: 'ऑर्डर हुआ',
    stagePreparing: 'तैयार हो रहा है',
    stageOut: 'रास्ते में है',
    stageDelivered: 'पहुँच गया',
    volunteerAssigned: 'वॉलंटियर',
    etaLabel: 'अनुमानित समय',
    reorderBtn: 'दोबारा ऑर्डर',
    advanceStatusBtn: 'अगला चरण',
    volunteerTitle: 'कम्युनिटी वॉलंटियर पैनल',
    volunteerSubtitle: 'पेंशन/राशन अलर्ट भेजें, गाँव की खबरें पोस्ट करें और ऑर्डर संभालें।',
    publishAlertCard: 'पेंशन / राशन अलर्ट भेजें',
    alertTypeLabel: 'अलर्ट प्रकार',
    alertTitlePlaceholder: 'जैसे: मासिक वृद्धावस्था पेंशन आ गई है',
    alertDescPlaceholder: 'बुजुर्गों के लिए निर्देश, वार्ड समय या मदद जानकारी',
    alertAmountPlaceholder: 'जैसे: ₹4,000 नकद / 10 कि. चावल + 1 कि. दाल',
    alertLocationPlaceholder: 'जैसे: ग्राम पंचायत भवन / राशन दुकान #1',
    alertTimingPlaceholder: 'जैसे: सुबह 9:00 – शाम 4:00',
    publishAlertBtn: 'लाइव नोटिफिकेशन भेजें',
    postUpdateCard: 'गाँव की खबर पोस्ट करें',
    updateCategoryLabel: 'श्रेणी',
    updateTitlePlaceholder: 'जैसे: आज पीने के पानी की सप्लाई का समय',
    updateBodyPlaceholder: 'सभी ग्रामवासियों के लिए स्पष्ट जानकारी लिखें...',
    postUpdateBtn: 'सूचना प्रकाशित करें',
    addItemCard: 'नया किराना / खाना जोड़ें',
    itemNamePlaceholder: 'सामान का नाम (जैसे: रागी भोजन थाली)',
    itemUnitPlaceholder: 'इकाई (जैसे: 1 प्लेट / 1 किग्रा)',
    itemPricePlaceholder: 'कीमत (₹)',
    itemShopLabel: 'स्थानीय दुकान',
    addItemBtn: 'मार्केट में जोड़ें',
    manageOrdersCard: 'सक्रिय ऑर्डर संभालें',
    dataToolsTitle: 'ओपन सोर्स डेटा और बैकअप',
    exportData: 'JSON डेटा एक्सपोर्ट',
    resetData: 'डेमो डेटा रीसेट',
    alertPublishedToast: 'सभी ग्रामवासियों को लाइव अलर्ट भेज दिया गया!',
    updatePostedToast: 'गाँव की सूचना प्रकाशित हुई!',
    itemAddedToast: 'मार्केट में नया सामान जोड़ा गया!',
    tokenToast: 'कतार टोकन आरक्षित हो गया! काउंटर पर दिखाएं।',
    footerMission: 'ओपन सोर्स (MIT) • गैर-व्यावसायिक • ऑफ़लाइन भी सभी के लिए उपयोगी।',
    localFirstStatus: 'ऑफ़लाइन लोकल मोड',
    serverSyncedStatus: 'गाँव सर्वर से जुड़ा हुआ',
    changeVillage: 'गाँव',
    saveLabel: 'सहेजें',
  },
};
