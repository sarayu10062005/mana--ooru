export type Language = 'te' | 'en' | 'hi';

export interface LocalizedText {
  en: string;
  te: string;
  hi: string;
}

export interface VillageOption {
  id: string;
  name: string;
  mandal: string;
  district: string;
  state: string;
  pincode: string;
  wards: string[];
  isCustom?: boolean;
}

export type ReminderCategory = 'pension' | 'ration' | 'update' | 'medicine' | 'custom';
export type ReminderRepeat = 'none' | 'daily' | 'weekly' | 'monthly';

export interface ScheduledReminder {
  id: string;
  title: string;
  note: string;
  category: ReminderCategory;
  scheduledFor: number; // epoch ms
  repeat: ReminderRepeat;
  speakOnTrigger: boolean;
  fired: boolean;
  firedAt?: number;
  createdAt: number;
  villageName?: string;
}

export type ActiveTab = 'home' | 'welfare' | 'market' | 'orders' | 'volunteer';

export type WelfareType = 'pension' | 'ration' | 'scheme';
export type WelfareStatus = 'live' | 'upcoming' | 'collected';

export type StaffRole = 'panchayat' | 'ration' | 'health' | 'volunteer';

export interface StaffSession {
  token: string;
  name: string;
  role: StaffRole;
  roleLabel: string;
  loginAt: number;
}

export interface AuditEntry {
  id: string;
  action: string;
  summary: string;
  actorName: string;
  actorRole: StaffRole;
  villageScope: string;
  timestamp: number;
}

export interface ScheduledBroadcast {
  id: string;
  type: WelfareType;
  title: LocalizedText;
  description: LocalizedText;
  amountOrQuota: LocalizedText;
  location: LocalizedText;
  timing: LocalizedText;
  villageScope: string; // 'ALL' or specific village name
  scheduledFor: number;
  createdBy: string;
  createdRole: StaffRole;
  createdAt: number;
}

export interface WelfareAlert {
  id: string;
  type: WelfareType;
  status: WelfareStatus;
  title: LocalizedText;
  description: LocalizedText;
  amountOrQuota: LocalizedText;
  location: LocalizedText;
  timing: LocalizedText;
  dateLabel: string;
  documents: LocalizedText;
  urgent?: boolean;
  tokenReserved?: number | null;
  villageScope?: string; // 'ALL' or specific village name
  verifiedBy?: string;
  verifiedRole?: StaffRole;
  createdAt: number;
}

export type UpdateCategory = 'power' | 'water' | 'health' | 'panchayat' | 'weather' | 'event';

export interface VillageUpdate {
  id: string;
  category: UpdateCategory;
  title: LocalizedText;
  body: LocalizedText;
  postedBy: LocalizedText;
  timeAgo: LocalizedText;
  urgent?: boolean;
  villageScope?: string;
  verifiedBy?: string;
  verifiedRole?: StaffRole;
  createdAt: number;
}

export interface EmergencyContact {
  id: string;
  role: LocalizedText;
  name: LocalizedText;
  phone: string;
  available: LocalizedText;
  color: string;
}

export type MarketCategory = 'all' | 'groceries' | 'food' | 'produce' | 'essentials';

export interface Shop {
  id: string;
  name: LocalizedText;
  tagline: LocalizedText;
  category: Exclude<MarketCategory, 'all'>;
  deliveryMinutes: number;
  rating: number;
  openNow: boolean;
  accentBg: string;
  accentText: string;
}

export interface Product {
  id: string;
  shopId: string;
  category: Exclude<MarketCategory, 'all'>;
  name: LocalizedText;
  unit: LocalizedText;
  description: LocalizedText;
  price: number;
  mrp?: number;
  emoji: string;
  bgTint: string;
  inStock: boolean;
  isVeg: boolean;
  tag?: LocalizedText;
}

export interface CartItem {
  productId: string;
  quantity: number;
}

export type OrderStatus = 'placed' | 'preparing' | 'out_for_delivery' | 'delivered';
export type PaymentMethod = 'cod' | 'upi' | 'community_free';

export interface OrderItemSnapshot {
  productId: string;
  name: LocalizedText;
  price: number;
  quantity: number;
  unit: LocalizedText;
  emoji: string;
}

export interface UserProfile {
  id: string;
  name: string;
  phone: string;
  email: string;
  authMethod: 'phone' | 'email';
  villageName: string;
  wardName: string;
  houseAddress: string;
  registeredAt: number;
}

export interface Order {
  id: string;
  items: OrderItemSnapshot[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  deliveryAddress: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  villageName?: string;
  volunteerName: string;
  volunteerPhone: string;
  etaMinutes: number;
  createdAt: number;
  notes?: string;
}

export interface AppNotification {
  id: string;
  kind: 'pension' | 'ration' | 'update' | 'order' | 'reminder';
  title: LocalizedText;
  body: LocalizedText;
  timestamp: number;
  read: boolean;
  urgent?: boolean;
  villageScope?: string;
}

export interface AppState {
  villageName: string;
  wardName: string;
  language: Language;
  languageChosen: boolean;
  elderMode: boolean;
  welfareAlerts: WelfareAlert[];
  villageUpdates: VillageUpdate[];
  shops: Shop[];
  products: Product[];
  cart: CartItem[];
  orders: Order[];
  notifications: AppNotification[];
  customerName: string;
  customerPhone: string;
  deliveryAddress: string;
  tokenCounter: number;
}
