import { useEffect, useState } from 'react';
import {
  AlarmClock,
  Bell,
  BellRing,
  CheckCheck,
  Package,
  Plus,
  ShieldAlert,
  Trash2,
  Volume2,
  Wheat,
  X,
} from 'lucide-react';
import type { AppNotification, Language, ScheduledReminder } from '../types';
import { UI } from '../i18n/translations';
import { EXTRA_UI } from '../i18n/extraStrings';
import {
  formatCountdown,
  formatScheduledDateTime,
  formatTimeShort,
  speakText,
  tLoc,
} from '../utils/helpers';

interface NotificationDrawerProps {
  open: boolean;
  initialTab?: 'alerts' | 'reminders';
  onClose: () => void;
  language: Language;
  notifications: AppNotification[];
  reminders: ScheduledReminder[];
  onMarkAllRead: () => void;
  onOpenNewReminder: () => void;
  onDeleteReminder: (id: string) => void;
  onTestBell: () => void;
  permission: NotificationPermission | 'unsupported';
  onRequestPermission: () => void;
}

export function NotificationDrawer({
  open,
  initialTab = 'alerts',
  onClose,
  language,
  notifications,
  reminders,
  onMarkAllRead,
  onOpenNewReminder,
  onDeleteReminder,
  onTestBell,
  permission,
  onRequestPermission,
}: NotificationDrawerProps) {
  const [tab, setTab] = useState<'alerts' | 'reminders'>(initialTab);
  const [nowMs, setNowMs] = useState(Date.now());

  useEffect(() => {
    if (open) setTab(initialTab);
  }, [open, initialTab]);

  // Live 1-second countdown ticker while drawer is open
  useEffect(() => {
    if (!open || tab !== 'reminders') return;
    const timer = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [open, tab]);

  if (!open) return null;
  const t = UI[language];
  const ex = EXTRA_UI[language];

  const upcomingReminders = reminders
    .filter((r) => !r.fired)
    .sort((a, b) => a.scheduledFor - b.scheduledFor);
  const pastReminders = reminders
    .filter((r) => r.fired)
    .sort((a, b) => (b.firedAt || b.scheduledFor) - (a.firedAt || a.scheduledFor));

  const getIcon = (kind: AppNotification['kind']) => {
    switch (kind) {
      case 'pension':
        return <ShieldAlert className="h-4 w-4 text-[#146C43]" />;
      case 'ration':
        return <Wheat className="h-4 w-4 text-[#D96B0A]" />;
      case 'order':
        return <Package className="h-4 w-4 text-[#1D4ED8]" />;
      case 'reminder':
        return <AlarmClock className="h-4 w-4 text-[#D96B0A]" />;
      default:
        return <Bell className="h-4 w-4 text-[#5C645E]" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-[#1A1D1B]/45 backdrop-blur-xs animate-fade-in" onClick={onClose}>
      <aside
        className="flex h-full w-full max-w-md flex-col bg-[#F8F7F4] shadow-2xl animate-slide-in-right"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Bar */}
        <div className="flex items-center justify-between border-b border-[#E8E4DC] bg-white px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E7F4ED] text-[#146C43]">
              <BellRing className="h-5 w-5" />
            </div>
            <h2 className="text-lg font-bold text-[#1A1D1B]">{t.notifications}</h2>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onTestBell}
              className="rounded-xl border border-[#F8D8BC] bg-[#FFF2E6] px-2.5 py-1.5 text-[11px] font-bold text-[#D96B0A] hover:bg-[#D96B0A] hover:text-white"
            >
              🔔 {ex.testRingNow}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F3F1EC] text-[#5C645E] hover:bg-[#E8E4DC]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Switcher Tabs: Alerts | Scheduled Reminders */}
        <div className="grid grid-cols-2 gap-1.5 border-b border-[#E8E4DC] bg-white px-4 py-2.5">
          <button
            type="button"
            onClick={() => setTab('alerts')}
            className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-extrabold transition ${
              tab === 'alerts'
                ? 'bg-[#146C43] text-white shadow-xs'
                : 'bg-[#F8F7F4] text-[#5C645E] hover:text-[#1A1D1B]'
            }`}
          >
            <Bell className="h-3.5 w-3.5" />
            <span>{ex.alertsTab}</span>
            {notifications.some((n) => !n.read) && (
              <span className="rounded-full bg-[#C92A2A] px-1.5 py-0.2 text-[10px] text-white">
                {notifications.filter((n) => !n.read).length}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => setTab('reminders')}
            className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-extrabold transition ${
              tab === 'reminders'
                ? 'bg-[#D96B0A] text-white shadow-xs'
                : 'bg-[#F8F7F4] text-[#5C645E] hover:text-[#1A1D1B]'
            }`}
          >
            <AlarmClock className="h-3.5 w-3.5" />
            <span>{ex.remindersTab}</span>
            {upcomingReminders.length > 0 && (
              <span
                className={`rounded-full px-1.5 py-0.2 text-[10px] ${
                  tab === 'reminders' ? 'bg-white text-[#D96B0A]' : 'bg-[#D96B0A] text-white'
                }`}
              >
                {upcomingReminders.length}
              </span>
            )}
          </button>
        </div>

        {/* Browser Push Alert Permission Banner */}
        <div className="border-b border-[#E8E4DC] bg-white px-5 py-2.5">
          {permission === 'granted' ? (
            <div className="flex items-center gap-2 rounded-xl bg-[#E7F4ED] px-3 py-1.5 text-xs font-semibold text-[#146C43]">
              <CheckCheck className="h-4 w-4 shrink-0" />
              <span>{t.alertsEnabled}</span>
            </div>
          ) : permission === 'denied' ? (
            <div className="rounded-xl bg-[#FFF0F0] px-3 py-1.5 text-xs font-medium text-[#C92A2A]">
              {t.alertsBlocked}
            </div>
          ) : permission === 'default' ? (
            <button
              type="button"
              onClick={onRequestPermission}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#146C43] px-3 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-[#0F5132]"
            >
              <BellRing className="h-4 w-4" />
              {t.enableAlerts}
            </button>
          ) : null}

          {tab === 'alerts' && notifications.some((n) => !n.read) && (
            <button
              type="button"
              onClick={onMarkAllRead}
              className="mt-2 text-xs font-semibold text-[#146C43] hover:underline"
            >
              {t.markAllRead}
            </button>
          )}
        </div>

        {/* Tab Content */}
        {tab === 'alerts' ? (
          <div className="flex-1 space-y-2.5 overflow-y-auto p-4">
            {notifications.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#D8D2C6] bg-white p-8 text-center text-sm text-[#5C645E]">
                {t.noNotifications}
              </div>
            ) : (
              notifications.map((n) => {
                const title = tLoc(n.title, language);
                const body = tLoc(n.body, language);
                return (
                  <div
                    key={n.id}
                    className={`rounded-2xl border p-4 transition ${
                      n.read
                        ? 'border-[#E8E4DC] bg-white'
                        : n.kind === 'reminder'
                          ? 'border-[#F8D8BC] bg-[#FFF8F1] shadow-xs'
                          : n.urgent
                            ? 'border-[#F3B8B8] bg-[#FFF8F8] shadow-xs'
                            : 'border-[#CBE6D6] bg-[#F4FBF7] shadow-xs'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-2.5">
                        <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-[#ECE8E0] bg-white shadow-xs">
                          {getIcon(n.kind)}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <h3 className="text-sm font-bold leading-snug text-[#1A1D1B]">{title}</h3>
                            {!n.read && <span className="h-2 w-2 shrink-0 rounded-full bg-[#C92A2A]" />}
                          </div>
                          <p className="mt-1 text-xs leading-relaxed text-[#5C645E]">{body}</p>
                          <p className="mt-1.5 text-[11px] font-medium text-[#828A84]">
                            {formatTimeShort(n.timestamp, language)}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => speakText(`${title}. ${body}`, language, `notif-${n.id}`)}
                        title={t.listen}
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#E8E4DC] bg-white text-[#146C43] hover:bg-[#146C43] hover:text-white"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        ) : (
          <div className="flex flex-1 flex-col overflow-hidden">
            <div className="p-4 pb-2">
              <button
                type="button"
                onClick={onOpenNewReminder}
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#D96B0A] py-3 text-sm font-extrabold text-white shadow-sm transition hover:bg-[#BE5C06]"
              >
                <Plus className="h-4 w-4" />
                {ex.scheduleReminderBtn}
              </button>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto px-4 pb-5 pt-2">
              {reminders.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[#D8D2C6] bg-white p-8 text-center">
                  <div className="text-3xl">⏰</div>
                  <p className="mt-2 text-sm font-bold text-[#1A1D1B]">{ex.noReminders}</p>
                  <p className="mt-1 text-xs text-[#5C645E]">{ex.noRemindersHint}</p>
                </div>
              ) : (
                <>
                  {upcomingReminders.length > 0 && (
                    <div className="space-y-2">
                      <h3 className="text-xs font-extrabold uppercase tracking-wide text-[#D96B0A]">
                        {ex.upcomingRemindersLabel} ({upcomingReminders.length})
                      </h3>
                      {upcomingReminders.map((rem) => (
                        <div
                          key={rem.id}
                          className="rounded-2xl border border-[#F8D8BC] bg-white p-3.5 shadow-xs"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <h4 className="text-sm font-extrabold text-[#1A1D1B]">{rem.title}</h4>
                              {rem.note && (
                                <p className="mt-0.5 text-xs text-[#5C645E]">{rem.note}</p>
                              )}
                              <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[11px] font-bold">
                                <span className="rounded-lg bg-[#FFF2E6] px-2 py-0.5 text-[#D96B0A]">
                                  {formatScheduledDateTime(rem.scheduledFor, language)}
                                </span>
                                <span className="rounded-lg bg-[#E7F4ED] px-2 py-0.5 text-[#146C43]">
                                  {formatCountdown(rem.scheduledFor, nowMs, language)}
                                </span>
                                {rem.repeat !== 'none' && (
                                  <span className="rounded-lg bg-[#EEF6FF] px-2 py-0.5 text-[#1D4ED8] capitalize">
                                    {rem.repeat}
                                  </span>
                                )}
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => onDeleteReminder(rem.id)}
                              title={ex.deleteBtn}
                              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F3F1EC] text-[#5C645E] hover:bg-[#FFF0F0] hover:text-[#C92A2A]"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {pastReminders.length > 0 && (
                    <div className="space-y-2">
                      <h3 className="text-xs font-extrabold uppercase tracking-wide text-[#7A827C]">
                        {ex.completedRemindersLabel}
                      </h3>
                      {pastReminders.map((rem) => (
                        <div
                          key={rem.id}
                          className="rounded-2xl border border-[#E8E4DC] bg-white/80 p-3 opacity-85"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <h4 className="text-sm font-bold text-[#1A1D1B]">🔔 {rem.title}</h4>
                              <p className="mt-0.5 text-[11px] text-[#7A827C]">
                                {formatScheduledDateTime(rem.firedAt || rem.scheduledFor, language)}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => onDeleteReminder(rem.id)}
                              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[#7A827C] hover:bg-[#FFF0F0] hover:text-[#C92A2A]"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
