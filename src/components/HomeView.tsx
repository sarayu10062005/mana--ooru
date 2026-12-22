import {
  AlarmClock,
  ArrowRight,
  BellRing,
  Clock,
  HeartPulse,
  Megaphone,
  PhoneCall,
  Plus,
  Minus,
  ShoppingBasket,
  Sparkles,
  UtensilsCrossed,
  Volume2,
  Wheat,
} from 'lucide-react';
import type { ActiveTab, CartItem, Language, MarketCategory, Order, Product, ScheduledReminder, VillageUpdate, WelfareAlert } from '../types';
import { UI } from '../i18n/translations';
import { EXTRA_UI } from '../i18n/extraStrings';
import { formatCurrency, formatScheduledDateTime, speakText, tLoc } from '../utils/helpers';

interface HomeViewProps {
  language: Language;
  villageName: string;
  welfareAlerts: WelfareAlert[];
  villageUpdates: VillageUpdate[];
  products: Product[];
  cart: CartItem[];
  activeOrder?: Order;
  nextReminder?: ScheduledReminder;
  onNavigate: (tab: ActiveTab) => void;
  onOpenMarketCategory: (cat: MarketCategory) => void;
  onUpdateCart: (productId: string, delta: number) => void;
  onReserveToken: (alertId: string) => void;
  onOpenReminders: () => void;
}

export function HomeView({
  language,
  villageName,
  welfareAlerts,
  villageUpdates,
  products,
  cart,
  activeOrder,
  nextReminder,
  onNavigate,
  onOpenMarketCategory,
  onUpdateCart,
  onReserveToken,
  onOpenReminders,
}: HomeViewProps) {
  const t = UI[language];
  const ex = EXTRA_UI[language];
  const liveAlerts = welfareAlerts.filter((a) => a.status === 'live');
  const featuredProducts = products.slice(0, 4);
  const topUpdate = villageUpdates[0];

  const getQty = (id: string) => cart.find((c) => c.productId === id)?.quantity || 0;

  return (
    <div className="space-y-6 pb-8 animate-slide-up">
      {/* Warm Community Hero */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#146C43] via-[#13603B] to-[#0E4A2D] p-5 text-white shadow-md sm:p-8">
        <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-[#F4A236]/20 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-16 left-1/3 h-40 w-40 rounded-full bg-white/10 blur-2xl" />

        <div className="relative z-10 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-white/95 backdrop-blur-xs">
              <Sparkles className="h-3.5 w-3.5 text-[#FBD38D]" />
              <span>{villageName} • {t.openSourceBadge}</span>
            </div>
            <h1 className="mt-3 text-2xl font-extrabold leading-tight tracking-tight sm:text-4xl">
              {t.homeHeroTitle}
            </h1>
            <p className="mt-2.5 text-sm leading-relaxed text-white/85 sm:text-base">
              {t.homeHeroSubtitle}
            </p>
            <div className="mt-5 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => onNavigate('welfare')}
                className="inline-flex items-center gap-2 rounded-2xl bg-white px-4 py-2.5 text-sm font-bold text-[#146C43] shadow-sm transition hover:bg-[#F4FBF7]"
              >
                <BellRing className="h-4 w-4" />
                {t.actionPension} &amp; {t.actionRation}
              </button>
              <button
                type="button"
                onClick={() => onOpenMarketCategory('all')}
                className="inline-flex items-center gap-2 rounded-2xl bg-[#D96B0A] px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#BE5C06]"
              >
                <ShoppingBasket className="h-4 w-4" />
                {t.navMarket}
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Live Welfare Mini Card inside Hero */}
          {liveAlerts.length > 0 && (
            <div className="w-full rounded-2xl border border-white/20 bg-white/12 p-4 backdrop-blur-md lg:max-w-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F4A236] px-2.5 py-0.5 text-[11px] font-bold text-[#1A1D1B]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#C92A2A] animate-pulse-soft" />
                  {t.urgentAlertLabel}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    speakText(
                      `${tLoc(liveAlerts[0].title, language)}. ${tLoc(liveAlerts[0].amountOrQuota, language)}. ${tLoc(liveAlerts[0].location, language)}`,
                      language,
                      `hero-${liveAlerts[0].id}`
                    )
                  }
                  className="inline-flex items-center gap-1 rounded-full bg-white/20 px-2.5 py-1 text-xs font-semibold text-white hover:bg-white/30"
                >
                  <Volume2 className="h-3.5 w-3.5" />
                  {t.listen}
                </button>
              </div>
              <h2 className="mt-2.5 text-base font-bold leading-snug text-white">
                {tLoc(liveAlerts[0].title, language)}
              </h2>
              <p className="mt-1 text-xs font-semibold text-[#FBD38D]">
                {tLoc(liveAlerts[0].amountOrQuota, language)}
              </p>
              <p className="mt-1 text-xs text-white/80">
                {tLoc(liveAlerts[0].location, language)} • {tLoc(liveAlerts[0].timing, language)}
              </p>
              <div className="mt-3 flex items-center gap-2">
                {liveAlerts[0].tokenReserved ? (
                  <span className="rounded-xl bg-white px-3 py-1.5 text-xs font-extrabold text-[#146C43]">
                    {t.tokenReservedLabel}: #{liveAlerts[0].tokenReserved}
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => onReserveToken(liveAlerts[0].id)}
                    className="rounded-xl bg-white px-3 py-1.5 text-xs font-bold text-[#146C43] hover:bg-[#E7F4ED]"
                  >
                    {t.reserveToken}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onNavigate('welfare')}
                  className="text-xs font-semibold text-white/90 underline underline-offset-2 hover:text-white"
                >
                  {t.viewAll}
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Active Order Live Tracker Pill */}
      {activeOrder && (
        <button
          type="button"
          onClick={() => onNavigate('orders')}
          className="elder-card flex w-full items-center justify-between gap-3 rounded-2xl border border-[#F8D8BC] bg-[#FFF8F1] px-4 py-3.5 text-left shadow-xs transition hover:border-[#D96B0A]/60"
        >
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#D96B0A] text-white shadow-xs">
              <Clock className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wide text-[#D96B0A]">
                  {t.activeOrderBanner}
                </span>
                <span className="text-xs font-semibold text-[#5C645E]">#{activeOrder.id}</span>
              </div>
              <p className="truncate text-sm font-bold text-[#1A1D1B]">
                {activeOrder.volunteerName} • {activeOrder.etaMinutes} {t.min}
              </p>
            </div>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-white px-3 py-1.5 text-xs font-bold text-[#D96B0A] border border-[#F8D8BC]">
            {t.trackOrder}
            <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </button>
      )}

      {/* Next Scheduled Notification Bell Banner */}
      <button
        type="button"
        onClick={onOpenReminders}
        className="elder-card flex w-full items-center justify-between gap-3 rounded-2xl border border-[#CBE6D6] bg-[#F1FAF5] px-4 py-3 text-left shadow-xs transition hover:border-[#146C43]"
      >
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#146C43] text-white shadow-xs">
            <AlarmClock className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <div className="text-[11px] font-bold uppercase tracking-wide text-[#146C43]">
              {nextReminder ? ex.upcomingRemindersLabel : ex.reminderModalTitle}
            </div>
            <p className="truncate text-sm font-bold text-[#1A1D1B]">
              {nextReminder
                ? `${nextReminder.title} • ${formatScheduledDateTime(nextReminder.scheduledFor, language)}`
                : ex.noRemindersHint}
            </p>
          </div>
        </div>
        <span className="shrink-0 rounded-xl border border-[#CBE6D6] bg-white px-3 py-1.5 text-xs font-extrabold text-[#146C43]">
          {nextReminder ? ex.remindersTab : ex.remindMeBtn}
        </span>
      </button>

      {/* Quick Access Grid */}
      <section>
        <h2 className="mb-3 text-lg font-extrabold text-[#1A1D1B]">{t.quickActions}</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {[
            {
              label: t.actionPension,
              icon: HeartPulse,
              bg: 'bg-[#E7F4ED] text-[#146C43]',
              action: () => onNavigate('welfare'),
            },
            {
              label: t.actionRation,
              icon: Wheat,
              bg: 'bg-[#FFF2E6] text-[#D96B0A]',
              action: () => onNavigate('welfare'),
            },
            {
              label: t.actionGroceries,
              icon: ShoppingBasket,
              bg: 'bg-[#ECFDF3] text-[#0E7A48]',
              action: () => onOpenMarketCategory('groceries'),
            },
            {
              label: t.actionFood,
              icon: UtensilsCrossed,
              bg: 'bg-[#FFF0E5] text-[#C2410C]',
              action: () => onOpenMarketCategory('food'),
            },
            {
              label: t.actionUpdates,
              icon: Megaphone,
              bg: 'bg-[#EEF6FF] text-[#1D4ED8]',
              action: () => onNavigate('welfare'),
            },
            {
              label: t.actionEmergency,
              icon: PhoneCall,
              bg: 'bg-[#FFF0F0] text-[#C92A2A]',
              action: () => onNavigate('welfare'),
            },
          ].map((tile) => {
            const Icon = tile.icon;
            return (
              <button
                key={tile.label}
                type="button"
                onClick={tile.action}
                className="elder-card flex flex-col items-center justify-center gap-2 rounded-2xl border border-[#E8E4DC] bg-white px-3 py-4 text-center shadow-xs transition hover:-translate-y-0.5 hover:border-[#146C43]/35 hover:shadow-sm"
              >
                <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${tile.bg}`}>
                  <Icon className="h-6 w-6" />
                </div>
                <span className="text-xs font-bold text-[#1A1D1B] sm:text-[13px]">{tile.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Two-Column Highlight: Village Update + Popular Food/Groceries */}
      <div className="grid gap-6 lg:grid-cols-5">
        {/* Latest Welfare & News Summary */}
        <section className="space-y-3 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-[#1A1D1B]">{t.villageUpdatesTitle}</h2>
            <button
              type="button"
              onClick={() => onNavigate('welfare')}
              className="text-xs font-bold text-[#146C43] hover:underline"
            >
              {t.viewAll}
            </button>
          </div>

          <div className="space-y-3">
            {liveAlerts.slice(0, 2).map((alert) => (
              <div
                key={alert.id}
                className="elder-card rounded-2xl border border-[#E8E4DC] bg-white p-4 shadow-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      alert.type === 'pension'
                        ? 'bg-[#E7F4ED] text-[#146C43]'
                        : 'bg-[#FFF2E6] text-[#D96B0A]'
                    }`}
                  >
                    {alert.type === 'pension' ? t.filterPension : t.filterRation} • {t.statusLive}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      speakText(
                        `${tLoc(alert.title, language)}. ${tLoc(alert.description, language)}`,
                        language,
                        `home-${alert.id}`
                      )
                    }
                    className="inline-flex items-center gap-1 rounded-full bg-[#F3F1EC] px-2.5 py-1 text-[11px] font-semibold text-[#146C43] hover:bg-[#E7F4ED]"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    {t.listen}
                  </button>
                </div>
                <h3 className="mt-2 text-sm font-bold text-[#1A1D1B]">
                  {tLoc(alert.title, language)}
                </h3>
                <p className="mt-1 text-xs font-semibold text-[#146C43]">
                  {tLoc(alert.amountOrQuota, language)}
                </p>
                <p className="mt-1 text-xs text-[#5C645E]">
                  {tLoc(alert.location, language)} • {tLoc(alert.timing, language)}
                </p>
              </div>
            ))}

            {topUpdate && (
              <div className="elder-card rounded-2xl border border-[#E8E4DC] bg-white p-4 shadow-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-[#EEF6FF] px-2.5 py-0.5 text-[11px] font-bold text-[#1D4ED8]">
                    {tLoc(topUpdate.postedBy, language)}
                  </span>
                  <span className="text-[11px] font-medium text-[#7A827C]">
                    {tLoc(topUpdate.timeAgo, language)}
                  </span>
                </div>
                <h3 className="mt-2 text-sm font-bold text-[#1A1D1B]">
                  {tLoc(topUpdate.title, language)}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#5C645E]">
                  {tLoc(topUpdate.body, language)}
                </p>
              </div>
            )}
          </div>
        </section>

        {/* Popular Market Picks */}
        <section className="space-y-3 lg:col-span-3">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-extrabold text-[#1A1D1B]">{t.popularNearYou}</h2>
              <p className="text-xs text-[#5C645E]">{t.zeroCommissionNote}</p>
            </div>
            <button
              type="button"
              onClick={() => onOpenMarketCategory('all')}
              className="shrink-0 text-xs font-bold text-[#D96B0A] hover:underline"
            >
              {t.viewAll}
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {featuredProducts.map((product) => {
              const qty = getQty(product.id);
              return (
                <div
                  key={product.id}
                  className="elder-card flex flex-col justify-between rounded-2xl border border-[#E8E4DC] bg-white p-3.5 shadow-xs transition hover:border-[#D96B0A]/40"
                >
                  <div>
                    <div className={`relative flex h-24 items-center justify-center rounded-xl ${product.bgTint}`}>
                      <span className="text-4xl">{product.emoji}</span>
                      {product.tag && (
                        <span className="absolute left-2 top-2 rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-bold text-[#146C43] shadow-xs">
                          {tLoc(product.tag, language)}
                        </span>
                      )}
                    </div>
                    <h3 className="mt-2.5 text-sm font-bold leading-snug text-[#1A1D1B]">
                      {tLoc(product.name, language)}
                    </h3>
                    <p className="mt-0.5 text-xs text-[#5C645E]">{tLoc(product.unit, language)}</p>
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-2">
                    <div>
                      <span className="text-sm font-extrabold text-[#1A1D1B]">
                        {formatCurrency(product.price)}
                      </span>
                      {product.mrp && product.mrp > product.price && (
                        <span className="ml-1.5 text-[11px] text-[#8A918C] line-through">
                          {formatCurrency(product.mrp)}
                        </span>
                      )}
                    </div>

                    {qty === 0 ? (
                      <button
                        type="button"
                        onClick={() => onUpdateCart(product.id, 1)}
                        className="rounded-xl border border-[#146C43] bg-[#E7F4ED] px-3 py-1.5 text-xs font-extrabold text-[#146C43] transition hover:bg-[#146C43] hover:text-white"
                      >
                        {t.addBtn}
                      </button>
                    ) : (
                      <div className="flex items-center gap-1.5 rounded-xl bg-[#146C43] px-1.5 py-1 text-white">
                        <button
                          type="button"
                          onClick={() => onUpdateCart(product.id, -1)}
                          className="flex h-6 w-6 items-center justify-center rounded-lg hover:bg-white/15"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="min-w-[16px] text-center text-xs font-bold">{qty}</span>
                        <button
                          type="button"
                          onClick={() => onUpdateCart(product.id, 1)}
                          className="flex h-6 w-6 items-center justify-center rounded-lg hover:bg-white/15"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
