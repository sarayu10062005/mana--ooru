import { ClipboardList, Home, Megaphone, ShieldCheck, ShoppingBag } from 'lucide-react';
import type { ActiveTab, Language } from '../types';
import { UI } from '../i18n/translations';
import { ROLE_UI } from '../i18n/roleStrings';

interface BottomNavProps {
  activeTab: ActiveTab;
  onSelect: (tab: ActiveTab) => void;
  language: Language;
  activeOrdersCount: number;
  liveWelfareCount: number;
  isStaff: boolean;
}

export function BottomNav({
  activeTab,
  onSelect,
  language,
  activeOrdersCount,
  liveWelfareCount,
  isStaff,
}: BottomNavProps) {
  const t = UI[language];
  const ru = ROLE_UI[language];

  const baseItems: { id: ActiveTab; label: string; icon: typeof Home; badge?: number; badgeColor?: string }[] = [
    { id: 'home', label: t.navHome, icon: Home },
    {
      id: 'welfare',
      label: t.navWelfare,
      icon: Megaphone,
      badge: liveWelfareCount > 0 ? liveWelfareCount : undefined,
      badgeColor: 'bg-[#146C43]',
    },
    { id: 'market', label: t.navMarket, icon: ShoppingBag },
    {
      id: 'orders',
      label: t.navOrders,
      icon: ClipboardList,
      badge: activeOrdersCount > 0 ? activeOrdersCount : undefined,
      badgeColor: 'bg-[#D96B0A]',
    },
  ];

  // Show the Staff Panel tab cleanly only when signed in as verified volunteer/staff!
  const items = isStaff
    ? [...baseItems, { id: 'volunteer' as ActiveTab, label: ru.staffPanelNav, icon: ShieldCheck }]
    : baseItems;

  return (
    <>
      {/* Desktop Pill Navigation */}
      <nav
        aria-label="Primary navigation"
        className="mx-auto hidden max-w-6xl px-6 pt-4 md:flex md:items-center md:justify-between"
      >
        <div className="inline-flex items-center gap-1 rounded-2xl border border-[#E8E4DC] bg-white p-1.5 shadow-xs">
          {items.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelect(item.id)}
                className={`relative flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
                  active
                    ? 'bg-[#146C43] text-white shadow-xs'
                    : 'text-[#5C645E] hover:bg-[#F3F1EC] hover:text-[#1A1D1B]'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
                {item.badge && (
                  <span
                    className={`flex h-5 min-w-[20px] items-center justify-center rounded-full px-1.5 text-[11px] font-bold ${
                      active ? 'bg-white text-[#146C43]' : `${item.badgeColor} text-white`
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 text-xs font-medium text-[#5C645E]">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#CBE6D6] bg-[#E7F4ED] px-3 py-1 text-[#146C43]">
            <span className="h-2 w-2 rounded-full bg-[#146C43]" />
            {isStaff ? `${ru.verifiedBadge} • ${t.nonCommercialBadge}` : `${ru.villagerEasyNote} • ${t.nonCommercialBadge}`}
          </span>
        </div>
      </nav>

      {/* Mobile Bottom Tab Bar */}
      <nav
        aria-label="Mobile navigation"
        className="pb-safe fixed inset-x-0 bottom-0 z-40 border-t border-[#E8E4DC] bg-white/95 backdrop-blur-md md:hidden"
      >
        <div className={`grid gap-0.5 px-1.5 pt-1.5 ${isStaff ? 'grid-cols-5' : 'grid-cols-4'}`}>
          {items.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelect(item.id)}
                className={`relative flex flex-col items-center justify-center rounded-xl px-1 py-1.5 transition ${
                  active ? 'text-[#146C43]' : 'text-[#6A716C]'
                }`}
              >
                <div
                  className={`relative flex h-8 w-11 items-center justify-center rounded-full transition ${
                    active ? 'bg-[#E7F4ED]' : ''
                  }`}
                >
                  <Icon className="h-[19px] w-[19px]" strokeWidth={active ? 2.4 : 1.9} />
                  {item.badge && (
                    <span
                      className={`absolute right-1.5 top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full px-1 text-[9px] font-bold text-white ${item.badgeColor}`}
                    >
                      {item.badge}
                    </span>
                  )}
                </div>
                <span className={`mt-0.5 max-w-full truncate text-[10px] leading-tight ${active ? 'font-bold' : 'font-medium'}`}>
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
