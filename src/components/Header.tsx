import { Bell, BellRing, ChevronDown, Eye, Globe2, MapPin, ShieldCheck, ShoppingBasket, UserRound } from 'lucide-react';
import type { Language, StaffSession, UserProfile } from '../types';
import { UI } from '../i18n/translations';
import { ROLE_UI } from '../i18n/roleStrings';
import { AUTH_UI } from '../i18n/authStrings';

interface HeaderProps {
  language: Language;
  onChangeLanguage: (lang: Language) => void;
  villageName: string;
  wardName?: string;
  onEditVillage: () => void;
  elderMode: boolean;
  onToggleElderMode: () => void;
  unreadCount: number;
  upcomingReminderCount?: number;
  bellRinging?: boolean;
  onOpenNotifications: () => void;
  cartCount: number;
  cartTotal: number;
  onOpenCart: () => void;
  onGoHome: () => void;
  liveConnected?: boolean;
  connectedDevices?: number;
  staffSession?: StaffSession | null;
  onOpenStaffLogin: () => void;
  userProfile?: UserProfile | null;
  onOpenProfile: () => void;
}

const LANG_OPTIONS: { code: Language; label: string }[] = [
  { code: 'te', label: 'తెలుగు' },
  { code: 'en', label: 'EN' },
  { code: 'hi', label: 'हिंदी' },
];

export function Header({
  language,
  onChangeLanguage,
  villageName,
  wardName,
  onEditVillage,
  elderMode,
  onToggleElderMode,
  unreadCount,
  upcomingReminderCount = 0,
  bellRinging = false,
  onOpenNotifications,
  cartCount,
  cartTotal,
  onOpenCart,
  onGoHome,
  liveConnected = false,
  connectedDevices = 0,
  staffSession = null,
  onOpenStaffLogin,
  userProfile = null,
  onOpenProfile,
}: HeaderProps) {
  const t = UI[language];
  const ru = ROLE_UI[language];
  const au = AUTH_UI[language];

  return (
    <header className="sticky top-0 z-40 border-b border-[#E8E4DC] bg-[#F8F7F4]/92 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-2.5 sm:px-6">
        {/* Brand & Village Selector */}
        <div className="flex min-w-0 items-center gap-2">
          <button
            type="button"
            onClick={onGoHome}
            className="flex shrink-0 items-center gap-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#146C43]/30"
          >
            <img src="/icon.svg" alt="ManaOoru logo" className="h-9 w-9 rounded-xl shadow-sm" />
            <div className="hidden text-left sm:block">
              <div className="flex items-center gap-1.5 text-base font-extrabold leading-tight tracking-tight text-[#146C43]">
                <span>{t.appName}</span>
                {liveConnected && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#E7F4ED] px-1.5 py-0.5 text-[10px] font-bold text-[#146C43]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#16A34A] animate-pulse-soft" />
                    {connectedDevices > 0 ? connectedDevices : 'LIVE'}
                  </span>
                )}
              </div>
            </div>
          </button>

          {/* Searchable Village Selector Pill (Visible on both mobile & desktop) */}
          <button
            type="button"
            onClick={onEditVillage}
            className="flex min-w-0 items-center gap-1.5 rounded-full border border-[#CBE6D6] bg-white px-2.5 py-1.5 text-xs font-bold text-[#1A1D1B] shadow-xs transition hover:border-[#146C43] hover:bg-[#F1FAF5] sm:px-3"
            title={t.changeVillage}
          >
            <MapPin className="h-3.5 w-3.5 shrink-0 text-[#146C43]" />
            <span className="truncate max-w-[100px] sm:max-w-[150px]">{villageName}</span>
            {wardName && (
              <span className="hidden truncate text-[11px] font-medium text-[#5C645E] lg:inline max-w-[115px]">
                • {wardName}
              </span>
            )}
            <ChevronDown className="h-3.5 w-3.5 shrink-0 text-[#5C645E]" />
          </button>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Language Switcher */}
          <div className="flex items-center rounded-full border border-[#E8E4DC] bg-white p-0.5 shadow-xs">
            <Globe2 className="ml-1.5 mr-0.5 hidden h-3.5 w-3.5 text-[#5C645E] md:block" />
            {LANG_OPTIONS.map((opt) => (
              <button
                key={opt.code}
                type="button"
                onClick={() => onChangeLanguage(opt.code)}
                className={`rounded-full px-2 py-1 text-[11px] font-semibold transition sm:px-2.5 sm:text-xs ${
                  language === opt.code
                    ? 'bg-[#146C43] text-white shadow-xs'
                    : 'text-[#5C645E] hover:bg-[#F2F0EA] hover:text-[#1A1D1B]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Elder Mode Toggle */}
          <button
            type="button"
            onClick={onToggleElderMode}
            aria-pressed={elderMode}
            title={t.elderMode}
            className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-xs font-semibold transition ${
              elderMode
                ? 'border-[#146C43] bg-[#146C43] text-white shadow-sm'
                : 'border-[#E8E4DC] bg-white text-[#1A1D1B] hover:border-[#146C43]/40'
            }`}
          >
            <Eye className="h-3.5 w-3.5" />
            <span className="hidden lg:inline">{elderMode ? t.elderModeOn : t.elderMode}</span>
          </button>

          {/* Resident Profile Button */}
          <button
            type="button"
            onClick={onOpenProfile}
            title={userProfile ? userProfile.name : au.signInBtn}
            className="flex items-center gap-1 rounded-full border border-[#E8E4DC] bg-white px-2.5 py-1.5 text-xs font-bold text-[#1A1D1B] shadow-xs transition hover:border-[#146C43]/50"
          >
            <UserRound className="h-3.5 w-3.5 text-[#146C43]" />
            <span className="hidden max-w-[78px] truncate lg:inline">
              {userProfile ? userProfile.name.split(' ')[0] : au.guestLabel}
            </span>
          </button>

          {/* Staff / Volunteer Button */}
          <button
            type="button"
            onClick={onOpenStaffLogin}
            title={staffSession ? ru.loggedInAs : ru.staffBtn}
            className={`hidden items-center gap-1 rounded-full border px-2.5 py-1.5 text-xs font-bold transition sm:flex ${
              staffSession
                ? 'border-[#146C43] bg-[#E7F4ED] text-[#146C43]'
                : 'border-[#E8E4DC] bg-white text-[#5C645E] hover:border-[#146C43]/50 hover:text-[#146C43]'
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>{staffSession ? ru.staffPanelNav : ru.staffBtn}</span>
          </button>

          {/* Notification Bell with Live Ring Animation */}
          <button
            type="button"
            onClick={onOpenNotifications}
            aria-label={t.notifications}
            className={`relative flex h-9 w-9 items-center justify-center rounded-full border shadow-xs transition ${
              bellRinging
                ? 'border-[#D96B0A] bg-[#FFF2E6] text-[#D96B0A] ring-2 ring-[#D96B0A]/30'
                : 'border-[#E8E4DC] bg-white text-[#1A1D1B] hover:border-[#146C43]/40'
            }`}
          >
            {bellRinging ? (
              <BellRing className="h-4.5 w-4.5 animate-bell-ring" />
            ) : (
              <Bell className="h-4 w-4" />
            )}
            {unreadCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4.5 min-w-[18px] items-center justify-center rounded-full bg-[#C92A2A] px-1 text-[10px] font-bold text-white ring-2 ring-[#F8F7F4]">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
            {unreadCount === 0 && upcomingReminderCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-3 w-3 rounded-full bg-[#D96B0A] ring-2 ring-[#F8F7F4]" />
            )}
          </button>

          {/* Desktop Cart Button */}
          <button
            type="button"
            onClick={onOpenCart}
            className="hidden items-center gap-2 rounded-full bg-[#D96B0A] px-3.5 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-[#BE5C06] sm:flex"
          >
            <ShoppingBasket className="h-4 w-4" />
            <span>{cartCount > 0 ? `${cartCount} • ₹${cartTotal}` : t.viewCart}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
