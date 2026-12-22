import { useState } from 'react';
import {
  BadgeCheck,
  BellPlus,
  CheckCircle2,
  Clock,
  CloudSun,
  Droplets,
  FileText,
  HeartPulse,
  MapPin,
  Megaphone,
  PhoneCall,
  Stethoscope,
  Ticket,
  Volume2,
  VolumeX,
  Wheat,
  Zap,
} from 'lucide-react';
import type { EmergencyContact, Language, ReminderCategory, UpdateCategory, VillageUpdate, WelfareAlert, WelfareType } from '../types';
import { UI } from '../i18n/translations';
import { EXTRA_UI } from '../i18n/extraStrings';
import { ROLE_UI } from '../i18n/roleStrings';
import { speakText, stopSpeaking, tLoc } from '../utils/helpers';

interface WelfareViewProps {
  language: Language;
  welfareAlerts: WelfareAlert[];
  villageUpdates: VillageUpdate[];
  emergencyContacts: EmergencyContact[];
  onReserveToken: (alertId: string) => void;
  onToggleCollected: (alertId: string) => void;
  onSetReminder: (prefill: { title: string; note: string; category: ReminderCategory }) => void;
}

export function WelfareView({
  language,
  welfareAlerts,
  villageUpdates,
  emergencyContacts,
  onReserveToken,
  onToggleCollected,
  onSetReminder,
}: WelfareViewProps) {
  const t = UI[language];
  const ex = EXTRA_UI[language];
  const ru = ROLE_UI[language];
  const [filter, setFilter] = useState<'all' | WelfareType>('all');
  const [speakingId, setSpeakingId] = useState<string | null>(null);

  const filtered = filter === 'all' ? welfareAlerts : welfareAlerts.filter((a) => a.type === filter);

  const handleSpeak = (id: string, text: string) => {
    if (speakingId === id) {
      stopSpeaking();
      setSpeakingId(null);
      return;
    }
    const started = speakText(text, language, id, () => setSpeakingId(null));
    setSpeakingId(started ? id : null);
  };

  const getUpdateIcon = (cat: UpdateCategory) => {
    switch (cat) {
      case 'water':
        return { Icon: Droplets, cls: 'bg-[#EEF6FF] text-[#1D4ED8]' };
      case 'power':
        return { Icon: Zap, cls: 'bg-[#FFF7E6] text-[#B45309]' };
      case 'health':
        return { Icon: Stethoscope, cls: 'bg-[#FFF0F0] text-[#C92A2A]' };
      case 'weather':
        return { Icon: CloudSun, cls: 'bg-[#ECFDF3] text-[#0E7A48]' };
      default:
        return { Icon: Megaphone, cls: 'bg-[#E7F4ED] text-[#146C43]' };
    }
  };

  return (
    <div className="space-y-7 pb-8 animate-slide-up">
      {/* Header + Filters */}
      <section>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-[#1A1D1B] sm:text-3xl">
              {t.welfareTitle}
            </h1>
            <p className="mt-1 text-sm text-[#5C645E]">{t.welfareSubtitle}</p>
          </div>
          <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
            {(
              [
                { id: 'all', label: t.filterAll },
                { id: 'pension', label: t.filterPension },
                { id: 'ration', label: t.filterRation },
                { id: 'scheme', label: t.filterScheme },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilter(f.id)}
                className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold transition ${
                  filter === f.id
                    ? 'bg-[#146C43] text-white shadow-xs'
                    : 'border border-[#E8E4DC] bg-white text-[#5C645E] hover:border-[#146C43]/40'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Welfare Cards */}
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {filtered.map((alert) => {
            const title = tLoc(alert.title, language);
            const desc = tLoc(alert.description, language);
            const amount = tLoc(alert.amountOrQuota, language);
            const loc = tLoc(alert.location, language);
            const timing = tLoc(alert.timing, language);
            const docs = tLoc(alert.documents, language);
            const speechContent = `${title}. ${amount}. ${desc}. ${t.locationLabel}: ${loc}. ${t.timingLabel}: ${timing}.`;
            const isSpeaking = speakingId === alert.id;

            const statusBadge =
              alert.status === 'live'
                ? 'bg-[#E7F4ED] text-[#146C43] border-[#CBE6D6]'
                : alert.status === 'collected'
                  ? 'bg-[#F3F1EC] text-[#5C645E] border-[#E0DCD2]'
                  : 'bg-[#FFF2E6] text-[#D96B0A] border-[#F8D8BC]';

            const statusLabel =
              alert.status === 'live'
                ? t.statusLive
                : alert.status === 'collected'
                  ? t.statusCollected
                  : t.statusUpcoming;

            return (
              <article
                key={alert.id}
                className={`elder-card flex flex-col justify-between rounded-3xl border bg-white p-5 shadow-xs transition ${
                  alert.status === 'live' && alert.urgent
                    ? 'border-[#BFE3CE] ring-1 ring-[#146C43]/10'
                    : 'border-[#E8E4DC]'
                }`}
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                          alert.type === 'pension'
                            ? 'bg-[#E7F4ED] text-[#146C43]'
                            : alert.type === 'ration'
                              ? 'bg-[#FFF2E6] text-[#D96B0A]'
                              : 'bg-[#EEF6FF] text-[#1D4ED8]'
                        }`}
                      >
                        {alert.type === 'pension' ? (
                          <HeartPulse className="h-5 w-5" />
                        ) : alert.type === 'ration' ? (
                          <Wheat className="h-5 w-5" />
                        ) : (
                          <Stethoscope className="h-5 w-5" />
                        )}
                      </span>
                      <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${statusBadge}`}>
                        {statusLabel}
                      </span>
                      {alert.verifiedBy && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#E7F4ED] px-2 py-0.5 text-[10px] font-bold text-[#146C43]">
                          <BadgeCheck className="h-3 w-3" />
                          {ru.verifiedBadge}
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => handleSpeak(alert.id, speechContent)}
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition ${
                        isSpeaking
                          ? 'bg-[#C92A2A] text-white'
                          : 'bg-[#F3F1EC] text-[#146C43] hover:bg-[#146C43] hover:text-white'
                      }`}
                    >
                      {isSpeaking ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                      {isSpeaking ? t.stopListening : t.listen}
                    </button>
                  </div>

                  <h2 className="mt-3 text-lg font-extrabold leading-snug text-[#1A1D1B]">
                    {title}
                  </h2>

                  <div className="mt-2 inline-flex items-center rounded-xl bg-[#F8F7F4] px-3 py-1.5 text-sm font-extrabold text-[#146C43]">
                    {amount}
                  </div>

                  <p className="mt-2.5 text-sm leading-relaxed text-[#5C645E]">{desc}</p>

                  <div className="mt-4 space-y-2 rounded-2xl bg-[#F8F7F4] p-3 text-xs text-[#3C433E]">
                    <div className="flex items-start gap-2">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#146C43]" />
                      <span>
                        <strong className="font-bold">{t.locationLabel}:</strong> {loc}
                      </span>
                    </div>
                    <div className="flex items-start gap-2">
                      <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#D96B0A]" />
                      <span>
                        <strong className="font-bold">{t.timingLabel}:</strong> {timing} ({alert.dateLabel})
                      </span>
                    </div>
                    <div className="flex items-start gap-2">
                      <FileText className="mt-0.5 h-4 w-4 shrink-0 text-[#1D4ED8]" />
                      <span>
                        <strong className="font-bold">{t.docsLabel}:</strong> {docs}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Action buttons */}
                <div className="mt-4 flex flex-wrap items-center gap-2.5">
                  {alert.status !== 'collected' && (
                    alert.tokenReserved ? (
                      <div className="inline-flex items-center gap-1.5 rounded-xl bg-[#E7F4ED] border border-[#CBE6D6] px-3.5 py-2 text-xs font-extrabold text-[#146C43]">
                        <Ticket className="h-4 w-4" />
                        {t.tokenReservedLabel}: #{alert.tokenReserved}
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onReserveToken(alert.id)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#146C43] px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-[#0F5132]"
                      >
                        <Ticket className="h-4 w-4" />
                        {t.reserveToken}
                      </button>
                    )
                  )}

                  <button
                    type="button"
                    onClick={() => onToggleCollected(alert.id)}
                    className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
                      alert.status === 'collected'
                        ? 'border-[#146C43] bg-[#E7F4ED] text-[#146C43]'
                        : 'border-[#E8E4DC] bg-white text-[#5C645E] hover:border-[#146C43]/50 hover:text-[#1A1D1B]'
                    }`}
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    {alert.status === 'collected' ? t.collectedDone : t.markCollected}
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      onSetReminder({
                        title,
                        note: `${amount} • ${loc} (${timing})`,
                        category: alert.type === 'pension' ? 'pension' : alert.type === 'ration' ? 'ration' : 'update',
                      })
                    }
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#F8D8BC] bg-[#FFF8F1] px-3.5 py-2 text-xs font-bold text-[#D96B0A] transition hover:bg-[#D96B0A] hover:text-white"
                  >
                    <BellPlus className="h-4 w-4" />
                    {ex.remindMeBtn}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Village Updates Feed */}
      <section>
        <h2 className="mb-3 text-xl font-extrabold text-[#1A1D1B]">{t.villageUpdatesTitle}</h2>
        <div className="grid gap-3 md:grid-cols-2">
          {villageUpdates.map((upd) => {
            const { Icon, cls } = getUpdateIcon(upd.category);
            const title = tLoc(upd.title, language);
            const body = tLoc(upd.body, language);
            const isSpeaking = speakingId === upd.id;
            return (
              <div
                key={upd.id}
                className="elder-card rounded-2xl border border-[#E8E4DC] bg-white p-4 shadow-xs"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${cls}`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold leading-snug text-[#1A1D1B] sm:text-base">
                        {title}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-[#5C645E] sm:text-sm">
                        {body}
                      </p>
                      <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] font-medium text-[#7A827C]">
                        <span>{tLoc(upd.postedBy, language)}</span>
                        {upd.verifiedBy && (
                          <span className="inline-flex items-center gap-0.5 font-bold text-[#146C43]">
                            <BadgeCheck className="h-3 w-3" />
                            {ru.verifiedBadge}
                          </span>
                        )}
                        <span>•</span>
                        <span>{tLoc(upd.timeAgo, language)}</span>
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleSpeak(upd.id, `${title}. ${body}`)}
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition ${
                      isSpeaking
                        ? 'bg-[#C92A2A] text-white'
                        : 'bg-[#F3F1EC] text-[#146C43] hover:bg-[#E7F4ED]'
                    }`}
                    title={t.listen}
                  >
                    {isSpeaking ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Emergency Contacts */}
      <section>
        <h2 className="mb-3 text-xl font-extrabold text-[#1A1D1B]">{t.emergencyTitle}</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {emergencyContacts.map((contact) => (
            <div
              key={contact.id}
              className={`elder-card flex flex-col justify-between rounded-2xl border p-4 ${contact.color}`}
            >
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wide opacity-80">
                  {tLoc(contact.role, language)}
                </span>
                <h3 className="mt-1 text-sm font-extrabold">{tLoc(contact.name, language)}</h3>
                <p className="mt-0.5 text-xs opacity-80">{tLoc(contact.available, language)}</p>
              </div>
              <a
                href={`tel:${contact.phone}`}
                className="mt-3 inline-flex items-center justify-center gap-2 rounded-xl bg-white px-3 py-2 text-xs font-extrabold shadow-xs transition hover:opacity-90"
              >
                <PhoneCall className="h-3.5 w-3.5" />
                {t.callNow} {contact.phone}
              </a>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
