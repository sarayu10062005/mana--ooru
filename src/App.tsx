import { useEffect, useMemo, useRef, useState } from 'react';
import { BellRing, CheckCircle2, HeartHandshake, MapPin, ShieldCheck, Volume2 } from 'lucide-react';
import type {
  ActiveTab,
  AppNotification,
  AppState,
  AuditEntry,
  Language,
  MarketCategory,
  Order,
  OrderStatus,
  PaymentMethod,
  Product,
  ReminderCategory,
  ScheduledBroadcast,
  ScheduledReminder,
  StaffRole,
  StaffSession,
  UpdateCategory,
  UserProfile,
  VillageOption,
  VillageUpdate,
  WelfareAlert,
  WelfareType,
} from './types';
import { EMERGENCY_CONTACTS, INITIAL_STATE } from './data/seedData';
import { UI } from './i18n/translations';
import { EXTRA_UI } from './i18n/extraStrings';
import { ROLE_UI } from './i18n/roleStrings';
import { AUTH_UI } from './i18n/authStrings';
import {
  formatScheduledDateTime,
  getNextRepeatTime,
  getNotificationPermission,
  makeLocalized,
  playNotificationChime,
  playReminderBell,
  requestBrowserNotificationPermission,
  sendBrowserNotification,
  speakText,
  tLoc,
} from './utils/helpers';
import { Header } from './components/Header';
import { BottomNav } from './components/BottomNav';
import { LanguageModal } from './components/LanguageModal';
import { NotificationDrawer } from './components/NotificationDrawer';
import { HomeView } from './components/HomeView';
import { WelfareView } from './components/WelfareView';
import { MarketView } from './components/MarketView';
import { CartDrawer } from './components/CartDrawer';
import { OrdersView } from './components/OrdersView';
import { VolunteerView } from './components/VolunteerView';
import { VillageSelectorModal } from './components/VillageSelectorModal';
import { ReminderModal, type ReminderDraft } from './components/ReminderModal';
import { StaffLoginModal } from './components/StaffLoginModal';
import { ResidentAuthModal } from './components/ResidentAuthModal';

const STORAGE_KEY = 'mana-ooru-state-v2';
const PREFS_KEY = 'mana-ooru-device-prefs-v2';
const STAFF_KEY = 'mana-ooru-staff-session-v1';
const USER_KEY = 'mana-ooru-user-profile-v1';
const CHANNEL_NAME = 'mana-ooru-sync-v2';
const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');
const apiUrl = (path: string) => `${API_BASE}${path}`;

const OFFLINE_DEMO_PINS: Record<StaffRole, { pin: string; name: string }> = {
  panchayat: { pin: '1111', name: 'Gram Panchayat Desk' },
  ration: { pin: '2222', name: 'FPS Ration Dealer' },
  health: { pin: '3333', name: 'ASHA / PHC Staff' },
  volunteer: { pin: '4444', name: 'Village Volunteer' },
};

function matchesVillage(scope: string | undefined, activeVillage: string): boolean {
  if (!scope || scope === 'ALL') return true;
  const s = scope.trim().toLowerCase();
  const v = activeVillage.trim().toLowerCase();
  return s === v || s.includes(v) || v.includes(s);
}

function loadUserProfile(): UserProfile | null {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? (JSON.parse(raw) as UserProfile) : null;
  } catch {
    return null;
  }
}

function loadStaffSession(): StaffSession | null {
  try {
    const raw = localStorage.getItem(STAFF_KEY);
    return raw ? (JSON.parse(raw) as StaffSession) : null;
  } catch {
    return null;
  }
}

interface DevicePrefs {
  collectedAlertIds: string[];
  readNotifIds: string[];
  reservedTokens: Record<string, number>;
  selectedVillageName?: string;
  selectedWardName?: string;
  customVillages: VillageOption[];
  reminders: ScheduledReminder[];
  localNotifications: AppNotification[];
}

function loadDevicePrefs(): DevicePrefs {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (!raw) {
      return {
        collectedAlertIds: [],
        readNotifIds: [],
        reservedTokens: {},
        customVillages: [],
        reminders: [],
        localNotifications: [],
      };
    }
    const p = JSON.parse(raw) as Partial<DevicePrefs>;
    return {
      collectedAlertIds: Array.isArray(p.collectedAlertIds) ? p.collectedAlertIds : [],
      readNotifIds: Array.isArray(p.readNotifIds) ? p.readNotifIds : [],
      reservedTokens: p.reservedTokens && typeof p.reservedTokens === 'object' ? p.reservedTokens : {},
      selectedVillageName: typeof p.selectedVillageName === 'string' ? p.selectedVillageName : undefined,
      selectedWardName: typeof p.selectedWardName === 'string' ? p.selectedWardName : undefined,
      customVillages: Array.isArray(p.customVillages) ? p.customVillages : [],
      reminders: Array.isArray(p.reminders) ? p.reminders : [],
      localNotifications: Array.isArray(p.localNotifications) ? p.localNotifications : [],
    };
  } catch {
    return {
      collectedAlertIds: [],
      readNotifIds: [],
      reservedTokens: {},
      customVillages: [],
      reminders: [],
      localNotifications: [],
    };
  }
}

function loadInitialState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_STATE;
    const parsed = JSON.parse(raw) as Partial<AppState>;
    return {
      ...INITIAL_STATE,
      ...parsed,
      welfareAlerts: parsed.welfareAlerts?.length ? parsed.welfareAlerts : INITIAL_STATE.welfareAlerts,
      villageUpdates: parsed.villageUpdates?.length ? parsed.villageUpdates : INITIAL_STATE.villageUpdates,
      shops: parsed.shops?.length ? parsed.shops : INITIAL_STATE.shops,
      products: parsed.products?.length ? parsed.products : INITIAL_STATE.products,
      orders: parsed.orders ?? INITIAL_STATE.orders,
      notifications: parsed.notifications ?? INITIAL_STATE.notifications,
      cart: parsed.cart ?? [],
    };
  } catch {
    return INITIAL_STATE;
  }
}

interface RemoteSharedPayload {
  villageName?: string;
  welfareAlerts?: WelfareAlert[];
  villageUpdates?: VillageUpdate[];
  shops?: AppState['shops'];
  products?: Product[];
  orders?: Order[];
  notifications?: AppNotification[];
  scheduledBroadcasts?: ScheduledBroadcast[];
  auditLog?: AuditEntry[];
  tokenCounter?: number;
  clients?: number;
}

export function App() {
  const [state, setState] = useState<AppState>(loadInitialState);
  const [devicePrefs, setDevicePrefs] = useState<DevicePrefs>(loadDevicePrefs);
  const [activeTab, setActiveTab] = useState<ActiveTab>('home');
  const [marketCategory, setMarketCategory] = useState<MarketCategory>('all');
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifTab, setNotifTab] = useState<'alerts' | 'reminders'>('alerts');
  const [cartOpen, setCartOpen] = useState(false);
  const [villageModalOpen, setVillageModalOpen] = useState(false);
  const [reminderModalOpen, setReminderModalOpen] = useState(false);
  const [reminderPrefill, setReminderPrefill] = useState<{
    title: string;
    note: string;
    category: ReminderCategory;
  }>({ title: '', note: '', category: 'pension' });
  const [ringingBanner, setRingingBanner] = useState<{
    title: string;
    note: string;
    timestamp: number;
  } | null>(null);
  const [bellRinging, setBellRinging] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [permission, setPermission] = useState<NotificationPermission | 'unsupported'>(getNotificationPermission);
  const [serverConnected, setServerConnected] = useState(false);
  const [connectedDevices, setConnectedDevices] = useState(1);
  const [staffSession, setStaffSession] = useState<StaffSession | null>(loadStaffSession);
  const [staffLoginOpen, setStaffLoginOpen] = useState(false);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(loadUserProfile);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [registeredUsers, setRegisteredUsers] = useState<UserProfile[]>([]);
  const [scheduledBroadcasts, setScheduledBroadcasts] = useState<ScheduledBroadcast[]>([]);
  const [auditLog, setAuditLog] = useState<AuditEntry[]>([]);

  const channelRef = useRef<BroadcastChannel | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const bellTimerRef = useRef<number | null>(null);
  const skipNextBroadcastRef = useRef(false);
  const seenNotifIdsRef = useRef<Set<string>>(new Set(state.notifications.map((n) => n.id)));
  const languageRef = useRef<Language>(state.language);
  const firedGuardRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    languageRef.current = state.language;
  }, [state.language]);

  useEffect(() => {
    try {
      if (staffSession) {
        localStorage.setItem(STAFF_KEY, JSON.stringify(staffSession));
      } else {
        localStorage.removeItem(STAFF_KEY);
      }
    } catch {
      // Ignore
    }
  }, [staffSession]);

  useEffect(() => {
    try {
      if (userProfile) {
        localStorage.setItem(USER_KEY, JSON.stringify(userProfile));
      } else {
        localStorage.removeItem(USER_KEY);
      }
    } catch {
      // Ignore
    }
  }, [userProfile]);

  // Staff Panel fetches registered villagers directory from server (protected)
  useEffect(() => {
    if (!serverConnected || !staffSession) {
      if (userProfile && staffSession) {
        setRegisteredUsers([userProfile]);
      } else {
        setRegisteredUsers([]);
      }
      return;
    }
    fetch(apiUrl('/api/users'), { headers: { 'X-Staff-Token': staffSession.token } })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.ok && Array.isArray(data.users)) {
          setRegisteredUsers(data.users);
        }
      })
      .catch(() => undefined);
  }, [serverConnected, staffSession, userProfile]);

  const t = UI[state.language];
  const ex = EXTRA_UI[state.language];
  const ru = ROLE_UI[state.language];
  const au = AUTH_UI[state.language];

  const activeVillageName = devicePrefs.selectedVillageName || state.villageName;
  const activeWardName = devicePrefs.selectedWardName || state.wardName;

  const staffHeaders = (): Record<string, string> => ({
    'Content-Type': 'application/json',
    ...(staffSession ? { 'X-Staff-Token': staffSession.token } : {}),
  });

  const showToast = (message: string) => {
    setToast(message);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 4000);
  };

  const triggerBellAnimation = (durationMs = 8000) => {
    setBellRinging(true);
    if (bellTimerRef.current) window.clearTimeout(bellTimerRef.current);
    bellTimerRef.current = window.setTimeout(() => setBellRinging(false), durationMs);
  };

  // Sync Elder Mode class & lang onto <html>
  useEffect(() => {
    document.documentElement.classList.toggle('elder-mode', state.elderMode);
    document.documentElement.lang = state.language;
  }, [state.elderMode, state.language]);

  // Persist local device prefs separately
  useEffect(() => {
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify(devicePrefs));
    } catch {
      // Ignore quota errors
    }
  }, [devicePrefs]);

  // Persist full local state for offline-first reliability + cross-tab sync
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }

    if (skipNextBroadcastRef.current) {
      skipNextBroadcastRef.current = false;
      return;
    }

    try {
      channelRef.current?.postMessage({ type: 'SYNC_STATE', state });
    } catch {
      // Ignore if BroadcastChannel was closed during unmount/StrictMode remount
    }
  }, [state]);

  // Scheduled Date & Time Notification Bell Engine (checks every 1 second)
  useEffect(() => {
    const checkDueReminders = () => {
      const now = Date.now();
      const due = devicePrefs.reminders.filter(
        (r) => !r.fired && r.scheduledFor <= now && !firedGuardRef.current.has(r.id)
      );
      if (due.length === 0) return;

      due.forEach((r) => firedGuardRef.current.add(r.id));
      const lang = languageRef.current;

      // Play reminder bell sound + shake header bell
      playReminderBell();
      triggerBellAnimation(15000);

      const first = due[0];
      setRingingBanner({
        title: first.title,
        note: first.note || formatScheduledDateTime(first.scheduledFor, lang),
        timestamp: now,
      });

      const newNotifs: AppNotification[] = due.map((rem) => {
        const bodyText = rem.note || formatScheduledDateTime(rem.scheduledFor, lang);
        sendBrowserNotification(`🔔 ${rem.title}`, bodyText);
        if (rem.speakOnTrigger) {
          speakText(`${EXTRA_UI[lang].reminderFiredBanner}. ${rem.title}. ${rem.note || ''}`, lang, `rem-${rem.id}`);
        }
        return {
          id: `n-rem-${rem.id}-${now}`,
          kind: 'reminder',
          urgent: true,
          title: makeLocalized(`🔔 ${rem.title}`),
          body: makeLocalized(bodyText),
          timestamp: now,
          read: false,
        };
      });

      setDevicePrefs((prev) => {
        const updated: ScheduledReminder[] = [];
        for (const r of prev.reminders) {
          const hit = due.find((d) => d.id === r.id);
          if (!hit) {
            updated.push(r);
            continue;
          }
          // Mark fired
          updated.push({ ...r, fired: true, firedAt: now });
          // Queue next occurrence if repeating
          const nextTime = getNextRepeatTime(r.scheduledFor, r.repeat);
          if (nextTime && nextTime > now) {
            updated.push({
              ...r,
              id: `rem-${now}-${Math.floor(Math.random() * 1000)}`,
              scheduledFor: nextTime,
              fired: false,
              firedAt: undefined,
              createdAt: now,
            });
          }
        }
        return {
          ...prev,
          reminders: updated,
          localNotifications: [...newNotifs, ...prev.localNotifications].slice(0, 40),
        };
      });
    };

    checkDueReminders();
    const timer = window.setInterval(checkDueReminders, 1000);
    return () => window.clearInterval(timer);
  }, [devicePrefs.reminders]);

  // Merge shared server state while preserving this phone's private fields
  const applyRemoteState = (remote: RemoteSharedPayload) => {
    if (typeof remote.clients === 'number' && remote.clients > 0) {
      setConnectedDevices(remote.clients);
    }
    if (Array.isArray(remote.scheduledBroadcasts)) {
      setScheduledBroadcasts(remote.scheduledBroadcasts);
    }
    if (Array.isArray(remote.auditLog)) {
      setAuditLog(remote.auditLog);
    }
    skipNextBroadcastRef.current = true;
    setState((prev) => ({
      ...prev,
      welfareAlerts: Array.isArray(remote.welfareAlerts) ? remote.welfareAlerts : prev.welfareAlerts,
      villageUpdates: Array.isArray(remote.villageUpdates) ? remote.villageUpdates : prev.villageUpdates,
      shops: Array.isArray(remote.shops) && remote.shops.length > 0 ? remote.shops : prev.shops,
      products: Array.isArray(remote.products) && remote.products.length > 0 ? remote.products : prev.products,
      orders: Array.isArray(remote.orders) ? remote.orders : prev.orders,
      notifications: Array.isArray(remote.notifications) ? remote.notifications : prev.notifications,
      tokenCounter: typeof remote.tokenCounter === 'number' ? remote.tokenCounter : prev.tokenCounter,
    }));
  };

  // Trigger real-time chime + bell animation + browser notification + toast once per notification ID
  const triggerAlertEffects = (notif: AppNotification) => {
    if (seenNotifIdsRef.current.has(notif.id)) return;
    seenNotifIdsRef.current.add(notif.id);
    const lang = languageRef.current;
    playNotificationChime();
    triggerBellAnimation(6000);
    sendBrowserNotification(tLoc(notif.title, lang), tLoc(notif.body, lang));
    showToast(tLoc(notif.title, lang));
  };

  // Connect to open-source real-time village server (SSE + REST)
  useEffect(() => {
    let active = true;
    let eventSource: EventSource | null = null;

    async function initLiveSync() {
      try {
        const res = await fetch(apiUrl('/api/health'));
        if (!res.ok || !active) return;
        const health = (await res.json()) as { ok?: boolean; seeded?: boolean; clients?: number };
        if (!health?.ok || !active) return;

        setServerConnected(true);
        if (typeof health.clients === 'number' && health.clients > 0) {
          setConnectedDevices(health.clients);
        }

        if (!health.seeded) {
          const seedRes = await fetch(apiUrl('/api/seed'), {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              villageName: INITIAL_STATE.villageName,
              welfareAlerts: INITIAL_STATE.welfareAlerts,
              villageUpdates: INITIAL_STATE.villageUpdates,
              shops: INITIAL_STATE.shops,
              products: INITIAL_STATE.products,
              orders: INITIAL_STATE.orders,
              notifications: INITIAL_STATE.notifications,
              tokenCounter: INITIAL_STATE.tokenCounter,
            }),
          });
          if (seedRes.ok && active) {
            const seeded = (await seedRes.json()) as { state?: RemoteSharedPayload };
            if (seeded.state) applyRemoteState(seeded.state);
          }
        } else {
          const stateRes = await fetch(apiUrl('/api/state'));
          if (stateRes.ok && active) {
            const remote = (await stateRes.json()) as RemoteSharedPayload;
            if (remote.notifications) {
              remote.notifications.forEach((n) => seenNotifIdsRef.current.add(n.id));
            }
            applyRemoteState(remote);
          }
        }

        if (!active || typeof EventSource === 'undefined') return;
        eventSource = new EventSource(apiUrl('/api/events'));

        eventSource.addEventListener('state', (evt) => {
          try {
            const data = JSON.parse((evt as MessageEvent).data) as RemoteSharedPayload;
            applyRemoteState(data);
          } catch {
            // Ignore malformed event
          }
        });

        eventSource.addEventListener('notification', (evt) => {
          try {
            const notif = JSON.parse((evt as MessageEvent).data) as AppNotification;
            triggerAlertEffects(notif);
          } catch {
            // Ignore malformed event
          }
        });

        eventSource.addEventListener('presence', (evt) => {
          try {
            const data = JSON.parse((evt as MessageEvent).data) as { clients?: number };
            if (typeof data.clients === 'number' && data.clients > 0) {
              setConnectedDevices(data.clients);
            }
          } catch {
            // Ignore malformed event
          }
        });

        eventSource.onopen = () => {
          if (active) setServerConnected(true);
        };
        eventSource.onerror = () => {
          if (active) setServerConnected(false);
        };
      } catch {
        if (active) setServerConnected(false);
      }
    }

    initLiveSync();

    return () => {
      active = false;
      eventSource?.close();
    };
  }, []);

  // Cross-tab real-time sync via BroadcastChannel
  useEffect(() => {
    if (typeof BroadcastChannel === 'undefined') return;
    const channel = new BroadcastChannel(CHANNEL_NAME);
    channelRef.current = channel;
    channel.onmessage = (event) => {
      if (event.data?.type === 'SYNC_STATE' && event.data.state) {
        skipNextBroadcastRef.current = true;
        setState(event.data.state as AppState);
      }
    };
    return () => {
      channel.close();
      if (channelRef.current === channel) {
        channelRef.current = null;
      }
    };
  }, []);

  // Merge per-device collected status, reserved tokens, and VILLAGE-SCOPED filtering
  const displayWelfareAlerts = useMemo<WelfareAlert[]>(() => {
    return state.welfareAlerts
      .filter((a) => matchesVillage(a.villageScope, activeVillageName))
      .map((a) => ({
        ...a,
        status: devicePrefs.collectedAlertIds.includes(a.id) ? 'collected' : a.status,
        tokenReserved: devicePrefs.reservedTokens[a.id] ?? a.tokenReserved ?? null,
      }));
  }, [state.welfareAlerts, devicePrefs, activeVillageName]);

  const displayVillageUpdates = useMemo<VillageUpdate[]>(() => {
    return state.villageUpdates.filter((u) => matchesVillage(u.villageScope, activeVillageName));
  }, [state.villageUpdates, activeVillageName]);

  // Combine scheduled reminder notifications + village-scoped server/local notifications
  const displayNotifications = useMemo<AppNotification[]>(() => {
    const merged = [
      ...devicePrefs.localNotifications,
      ...state.notifications.filter((n) => matchesVillage(n.villageScope, activeVillageName)),
    ];
    merged.sort((a, b) => b.timestamp - a.timestamp);
    return merged.map((n) => ({
      ...n,
      read: n.read || devicePrefs.readNotifIds.includes(n.id),
    }));
  }, [devicePrefs.localNotifications, devicePrefs.readNotifIds, state.notifications, activeVillageName]);

  const upcomingReminders = useMemo(
    () => devicePrefs.reminders.filter((r) => !r.fired).sort((a, b) => a.scheduledFor - b.scheduledFor),
    [devicePrefs.reminders]
  );

  const unreadCount = useMemo(
    () => displayNotifications.filter((n) => !n.read).length,
    [displayNotifications]
  );

  const cartStats = useMemo(() => {
    return state.cart.reduce(
      (acc, item) => {
        const prod = state.products.find((p) => p.id === item.productId);
        if (!prod) return acc;
        acc.count += item.quantity;
        acc.total += prod.price * item.quantity;
        return acc;
      },
      { count: 0, total: 0 }
    );
  }, [state.cart, state.products]);

  const activeOrders = state.orders.filter((o) => o.status !== 'delivered');
  const liveWelfareCount = displayWelfareAlerts.filter((w) => w.status === 'live').length;

  const pushLocalNotification = (notif: AppNotification) => {
    triggerAlertEffects(notif);
    return notif;
  };

  const handleLanguageChange = (language: Language) => {
    setState((prev) => ({ ...prev, language }));
  };

  const handleConfirmLanguage = () => {
    setState((prev) => ({ ...prev, languageChosen: true }));
    // Next step after language selection is Resident Registration (so we know who is ordering!)
  };

  const handleSubmitProfile = async (draft: Omit<UserProfile, 'id' | 'registeredAt'>) => {
    const localProfile: UserProfile = {
      id: userProfile?.id || `usr-${Date.now()}`,
      ...draft,
      villageName: activeVillageName,
      wardName: activeWardName,
      registeredAt: userProfile?.registeredAt || Date.now(),
    };

    const fullAddr = draft.houseAddress
      ? `${draft.houseAddress}, ${activeWardName}, ${activeVillageName}`
      : `${activeWardName}, ${activeVillageName}`;

    setUserProfile(localProfile);
    setState((prev) => ({
      ...prev,
      customerName: draft.name,
      customerPhone: draft.phone,
      deliveryAddress: fullAddr,
    }));
    setProfileModalOpen(false);
    showToast(`${userProfile ? au.profileUpdatedToast : au.registeredToast} ${draft.name}`);

    if (serverConnected) {
      try {
        const res = await fetch(apiUrl('/api/users/register'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(localProfile),
        });
        if (res.ok) {
          const data = (await res.json()) as { user?: UserProfile };
          if (data.user) setUserProfile(data.user);
        }
      } catch {
        // Offline safe — profile stays saved on device
      }
    }
  };

  const handleSignOutUser = () => {
    setUserProfile(null);
    setProfileModalOpen(false);
    setState((prev) => ({ ...prev, customerName: '', customerPhone: '' }));
  };

  const handleStaffLogin = async (role: StaffRole, pin: string): Promise<{ ok: boolean; error?: string }> => {
    if (serverConnected) {
      try {
        const res = await fetch(apiUrl('/api/staff/login'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ role, pin }),
        });
        const data = (await res.json()) as { ok?: boolean; session?: StaffSession; error?: string };
        if (res.ok && data.ok && data.session) {
          setStaffSession(data.session);
          setActiveTab('volunteer');
          showToast(`${ru.loggedInAs}: ${data.session.name}`);
          return { ok: true };
        }
        return { ok: false, error: data.error || ru.invalidPinError };
      } catch {
        // Fallback to offline demo login if server unreachable
      }
    }

    const demo = OFFLINE_DEMO_PINS[role];
    if (demo.pin !== pin) {
      return { ok: false, error: ru.invalidPinError };
    }
    const offlineSession: StaffSession = {
      token: `offline-${Date.now()}`,
      role,
      name: demo.name,
      roleLabel: ru.roles[role].label,
      loginAt: Date.now(),
    };
    setStaffSession(offlineSession);
    setActiveTab('volunteer');
    showToast(`${ru.loggedInAs}: ${offlineSession.name}`);
    return { ok: true };
  };

  const handleStaffLogout = async () => {
    if (serverConnected && staffSession) {
      fetch(apiUrl('/api/staff/logout'), {
        method: 'POST',
        headers: staffHeaders(),
      }).catch(() => undefined);
    }
    setStaffSession(null);
    if (activeTab === 'volunteer') setActiveTab('home');
    showToast(ru.villagerEasyNote);
  };

  const handleToggleElderMode = () => {
    setState((prev) => ({ ...prev, elderMode: !prev.elderMode }));
  };

  const handleSelectVillage = (village: VillageOption, ward: string) => {
    const label = `${village.name} (${village.district})`;
    setDevicePrefs((prev) => ({
      ...prev,
      selectedVillageName: village.name,
      selectedWardName: ward,
    }));
    setUserProfile((prev) =>
      prev ? { ...prev, villageName: village.name, wardName: ward } : prev
    );
    setState((prev) => ({
      ...prev,
      villageName: label,
      wardName: ward,
      deliveryAddress: userProfile?.houseAddress
        ? `${userProfile.houseAddress}, ${ward}, ${village.name}`
        : `${ward}, ${village.name}`,
    }));
    showToast(`${ex.villageUpdatedToast} ${village.name}`);
  };

  const handleAddCustomVillage = (village: VillageOption, ward: string) => {
    setDevicePrefs((prev) => {
      const exists = prev.customVillages.some(
        (v) => v.name.toLowerCase() === village.name.toLowerCase() && v.pincode === village.pincode
      );
      return {
        ...prev,
        customVillages: exists ? prev.customVillages : [village, ...prev.customVillages],
        selectedVillageName: village.name,
        selectedWardName: ward,
      };
    });
    setUserProfile((prev) =>
      prev ? { ...prev, villageName: village.name, wardName: ward } : prev
    );
    setState((prev) => ({
      ...prev,
      villageName: `${village.name} (${village.district})`,
      wardName: ward,
      deliveryAddress: userProfile?.houseAddress
        ? `${userProfile.houseAddress}, ${ward}, ${village.name}`
        : `${ward}, ${village.name}`,
    }));
    showToast(`${ex.villageUpdatedToast} ${village.name}`);
  };

  const handleSaveReminder = (draft: ReminderDraft) => {
    const newReminder: ScheduledReminder = {
      id: `rem-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      title: draft.title,
      note: draft.note,
      category: draft.category,
      scheduledFor: draft.scheduledFor,
      repeat: draft.repeat,
      speakOnTrigger: draft.speakOnTrigger,
      fired: false,
      createdAt: Date.now(),
      villageName: activeVillageName,
    };
    setDevicePrefs((prev) => ({
      ...prev,
      reminders: [newReminder, ...prev.reminders],
    }));
    showToast(`${ex.reminderSavedToast} ${formatScheduledDateTime(draft.scheduledFor, state.language)}`);
  };

  const handleDeleteReminder = (id: string) => {
    setDevicePrefs((prev) => ({
      ...prev,
      reminders: prev.reminders.filter((r) => r.id !== id),
    }));
  };

  const handleTestBell = () => {
    playReminderBell();
    triggerBellAnimation(6000);
    const title = ex.reminderFiredBanner;
    const note = `${activeVillageName} • ${formatScheduledDateTime(Date.now(), state.language)}`;
    setRingingBanner({ title, note, timestamp: Date.now() });
    sendBrowserNotification(`🔔 ${title}`, note);
    const testNotif: AppNotification = {
      id: `n-test-${Date.now()}`,
      kind: 'reminder',
      urgent: true,
      title: makeLocalized(`🔔 ${title}`),
      body: makeLocalized(note),
      timestamp: Date.now(),
      read: false,
    };
    setDevicePrefs((prev) => ({
      ...prev,
      localNotifications: [testNotif, ...prev.localNotifications].slice(0, 40),
    }));
  };

  const handleRequestPermission = async () => {
    const result = await requestBrowserNotificationPermission();
    setPermission(result);
    if (result === 'granted') {
      sendBrowserNotification(UI[state.language].appName, UI[state.language].alertsEnabled);
      showToast(UI[state.language].alertsEnabled);
    }
  };

  const handleMarkAllRead = () => {
    const allIds = displayNotifications.map((n) => n.id);
    setDevicePrefs((prev) => ({
      ...prev,
      readNotifIds: Array.from(new Set([...prev.readNotifIds, ...allIds])),
    }));
    setBellRinging(false);
  };

  const handleUpdateCart = (productId: string, delta: number) => {
    setState((prev) => {
      const existing = prev.cart.find((c) => c.productId === productId);
      if (!existing && delta > 0) {
        return { ...prev, cart: [...prev.cart, { productId, quantity: delta }] };
      }
      if (!existing) return prev;
      const nextQty = existing.quantity + delta;
      if (nextQty <= 0) {
        return { ...prev, cart: prev.cart.filter((c) => c.productId !== productId) };
      }
      return {
        ...prev,
        cart: prev.cart.map((c) => (c.productId === productId ? { ...c, quantity: nextQty } : c)),
      };
    });
  };

  const handlePlaceOrder = async (payload: {
    customerName: string;
    customerPhone: string;
    customerEmail?: string;
    deliveryAddress: string;
    paymentMethod: PaymentMethod;
    notes: string;
  }) => {
    const snapshots = state.cart
      .map((c) => {
        const prod = state.products.find((p) => p.id === c.productId);
        if (!prod) return null;
        return {
          productId: prod.id,
          name: prod.name,
          price: prod.price,
          quantity: c.quantity,
          unit: prod.unit,
          emoji: prod.emoji,
        };
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x));

    if (snapshots.length === 0) return;

    setState((prev) => ({
      ...prev,
      cart: [],
      customerName: payload.customerName,
      customerPhone: payload.customerPhone,
      deliveryAddress: payload.deliveryAddress,
    }));

    setCartOpen(false);
    setActiveTab('orders');

    if (serverConnected) {
      try {
        const res = await fetch(apiUrl('/api/orders'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...payload, villageName: activeVillageName, items: snapshots }),
        });
        if (res.ok) {
          showToast(t.orderSuccessTitle);
          return;
        }
      } catch {
        // Fall through to local offline order creation
      }
    }

    const subtotal = snapshots.reduce((sum, s) => sum + s.price * s.quantity, 0);
    const orderId = `MO-${Math.floor(1050 + Math.random() * 8900)}`;
    const newOrder: Order = {
      id: orderId,
      items: snapshots,
      subtotal,
      deliveryFee: 0,
      total: subtotal,
      status: 'placed',
      paymentMethod: payload.paymentMethod,
      deliveryAddress: payload.deliveryAddress,
      customerName: payload.customerName,
      customerPhone: payload.customerPhone,
      customerEmail: payload.customerEmail || '',
      villageName: activeVillageName,
      volunteerName: 'Ravi Kumar (Village Volunteer)',
      volunteerPhone: '9848011223',
      etaMinutes: 18,
      createdAt: Date.now(),
      notes: payload.notes,
    };
    const notif = pushLocalNotification({
      id: `n-${Date.now()}`,
      kind: 'order',
      title: {
        en: `Order #${orderId} placed successfully`,
        te: `ఆర్డర్ #${orderId} విజయవంతంగా నమోదైంది`,
        hi: `ऑर्डर #${orderId} सफलतापूर्वक दर्ज हो गया`,
      },
      body: {
        en: `${snapshots.length} items • ₹${subtotal} • Free community delivery`,
        te: `${snapshots.length} వస్తువులు • ₹${subtotal} • ఉచిత డెలివరీ`,
        hi: `${snapshots.length} सामान • ₹${subtotal} • निःशुल्क डिलीवरी`,
      },
      timestamp: Date.now(),
      read: false,
    });
    setState((prev) => ({
      ...prev,
      orders: [newOrder, ...prev.orders],
      notifications: [notif, ...prev.notifications],
    }));
    showToast(t.orderSuccessTitle);
  };

  const handleAdvanceOrder = async (orderId: string) => {
    if (serverConnected) {
      try {
        const res = await fetch(apiUrl(`/api/orders/${encodeURIComponent(orderId)}/advance`), {
          method: 'POST',
          headers: staffHeaders(),
        });
        if (res.ok) return;
        if (res.status === 401) {
          setStaffLoginOpen(true);
          return;
        }
      } catch {
        // Fallback to local
      }
    }

    const sequence: OrderStatus[] = ['placed', 'preparing', 'out_for_delivery', 'delivered'];
    let notifToAdd: AppNotification | null = null;
    setState((prev) => {
      const orders = prev.orders.map((ord) => {
        if (ord.id !== orderId) return ord;
        const nextIdx = Math.min(sequence.indexOf(ord.status) + 1, sequence.length - 1);
        const nextStatus = sequence[nextIdx];
        const nextEta = nextStatus === 'preparing' ? 14 : nextStatus === 'out_for_delivery' ? 7 : 0;

        notifToAdd = {
          id: `n-${Date.now()}`,
          kind: 'order',
          title: {
            en: `Order #${ord.id}: ${nextStatus.replace(/_/g, ' ')}`,
            te: `ఆర్డర్ #${ord.id}: ${nextStatus === 'delivered' ? 'చేరింది' : nextStatus === 'out_for_delivery' ? 'దారిలో ఉంది' : 'సిద్ధమవుతోంది'}`,
            hi: `ऑर्डर #${ord.id}: ${nextStatus === 'delivered' ? 'पहुँच गया' : nextStatus === 'out_for_delivery' ? 'रास्ते में है' : 'तैयार हो रहा है'}`,
          },
          body: {
            en: nextStatus === 'delivered' ? 'Delivered with zero commission.' : `Volunteer ${ord.volunteerName} • ETA ${nextEta}m`,
            te: nextStatus === 'delivered' ? 'ఉచిత కమ్యూనిటీ డెలివరీ పూర్తయింది.' : `వాలంటీర్ ${ord.volunteerName} • ${nextEta} ని.`,
            hi: nextStatus === 'delivered' ? 'निःशुल्क डिलीवरी पूरी हुई।' : `वॉलंटियर ${ord.volunteerName} • ${nextEta} मिनट`,
          },
          timestamp: Date.now(),
          read: false,
        };
        return { ...ord, status: nextStatus, etaMinutes: nextEta };
      });
      return {
        ...prev,
        orders,
        notifications: notifToAdd ? [pushLocalNotification(notifToAdd), ...prev.notifications] : prev.notifications,
      };
    });
  };

  const handleReorder = (order: Order) => {
    setState((prev) => {
      const nextCart = [...prev.cart];
      for (const item of order.items) {
        const idx = nextCart.findIndex((c) => c.productId === item.productId);
        if (idx >= 0) {
          nextCart[idx] = { ...nextCart[idx], quantity: nextCart[idx].quantity + item.quantity };
        } else {
          nextCart.push({ productId: item.productId, quantity: item.quantity });
        }
      }
      return { ...prev, cart: nextCart };
    });
    setCartOpen(true);
  };

  const handleReserveToken = async (alertId: string) => {
    if (serverConnected) {
      try {
        const res = await fetch(apiUrl(`/api/welfare/${encodeURIComponent(alertId)}/token`), {
          method: 'POST',
        });
        if (res.ok) {
          const data = (await res.json()) as { tokenNumber: number };
          setDevicePrefs((prev) => ({
            ...prev,
            reservedTokens: { ...prev.reservedTokens, [alertId]: data.tokenNumber },
          }));
          showToast(`${t.tokenReservedLabel}: #${data.tokenNumber}`);
          playNotificationChime();
          return;
        }
      } catch {
        // Fallback to local token
      }
    }

    const nextToken = state.tokenCounter + 1;
    setState((prev) => ({ ...prev, tokenCounter: nextToken }));
    setDevicePrefs((prev) => ({
      ...prev,
      reservedTokens: { ...prev.reservedTokens, [alertId]: nextToken },
    }));
    showToast(`${t.tokenReservedLabel}: #${nextToken}`);
    playNotificationChime();
  };

  const handleToggleCollected = (alertId: string) => {
    setDevicePrefs((prev) => {
      const exists = prev.collectedAlertIds.includes(alertId);
      return {
        ...prev,
        collectedAlertIds: exists
          ? prev.collectedAlertIds.filter((id) => id !== alertId)
          : [...prev.collectedAlertIds, alertId],
      };
    });
  };

  const handlePublishAlert = async (payload: {
    type: WelfareType;
    title: string;
    description: string;
    amountOrQuota: string;
    location: string;
    timing: string;
    villageScope: string;
    scheduledFor?: number | null;
  }) => {
    if (serverConnected) {
      try {
        const res = await fetch(apiUrl('/api/welfare'), {
          method: 'POST',
          headers: staffHeaders(),
          body: JSON.stringify(payload),
        });
        if (res.ok) {
          if (payload.scheduledFor && payload.scheduledFor > Date.now()) {
            showToast(ex.scheduledSuccessToast);
          } else {
            showToast(t.alertPublishedToast);
            setActiveTab('welfare');
          }
          return;
        }
        if (res.status === 401) {
          setStaffSession(null);
          setStaffLoginOpen(true);
          return;
        }
      } catch {
        // Fallback local
      }
    }

    // Offline fallback: future schedule uses local reminder bell
    if (payload.scheduledFor && payload.scheduledFor > Date.now()) {
      handleSaveReminder({
        title: payload.title,
        note: `${payload.amountOrQuota} • ${payload.location} (${payload.timing})`,
        category: payload.type === 'ration' ? 'ration' : payload.type === 'pension' ? 'pension' : 'update',
        scheduledFor: payload.scheduledFor,
        repeat: 'none',
        speakOnTrigger: true,
      });
      showToast(ex.scheduledSuccessToast);
      setNotifTab('reminders');
      setNotifOpen(true);
      return;
    }

    const newAlert: WelfareAlert = {
      id: `w-${Date.now()}`,
      type: payload.type,
      status: 'live',
      urgent: true,
      title: makeLocalized(payload.title),
      description: makeLocalized(payload.description),
      amountOrQuota: makeLocalized(payload.amountOrQuota),
      location: makeLocalized(payload.location),
      timing: makeLocalized(payload.timing),
      dateLabel: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
      documents: makeLocalized('Aadhaar Card / Ration Card'),
      tokenReserved: null,
      villageScope: payload.villageScope,
      verifiedBy: staffSession?.name || 'Village Volunteer',
      verifiedRole: staffSession?.role || 'volunteer',
      createdAt: Date.now(),
    };
    const notif = pushLocalNotification({
      id: `n-${Date.now()}`,
      kind: payload.type === 'ration' ? 'ration' : payload.type === 'pension' ? 'pension' : 'update',
      urgent: true,
      title: newAlert.title,
      body: makeLocalized(`${payload.amountOrQuota} • ${payload.location}`),
      villageScope: payload.villageScope,
      timestamp: Date.now(),
      read: false,
    });
    setState((prev) => ({
      ...prev,
      welfareAlerts: [newAlert, ...prev.welfareAlerts],
      notifications: [notif, ...prev.notifications],
    }));
    showToast(t.alertPublishedToast);
    setActiveTab('welfare');
  };

  const handleCancelScheduled = async (id: string) => {
    if (serverConnected) {
      await fetch(apiUrl(`/api/scheduled/${encodeURIComponent(id)}`), {
        method: 'DELETE',
        headers: staffHeaders(),
      }).catch(() => undefined);
    }
    setScheduledBroadcasts((prev) => prev.filter((s) => s.id !== id));
  };

  const handlePostUpdate = async (payload: {
    category: UpdateCategory;
    title: string;
    body: string;
    villageScope: string;
  }) => {
    if (serverConnected) {
      try {
        const res = await fetch(apiUrl('/api/updates'), {
          method: 'POST',
          headers: staffHeaders(),
          body: JSON.stringify(payload),
        });
        if (res.ok) {
          setActiveTab('welfare');
          showToast(t.updatePostedToast);
          return;
        }
        if (res.status === 401) {
          setStaffSession(null);
          setStaffLoginOpen(true);
          return;
        }
      } catch {
        // Fallback local
      }
    }

    const upd: VillageUpdate = {
      id: `u-${Date.now()}`,
      category: payload.category,
      title: makeLocalized(payload.title),
      body: makeLocalized(payload.body),
      postedBy: makeLocalized(staffSession?.name || 'Village Volunteer'),
      timeAgo: { en: 'Just now', te: 'ఇప్పుడే', hi: 'अभी' },
      villageScope: payload.villageScope,
      verifiedBy: staffSession?.name || 'Village Volunteer',
      verifiedRole: staffSession?.role || 'volunteer',
      createdAt: Date.now(),
    };
    const notif = pushLocalNotification({
      id: `n-${Date.now()}`,
      kind: 'update',
      title: upd.title,
      body: upd.body,
      villageScope: payload.villageScope,
      timestamp: Date.now(),
      read: false,
    });
    setState((prev) => ({
      ...prev,
      villageUpdates: [upd, ...prev.villageUpdates],
      notifications: [notif, ...prev.notifications],
    }));
    showToast(t.updatePostedToast);
    setActiveTab('welfare');
  };

  const handleAddProduct = async (payload: {
    shopId: string;
    name: string;
    unit: string;
    price: number;
    emoji: string;
  }) => {
    if (serverConnected) {
      try {
        const res = await fetch(apiUrl('/api/products'), {
          method: 'POST',
          headers: staffHeaders(),
          body: JSON.stringify(payload),
        });
        if (res.ok) {
          setActiveTab('market');
          showToast(t.itemAddedToast);
          return;
        }
        if (res.status === 401) {
          setStaffSession(null);
          setStaffLoginOpen(true);
          return;
        }
      } catch {
        // Fallback local
      }
    }

    const shop = state.shops.find((s) => s.id === payload.shopId);
    const prod: Product = {
      id: `p-${Date.now()}`,
      shopId: payload.shopId,
      category: shop?.category || 'groceries',
      name: makeLocalized(payload.name),
      unit: makeLocalized(payload.unit),
      description: makeLocalized('Added directly by local village volunteer.'),
      price: payload.price,
      emoji: payload.emoji,
      bgTint: 'bg-[#FFF5E8]',
      inStock: true,
      isVeg: true,
      tag: { en: 'New', te: 'కొత్తది', hi: 'नया' },
    };
    setState((prev) => ({ ...prev, products: [prod, ...prev.products] }));
    showToast(t.itemAddedToast);
    setActiveTab('market');
  };

  const handleExportData = () => {
    const blob = new Blob([JSON.stringify({ state, devicePrefs }, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mana-ooru-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleResetData = async () => {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(PREFS_KEY);
    setDevicePrefs({
      collectedAlertIds: [],
      readNotifIds: [],
      reservedTokens: {},
      customVillages: [],
      reminders: [],
      localNotifications: [],
    });
    setState({ ...INITIAL_STATE, language: state.language, languageChosen: true });
    if (serverConnected && staffSession) {
      fetch(apiUrl('/api/seed'), {
        method: 'POST',
        headers: staffHeaders(),
        body: JSON.stringify({
          force: true,
          villageName: INITIAL_STATE.villageName,
          welfareAlerts: INITIAL_STATE.welfareAlerts,
          villageUpdates: INITIAL_STATE.villageUpdates,
          shops: INITIAL_STATE.shops,
          products: INITIAL_STATE.products,
          orders: INITIAL_STATE.orders,
          notifications: INITIAL_STATE.notifications,
          tokenCounter: INITIAL_STATE.tokenCounter,
        }),
      }).catch(() => undefined);
    }
    showToast('Demo data reset');
  };

  return (
    <div className="min-h-screen bg-[#F8F7F4] text-[#1A1D1B]">
      <Header
        language={state.language}
        onChangeLanguage={handleLanguageChange}
        villageName={activeVillageName}
        wardName={activeWardName}
        onEditVillage={() => setVillageModalOpen(true)}
        elderMode={state.elderMode}
        onToggleElderMode={handleToggleElderMode}
        unreadCount={unreadCount}
        upcomingReminderCount={upcomingReminders.length}
        bellRinging={bellRinging}
        onOpenNotifications={() => {
          setNotifTab('alerts');
          setNotifOpen(true);
        }}
        cartCount={cartStats.count}
        cartTotal={cartStats.total}
        onOpenCart={() => setCartOpen(true)}
        onGoHome={() => setActiveTab('home')}
        liveConnected={serverConnected}
        connectedDevices={connectedDevices}
        staffSession={staffSession}
        onOpenStaffLogin={() => {
          if (staffSession) {
            setActiveTab('volunteer');
          } else {
            setStaffLoginOpen(true);
          }
        }}
        userProfile={userProfile}
        onOpenProfile={() => setProfileModalOpen(true)}
      />

      <BottomNav
        activeTab={activeTab}
        onSelect={setActiveTab}
        language={state.language}
        activeOrdersCount={activeOrders.length}
        liveWelfareCount={liveWelfareCount}
        isStaff={Boolean(staffSession)}
      />

      <main className="mx-auto max-w-6xl px-4 pt-4 pb-24 sm:px-6 md:pb-10">
        {activeTab === 'home' && (
          <HomeView
            language={state.language}
            villageName={`${activeVillageName}${activeWardName ? ` • ${activeWardName}` : ''}`}
            welfareAlerts={displayWelfareAlerts}
            villageUpdates={displayVillageUpdates}
            products={state.products}
            cart={state.cart}
            activeOrder={activeOrders[0]}
            nextReminder={upcomingReminders[0]}
            onNavigate={setActiveTab}
            onOpenMarketCategory={(cat) => {
              setMarketCategory(cat);
              setActiveTab('market');
            }}
            onUpdateCart={handleUpdateCart}
            onReserveToken={handleReserveToken}
            onOpenReminders={() => {
              setNotifTab('reminders');
              setNotifOpen(true);
            }}
          />
        )}

        {activeTab === 'welfare' && (
          <WelfareView
            language={state.language}
            welfareAlerts={displayWelfareAlerts}
            villageUpdates={displayVillageUpdates}
            emergencyContacts={EMERGENCY_CONTACTS}
            onReserveToken={handleReserveToken}
            onToggleCollected={handleToggleCollected}
            onSetReminder={(prefill) => {
              setReminderPrefill(prefill);
              setReminderModalOpen(true);
            }}
          />
        )}

        {activeTab === 'market' && (
          <MarketView
            language={state.language}
            shops={state.shops}
            products={state.products}
            cart={state.cart}
            initialCategory={marketCategory}
            onCategoryChange={setMarketCategory}
            onUpdateCart={handleUpdateCart}
            onOpenCart={() => setCartOpen(true)}
          />
        )}

        {activeTab === 'orders' && (
          <OrdersView
            language={state.language}
            orders={state.orders}
            onAdvanceOrder={handleAdvanceOrder}
            onReorder={handleReorder}
            onBrowseMarket={() => setActiveTab('market')}
          />
        )}

        {activeTab === 'volunteer' && (
          staffSession ? (
            <VolunteerView
              language={state.language}
              villageName={activeVillageName}
              staffSession={staffSession}
              shops={state.shops}
              orders={state.orders}
              scheduledBroadcasts={scheduledBroadcasts}
              auditLog={auditLog}
              registeredUsers={registeredUsers}
              serverConnected={serverConnected}
              connectedDevices={connectedDevices}
              onLogout={handleStaffLogout}
              onPublishAlert={handlePublishAlert}
              onCancelScheduled={handleCancelScheduled}
              onPostUpdate={handlePostUpdate}
              onAddProduct={handleAddProduct}
              onAdvanceOrder={handleAdvanceOrder}
              onExportData={handleExportData}
              onResetData={handleResetData}
            />
          ) : (
            <div className="mx-auto max-w-md rounded-3xl border border-[#E8E4DC] bg-white p-8 text-center shadow-xs">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E7F4ED] text-[#146C43]">
                <ShieldCheck className="h-7 w-7" />
              </div>
              <h2 className="mt-4 text-lg font-extrabold text-[#1A1D1B]">{ru.loginTitle}</h2>
              <p className="mt-1 text-sm text-[#5C645E]">{ru.staffOnlyNotice}</p>
              <button
                type="button"
                onClick={() => setStaffLoginOpen(true)}
                className="mt-5 rounded-2xl bg-[#146C43] px-5 py-3 text-sm font-extrabold text-white hover:bg-[#0F5132]"
              >
                {ru.openStaffLoginBtn}
              </button>
            </div>
          )
        )}

        {/* Mobile Subtle Staff / Volunteer Access Link */}
        {!staffSession && activeTab !== 'volunteer' && (
          <div className="mt-6 flex justify-center md:hidden">
            <button
              type="button"
              onClick={() => setStaffLoginOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E8E4DC] bg-white px-4 py-2 text-xs font-bold text-[#5C645E] shadow-xs"
            >
              <ShieldCheck className="h-3.5 w-3.5 text-[#146C43]" />
              {ru.openStaffLoginBtn}
            </button>
          </div>
        )}
      </main>

      {/* Open-Source Footer */}
      <footer className="hidden border-t border-[#E8E4DC] bg-white/70 py-5 md:block">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 text-xs text-[#5C645E]">
          <div className="flex items-center gap-2 font-medium">
            <HeartHandshake className="h-4 w-4 text-[#146C43]" />
            <span>{t.footerMission}</span>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setVillageModalOpen(true)}
              className="inline-flex items-center gap-1 font-semibold text-[#146C43] hover:underline"
            >
              <MapPin className="h-3.5 w-3.5" />
              {activeVillageName}
            </button>
            <span className="rounded-full bg-[#E7F4ED] px-2.5 py-0.5 font-bold text-[#146C43]">
              MIT License
            </span>
          </div>
        </div>
      </footer>

      {/* Staff / Volunteer PIN Login Modal */}
      <StaffLoginModal
        open={staffLoginOpen}
        onClose={() => setStaffLoginOpen(false)}
        language={state.language}
        onLogin={handleStaffLogin}
      />

      {/* First-visit Language Picker */}
      {!state.languageChosen && (
        <LanguageModal
          selected={state.language}
          onSelect={handleLanguageChange}
          onConfirm={handleConfirmLanguage}
        />
      )}

      {/* Mandatory First-Open Resident Registration (Phone or Email) + Profile Editor */}
      {state.languageChosen && (!userProfile || profileModalOpen) && (
        <ResidentAuthModal
          open={true}
          required={!userProfile}
          onClose={() => setProfileModalOpen(false)}
          language={state.language}
          existingProfile={userProfile}
          villageName={activeVillageName}
          wardName={activeWardName}
          onOpenVillagePicker={() => setVillageModalOpen(true)}
          onSubmitProfile={handleSubmitProfile}
          onSignOut={userProfile ? handleSignOutUser : undefined}
        />
      )}

      {/* Searchable Village Selector Modal */}
      <VillageSelectorModal
        open={villageModalOpen}
        onClose={() => setVillageModalOpen(false)}
        language={state.language}
        currentVillageName={activeVillageName}
        currentWardName={activeWardName}
        customVillages={devicePrefs.customVillages}
        onSelectVillage={handleSelectVillage}
        onAddCustomVillage={handleAddCustomVillage}
      />

      {/* Schedule Date & Time Reminder Modal */}
      <ReminderModal
        open={reminderModalOpen}
        onClose={() => setReminderModalOpen(false)}
        language={state.language}
        initialTitle={reminderPrefill.title}
        initialNote={reminderPrefill.note}
        initialCategory={reminderPrefill.category}
        onSave={handleSaveReminder}
      />

      {/* Notifications & Reminders Drawer */}
      <NotificationDrawer
        open={notifOpen}
        initialTab={notifTab}
        onClose={() => setNotifOpen(false)}
        language={state.language}
        notifications={displayNotifications}
        reminders={devicePrefs.reminders}
        onMarkAllRead={handleMarkAllRead}
        onOpenNewReminder={() => {
          setReminderPrefill({ title: '', note: '', category: 'pension' });
          setReminderModalOpen(true);
        }}
        onDeleteReminder={handleDeleteReminder}
        onTestBell={handleTestBell}
        permission={permission}
        onRequestPermission={handleRequestPermission}
      />

      {/* Cart & Checkout Drawer */}
      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        language={state.language}
        cart={state.cart}
        products={state.products}
        defaultName={userProfile?.name || state.customerName}
        defaultPhone={userProfile?.phone || state.customerPhone}
        defaultEmail={userProfile?.email || ''}
        defaultAddress={
          userProfile?.houseAddress
            ? `${userProfile.houseAddress}, ${activeWardName}, ${activeVillageName}`
            : state.deliveryAddress || `${activeWardName}, ${activeVillageName}`
        }
        onUpdateCart={handleUpdateCart}
        onPlaceOrder={handlePlaceOrder}
        onBrowseMarket={() => setActiveTab('market')}
      />

      {/* Live Ringing Notification Bell Banner */}
      {ringingBanner && (
        <div className="fixed inset-x-0 top-16 z-50 flex justify-center px-3 animate-slide-up">
          <div className="flex w-full max-w-md items-center gap-3 rounded-3xl border-2 border-[#D96B0A] bg-[#FFF8F1] p-4 shadow-2xl">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#D96B0A] text-white shadow-md">
              <BellRing className="h-6 w-6 animate-bell-ring" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-[11px] font-extrabold uppercase tracking-wide text-[#D96B0A]">
                {ex.reminderFiredBanner}
              </div>
              <div className="truncate text-sm font-extrabold text-[#1A1D1B]">
                {ringingBanner.title}
              </div>
              <div className="truncate text-xs text-[#5C645E]">{ringingBanner.note}</div>
            </div>
            <div className="flex shrink-0 flex-col gap-1.5">
              <button
                type="button"
                onClick={() => speakText(`${ringingBanner.title}. ${ringingBanner.note}`, state.language, 'ring-read')}
                className="inline-flex items-center justify-center gap-1 rounded-xl bg-white border border-[#F8D8BC] px-2.5 py-1 text-[11px] font-bold text-[#D96B0A]"
              >
                <Volume2 className="h-3.5 w-3.5" />
                {t.listen}
              </button>
              <button
                type="button"
                onClick={() => {
                  setRingingBanner(null);
                  setBellRinging(false);
                }}
                className="rounded-xl bg-[#D96B0A] px-2.5 py-1 text-[11px] font-extrabold text-white hover:bg-[#BE5C06]"
              >
                {ex.dismissBtn}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Live Toast */}
      {toast && !ringingBanner && (
        <div className="fixed left-1/2 top-20 z-50 -translate-x-1/2 animate-slide-up">
          <div className="flex items-center gap-2 rounded-2xl bg-[#1A1D1B] px-4 py-2.5 text-xs font-bold text-white shadow-xl sm:text-sm">
            <CheckCircle2 className="h-4 w-4 text-[#4ADE80]" />
            <span>{toast}</span>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
