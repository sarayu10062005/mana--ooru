import { useState } from 'react';
import {
  ArrowRight,
  BadgeCheck,
  BellRing,
  CalendarClock,
  Download,
  History,
  LogOut,
  MapPin,
  Megaphone,
  PlusCircle,
  RotateCcw,
  ShieldCheck,
  Trash2,
  Users,
} from 'lucide-react';
import type {
  AuditEntry,
  Language,
  Order,
  ScheduledBroadcast,
  Shop,
  StaffSession,
  UpdateCategory,
  UserProfile,
  WelfareType,
} from '../types';
import { UI } from '../i18n/translations';
import { EXTRA_UI } from '../i18n/extraStrings';
import { ROLE_UI } from '../i18n/roleStrings';
import { AUTH_UI } from '../i18n/authStrings';
import {
  formatCurrency,
  formatScheduledDateTime,
  formatTimeShort,
  tLoc,
  toDateInputValue,
  toTimeInputValue,
} from '../utils/helpers';

interface VolunteerViewProps {
  language: Language;
  villageName: string;
  staffSession: StaffSession;
  shops: Shop[];
  orders: Order[];
  scheduledBroadcasts: ScheduledBroadcast[];
  auditLog: AuditEntry[];
  registeredUsers: UserProfile[];
  serverConnected: boolean;
  connectedDevices: number;
  onLogout: () => void;
  onPublishAlert: (payload: {
    type: WelfareType;
    title: string;
    description: string;
    amountOrQuota: string;
    location: string;
    timing: string;
    villageScope: string;
    scheduledFor?: number | null;
  }) => void;
  onCancelScheduled: (id: string) => void;
  onPostUpdate: (payload: {
    category: UpdateCategory;
    title: string;
    body: string;
    villageScope: string;
  }) => void;
  onAddProduct: (payload: {
    shopId: string;
    name: string;
    unit: string;
    price: number;
    emoji: string;
  }) => void;
  onAdvanceOrder: (orderId: string) => void;
  onExportData: () => void;
  onResetData: () => void;
}

export function VolunteerView({
  language,
  villageName,
  staffSession,
  shops,
  orders,
  scheduledBroadcasts,
  auditLog,
  registeredUsers,
  serverConnected,
  connectedDevices,
  onLogout,
  onPublishAlert,
  onCancelScheduled,
  onPostUpdate,
  onAddProduct,
  onAdvanceOrder,
  onExportData,
  onResetData,
}: VolunteerViewProps) {
  const t = UI[language];
  const ex = EXTRA_UI[language];
  const ru = ROLE_UI[language];
  const au = AUTH_UI[language];

  // Welfare alert form
  const [alertType, setAlertType] = useState<WelfareType>(
    staffSession.role === 'ration' ? 'ration' : staffSession.role === 'health' ? 'scheme' : 'pension'
  );
  const [alertTitle, setAlertTitle] = useState('');
  const [alertDesc, setAlertDesc] = useState('');
  const [alertAmount, setAlertAmount] = useState('');
  const [alertLocation, setAlertLocation] = useState('');
  const [alertTiming, setAlertTiming] = useState('9:00 AM – 4:00 PM');
  const [scopeMode, setScopeMode] = useState<'village' | 'all'>('village');
  const [scheduleMode, setScheduleMode] = useState<'now' | 'later'>('now');
  const defaultLater = new Date(Date.now() + 5 * 60 * 1000);
  const [schedDate, setSchedDate] = useState(toDateInputValue(defaultLater));
  const [schedTime, setSchedTime] = useState(toTimeInputValue(defaultLater));

  // Village update form
  const [updateCat, setUpdateCat] = useState<UpdateCategory>(
    staffSession.role === 'health' ? 'health' : 'panchayat'
  );
  const [updateTitle, setUpdateTitle] = useState('');
  const [updateBody, setUpdateBody] = useState('');

  // Product form
  const [itemShopId, setItemShopId] = useState(shops[0]?.id || 'shop-kirana');
  const [itemName, setItemName] = useState('');
  const [itemUnit, setItemUnit] = useState('');
  const [itemPrice, setItemPrice] = useState('');
  const [itemEmoji, setItemEmoji] = useState('🍲');

  const activeOrders = orders.filter((o) => o.status !== 'delivered');
  const selectedScope = scopeMode === 'village' ? villageName : 'ALL';

  const handleAlertSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!alertTitle.trim()) return;
    let scheduledFor: number | null = null;
    if (scheduleMode === 'later') {
      const [y, m, d] = schedDate.split('-').map(Number);
      const [hh, mm] = schedTime.split(':').map(Number);
      const ts = new Date(y, (m || 1) - 1, d || 1, hh || 0, mm || 0, 0, 0).getTime();
      if (Number.isFinite(ts) && ts > Date.now()) {
        scheduledFor = ts;
      }
    }
    onPublishAlert({
      type: alertType,
      title: alertTitle.trim(),
      description: alertDesc.trim() || 'Please bring your Aadhaar & card.',
      amountOrQuota: alertAmount.trim() || (alertType === 'pension' ? '₹4,000 Cash' : 'Monthly Ration Quota'),
      location: alertLocation.trim() || 'Gram Panchayat Hall',
      timing: alertTiming.trim() || '9:00 AM – 4:00 PM',
      villageScope: selectedScope,
      scheduledFor,
    });
    setAlertTitle('');
    setAlertDesc('');
    setAlertAmount('');
    setAlertLocation('');
    setScheduleMode('now');
  };

  const handleUpdateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!updateTitle.trim() || !updateBody.trim()) return;
    onPostUpdate({
      category: updateCat,
      title: updateTitle.trim(),
      body: updateBody.trim(),
      villageScope: selectedScope,
    });
    setUpdateTitle('');
    setUpdateBody('');
  };

  const handleProductSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numPrice = Number(itemPrice);
    if (!itemName.trim() || !Number.isFinite(numPrice) || numPrice <= 0) return;
    onAddProduct({
      shopId: itemShopId,
      name: itemName.trim(),
      unit: itemUnit.trim() || '1 pack',
      price: numPrice,
      emoji: itemEmoji || '🛒',
    });
    setItemName('');
    setItemUnit('');
    setItemPrice('');
  };

  return (
    <div className="space-y-6 pb-8 animate-slide-up">
      {/* Staff Identity & Switch Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-[#CBE6D6] bg-gradient-to-r from-[#E7F4ED] to-[#F4FBF7] p-4 shadow-xs sm:p-5">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#146C43] text-white shadow-sm">
            <BadgeCheck className="h-6 w-6" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-bold text-[#146C43]">{ru.loggedInAs}:</span>
              <span className="text-sm font-extrabold text-[#1A1D1B]">{staffSession.name}</span>
              <span className="rounded-full bg-[#146C43] px-2 py-0.5 text-[10px] font-bold text-white">
                {ru.roles[staffSession.role].label}
              </span>
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs font-medium text-[#5C645E]">
              <span className="inline-flex items-center gap-1">
                <ShieldCheck className="h-3.5 w-3.5 text-[#146C43]" />
                {serverConnected
                  ? `${t.serverSyncedStatus} • ${connectedDevices} live`
                  : t.localFirstStatus}
              </span>
              <span>•</span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-[#D96B0A]" />
                {villageName}
              </span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onLogout}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#CBE6D6] bg-white px-3.5 py-2 text-xs font-extrabold text-[#C92A2A] shadow-xs transition hover:bg-[#FFF0F0]"
        >
          <LogOut className="h-4 w-4" />
          {ru.logoutBtn}
        </button>
      </div>

      {/* Village Target Scope Switch */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#E8E4DC] bg-white px-4 py-3 shadow-xs">
        <span className="text-xs font-bold text-[#5C645E]">{ru.villageScopeLabel}</span>
        <div className="flex gap-1.5 rounded-xl bg-[#F8F7F4] p-1 border border-[#E8E4DC]">
          <button
            type="button"
            onClick={() => setScopeMode('village')}
            className={`rounded-lg px-3 py-1.5 text-xs font-extrabold transition ${
              scopeMode === 'village' ? 'bg-[#146C43] text-white' : 'text-[#5C645E]'
            }`}
          >
            {ru.thisVillageOnly} ({villageName})
          </button>
          <button
            type="button"
            onClick={() => setScopeMode('all')}
            className={`rounded-lg px-3 py-1.5 text-xs font-extrabold transition ${
              scopeMode === 'all' ? 'bg-[#D96B0A] text-white' : 'text-[#5C645E]'
            }`}
          >
            {ru.allVillagesOption}
          </button>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        {/* Publish Pension / Ration Alert */}
        <form
          onSubmit={handleAlertSubmit}
          className="elder-card space-y-3 rounded-3xl border border-[#CBE6D6] bg-white p-5 shadow-xs"
        >
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E7F4ED] text-[#146C43]">
              <BellRing className="h-5 w-5" />
            </div>
            <h2 className="text-lg font-extrabold text-[#1A1D1B]">{t.publishAlertCard}</h2>
          </div>

          <div className="flex gap-2">
            {(['pension', 'ration', 'scheme'] as WelfareType[]).map((wt) => (
              <button
                key={wt}
                type="button"
                onClick={() => setAlertType(wt)}
                className={`rounded-xl px-3 py-1.5 text-xs font-bold capitalize transition ${
                  alertType === wt ? 'bg-[#146C43] text-white' : 'bg-[#F3F1EC] text-[#5C645E]'
                }`}
              >
                {wt === 'pension' ? t.filterPension : wt === 'ration' ? t.filterRation : t.filterScheme}
              </button>
            ))}
          </div>

          <input
            type="text"
            required
            value={alertTitle}
            onChange={(e) => setAlertTitle(e.target.value)}
            placeholder={t.alertTitlePlaceholder}
            className="w-full rounded-xl border border-[#E8E4DC] bg-[#F8F7F4] px-3.5 py-2.5 text-sm outline-none focus:border-[#146C43]"
          />
          <textarea
            rows={2}
            value={alertDesc}
            onChange={(e) => setAlertDesc(e.target.value)}
            placeholder={t.alertDescPlaceholder}
            className="w-full rounded-xl border border-[#E8E4DC] bg-[#F8F7F4] px-3.5 py-2.5 text-sm outline-none focus:border-[#146C43]"
          />
          <div className="grid gap-2.5 sm:grid-cols-2">
            <input
              type="text"
              value={alertAmount}
              onChange={(e) => setAlertAmount(e.target.value)}
              placeholder={t.alertAmountPlaceholder}
              className="w-full rounded-xl border border-[#E8E4DC] bg-[#F8F7F4] px-3.5 py-2.5 text-sm outline-none focus:border-[#146C43]"
            />
            <input
              type="text"
              value={alertTiming}
              onChange={(e) => setAlertTiming(e.target.value)}
              placeholder={t.alertTimingPlaceholder}
              className="w-full rounded-xl border border-[#E8E4DC] bg-[#F8F7F4] px-3.5 py-2.5 text-sm outline-none focus:border-[#146C43]"
            />
          </div>
          <input
            type="text"
            value={alertLocation}
            onChange={(e) => setAlertLocation(e.target.value)}
            placeholder={t.alertLocationPlaceholder}
            className="w-full rounded-xl border border-[#E8E4DC] bg-[#F8F7F4] px-3.5 py-2.5 text-sm outline-none focus:border-[#146C43]"
          />

          {/* Schedule Date & Time Option */}
          <div className="space-y-2 rounded-2xl border border-[#E8E4DC] bg-[#F8F7F4] p-3">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#5C645E]">
                <CalendarClock className="h-4 w-4 text-[#D96B0A]" />
                {ex.scheduleToggleLabel}
              </span>
              <div className="flex rounded-lg border border-[#E8E4DC] bg-white p-0.5">
                <button
                  type="button"
                  onClick={() => setScheduleMode('now')}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-bold transition ${
                    scheduleMode === 'now' ? 'bg-[#146C43] text-white' : 'text-[#5C645E]'
                  }`}
                >
                  {ex.publishNowLabel}
                </button>
                <button
                  type="button"
                  onClick={() => setScheduleMode('later')}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-bold transition ${
                    scheduleMode === 'later' ? 'bg-[#D96B0A] text-white' : 'text-[#5C645E]'
                  }`}
                >
                  {ex.scheduleForLaterLabel}
                </button>
              </div>
            </div>
            {scheduleMode === 'later' && (
              <div className="grid grid-cols-2 gap-2 pt-1">
                <input
                  type="date"
                  value={schedDate}
                  min={toDateInputValue(new Date())}
                  onChange={(e) => setSchedDate(e.target.value)}
                  className="rounded-xl border border-[#E8E4DC] bg-white px-3 py-2 text-xs font-semibold outline-none focus:border-[#D96B0A]"
                />
                <input
                  type="time"
                  value={schedTime}
                  onChange={(e) => setSchedTime(e.target.value)}
                  className="rounded-xl border border-[#E8E4DC] bg-white px-3 py-2 text-xs font-semibold outline-none focus:border-[#D96B0A]"
                />
              </div>
            )}
          </div>

          <button
            type="submit"
            className={`flex w-full items-center justify-center gap-2 rounded-2xl py-3 text-sm font-extrabold text-white shadow-sm transition ${
              scheduleMode === 'later' ? 'bg-[#D96B0A] hover:bg-[#BE5C06]' : 'bg-[#146C43] hover:bg-[#0F5132]'
            }`}
          >
            <BellRing className="h-4 w-4" />
            {scheduleMode === 'later' ? ex.saveReminderBtn : t.publishAlertBtn}
          </button>
        </form>

        {/* Post Village Update */}
        <form
          onSubmit={handleUpdateSubmit}
          className="elder-card space-y-3 rounded-3xl border border-[#E8E4DC] bg-white p-5 shadow-xs"
        >
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EEF6FF] text-[#1D4ED8]">
              <Megaphone className="h-5 w-5" />
            </div>
            <h2 className="text-lg font-extrabold text-[#1A1D1B]">{t.postUpdateCard}</h2>
          </div>

          <select
            value={updateCat}
            onChange={(e) => setUpdateCat(e.target.value as UpdateCategory)}
            className="w-full rounded-xl border border-[#E8E4DC] bg-[#F8F7F4] px-3.5 py-2.5 text-sm font-medium outline-none focus:border-[#1D4ED8]"
          >
            <option value="panchayat">Panchayat Notice</option>
            <option value="water">Water Supply</option>
            <option value="power">Electricity / Power</option>
            <option value="health">Health Camp</option>
            <option value="weather">Weather / Farm Advisory</option>
          </select>

          <input
            type="text"
            required
            value={updateTitle}
            onChange={(e) => setUpdateTitle(e.target.value)}
            placeholder={t.updateTitlePlaceholder}
            className="w-full rounded-xl border border-[#E8E4DC] bg-[#F8F7F4] px-3.5 py-2.5 text-sm outline-none focus:border-[#1D4ED8]"
          />
          <textarea
            rows={4}
            required
            value={updateBody}
            onChange={(e) => setUpdateBody(e.target.value)}
            placeholder={t.updateBodyPlaceholder}
            className="w-full rounded-xl border border-[#E8E4DC] bg-[#F8F7F4] px-3.5 py-2.5 text-sm outline-none focus:border-[#1D4ED8]"
          />

          <button
            type="submit"
            className="w-full rounded-2xl bg-[#1D4ED8] py-3 text-sm font-extrabold text-white shadow-sm transition hover:bg-[#1E40AF]"
          >
            {t.postUpdateBtn}
          </button>
        </form>

        {/* Add Food / Grocery Item */}
        <form
          onSubmit={handleProductSubmit}
          className="elder-card space-y-3 rounded-3xl border border-[#F8D8BC] bg-white p-5 shadow-xs"
        >
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFF2E6] text-[#D96B0A]">
              <PlusCircle className="h-5 w-5" />
            </div>
            <h2 className="text-lg font-extrabold text-[#1A1D1B]">{t.addItemCard}</h2>
          </div>

          <select
            value={itemShopId}
            onChange={(e) => setItemShopId(e.target.value)}
            className="w-full rounded-xl border border-[#E8E4DC] bg-[#F8F7F4] px-3.5 py-2.5 text-sm font-medium outline-none focus:border-[#D96B0A]"
          >
            {shops.map((shop) => (
              <option key={shop.id} value={shop.id}>
                {tLoc(shop.name, language)}
              </option>
            ))}
          </select>

          <div className="flex gap-2">
            <input
              type="text"
              value={itemEmoji}
              onChange={(e) => setItemEmoji(e.target.value)}
              className="w-16 rounded-xl border border-[#E8E4DC] bg-[#F8F7F4] px-2 py-2.5 text-center text-lg outline-none"
              aria-label="Emoji"
            />
            <input
              type="text"
              required
              value={itemName}
              onChange={(e) => setItemName(e.target.value)}
              placeholder={t.itemNamePlaceholder}
              className="flex-1 rounded-xl border border-[#E8E4DC] bg-[#F8F7F4] px-3.5 py-2.5 text-sm outline-none focus:border-[#D96B0A]"
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <input
              type="text"
              value={itemUnit}
              onChange={(e) => setItemUnit(e.target.value)}
              placeholder={t.itemUnitPlaceholder}
              className="w-full rounded-xl border border-[#E8E4DC] bg-[#F8F7F4] px-3.5 py-2.5 text-sm outline-none focus:border-[#D96B0A]"
            />
            <input
              type="number"
              min="1"
              required
              value={itemPrice}
              onChange={(e) => setItemPrice(e.target.value)}
              placeholder={t.itemPricePlaceholder}
              className="w-full rounded-xl border border-[#E8E4DC] bg-[#F8F7F4] px-3.5 py-2.5 text-sm outline-none focus:border-[#D96B0A]"
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-2xl bg-[#D96B0A] py-3 text-sm font-extrabold text-white shadow-sm transition hover:bg-[#BE5C06]"
          >
            {t.addItemBtn}
          </button>
        </form>

        {/* Active Orders + Scheduled Broadcast Queue + Audit Log */}
        <div className="space-y-4">
          <div className="elder-card rounded-3xl border border-[#E8E4DC] bg-white p-5 shadow-xs">
            <h2 className="text-lg font-extrabold text-[#1A1D1B]">{t.manageOrdersCard}</h2>
            {activeOrders.length === 0 ? (
              <p className="mt-3 text-sm text-[#5C645E]">{t.noOrders}</p>
            ) : (
              <div className="mt-3 space-y-2.5">
                {activeOrders.map((order) => (
                  <div
                    key={order.id}
                    className="flex items-center justify-between gap-2 rounded-2xl bg-[#F8F7F4] p-3"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-[#1A1D1B]">
                        #{order.id} • {formatCurrency(order.total)}
                      </div>
                      <div className="truncate text-xs text-[#5C645E]">
                        <strong>{order.customerName}</strong>
                        {order.customerPhone && order.customerPhone !== '—' ? ` • ${order.customerPhone}` : ''}
                        {order.customerEmail ? ` • ${order.customerEmail}` : ''}
                      </div>
                      <div className="truncate text-[11px] text-[#7A827C]">
                        {order.deliveryAddress} — {order.status.replace(/_/g, ' ')}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onAdvanceOrder(order.id)}
                      className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-[#D96B0A] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#BE5C06]"
                    >
                      {t.advanceStatusBtn}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Pending Server-Scheduled Village Broadcasts */}
          <div className="elder-card rounded-3xl border border-[#F8D8BC] bg-white p-5 shadow-xs">
            <h2 className="flex items-center gap-2 text-base font-extrabold text-[#1A1D1B]">
              <CalendarClock className="h-4 w-4 text-[#D96B0A]" />
              {ru.scheduledQueueTitle} ({scheduledBroadcasts.length})
            </h2>
            {scheduledBroadcasts.length === 0 ? (
              <p className="mt-2 text-xs text-[#5C645E]">{ru.noScheduledQueue}</p>
            ) : (
              <div className="mt-3 space-y-2">
                {scheduledBroadcasts.map((job) => (
                  <div
                    key={job.id}
                    className="flex items-center justify-between gap-2 rounded-2xl bg-[#FFF8F1] p-3 text-xs"
                  >
                    <div className="min-w-0">
                      <div className="truncate font-extrabold text-[#1A1D1B]">
                        {tLoc(job.title, language)}
                      </div>
                      <div className="mt-0.5 text-[#D96B0A] font-semibold">
                        {formatScheduledDateTime(job.scheduledFor, language)} • {job.villageScope === 'ALL' ? ru.allVillagesOption : job.villageScope}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onCancelScheduled(job.id)}
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-[#C92A2A] hover:bg-[#FFF0F0]"
                      title={ru.cancelBtn}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Open-Source Data Tools */}
          <div className="elder-card rounded-3xl border border-[#E8E4DC] bg-white p-5 shadow-xs">
            <h2 className="text-base font-extrabold text-[#1A1D1B]">{t.dataToolsTitle}</h2>
            <div className="mt-3 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={onExportData}
                className="inline-flex items-center gap-2 rounded-xl border border-[#146C43] bg-[#E7F4ED] px-4 py-2 text-xs font-bold text-[#146C43] hover:bg-[#146C43] hover:text-white"
              >
                <Download className="h-4 w-4" />
                {t.exportData}
              </button>
              <button
                type="button"
                onClick={onResetData}
                className="inline-flex items-center gap-2 rounded-xl border border-[#E8E4DC] bg-[#F8F7F4] px-4 py-2 text-xs font-bold text-[#5C645E] hover:border-[#C92A2A] hover:text-[#C92A2A]"
              >
                <RotateCcw className="h-4 w-4" />
                {t.resetData}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Transparency Audit Log & Registered Villagers */}
      <div className="grid gap-5 lg:grid-cols-2">
        <section className="elder-card rounded-3xl border border-[#E8E4DC] bg-white p-5 shadow-xs">
          <h2 className="flex items-center gap-2 text-base font-extrabold text-[#1A1D1B]">
            <Users className="h-4 w-4 text-[#146C43]" />
            {au.registeredUsersTitle} ({registeredUsers.length})
          </h2>
          {registeredUsers.length === 0 ? (
            <p className="mt-2 text-xs text-[#5C645E]">{au.noUsersYet}</p>
          ) : (
            <div className="mt-3 max-h-60 space-y-2 overflow-y-auto pr-1">
              {registeredUsers.map((u) => (
                <div
                  key={u.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#F8F7F4] px-3.5 py-2.5 text-xs"
                >
                  <div className="min-w-0">
                    <span className="font-extrabold text-[#1A1D1B]">{u.name}</span>
                    <div className="mt-0.5 text-[11px] text-[#5C645E]">
                      {u.phone ? `+91 ${u.phone}` : u.email}
                      {u.villageName ? ` • ${u.villageName}` : ''}
                    </div>
                  </div>
                  <span className="shrink-0 rounded-md bg-[#E7F4ED] px-2 py-0.5 text-[10px] font-bold text-[#146C43] uppercase">
                    {u.authMethod}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="elder-card rounded-3xl border border-[#E8E4DC] bg-white p-5 shadow-xs">
          <h2 className="flex items-center gap-2 text-base font-extrabold text-[#1A1D1B]">
            <History className="h-4 w-4 text-[#146C43]" />
            {ru.auditLogTitle}
          </h2>
          {auditLog.length === 0 ? (
            <p className="mt-2 text-xs text-[#5C645E]">{ru.noAuditYet}</p>
          ) : (
            <div className="mt-3 max-h-60 space-y-2 overflow-y-auto pr-1">
              {auditLog.map((entry) => (
                <div
                  key={entry.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#F8F7F4] px-3.5 py-2.5 text-xs"
                >
                  <div className="min-w-0">
                    <span className="font-bold text-[#1A1D1B]">{entry.summary}</span>
                    <div className="mt-0.5 text-[11px] text-[#5C645E]">
                      {entry.actorName} ({entry.actorRole}) • {entry.villageScope === 'ALL' ? ru.allVillagesOption : entry.villageScope}
                    </div>
                  </div>
                  <span className="shrink-0 text-[11px] font-medium text-[#7A827C]">
                    {formatTimeShort(entry.timestamp, language)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
