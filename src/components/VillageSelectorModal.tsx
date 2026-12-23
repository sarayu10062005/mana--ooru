import { useMemo, useState } from 'react';
import { Check, Globe2, Loader2, MapPin, PlusCircle, Search, X } from 'lucide-react';
import type { Language, VillageOption } from '../types';
import { VILLAGE_DIRECTORY, VILLAGE_STATES } from '../data/villages';
import { EXTRA_UI } from '../i18n/extraStrings';
import { AUTH_UI } from '../i18n/authStrings';

interface VillageSelectorModalProps {
  open: boolean;
  onClose: () => void;
  language: Language;
  currentVillageName: string;
  currentWardName: string;
  customVillages: VillageOption[];
  onSelectVillage: (village: VillageOption, ward: string) => void;
  onAddCustomVillage: (village: VillageOption, ward: string) => void;
}

interface PostalPostOffice {
  Name: string;
  Block?: string;
  District: string;
  State: string;
  Pincode?: string;
}

export function VillageSelectorModal({
  open,
  onClose,
  language,
  currentVillageName,
  currentWardName,
  customVillages,
  onSelectVillage,
  onAddCustomVillage,
}: VillageSelectorModalProps) {
  const ex = EXTRA_UI[language];
  const au = AUTH_UI[language];
  const [query, setQuery] = useState('');
  const [selectedState, setSelectedState] = useState<string>('ALL');
  const [showCustomForm, setShowCustomForm] = useState(false);
  const [expandedVillageId, setExpandedVillageId] = useState<string | null>(null);

  // Live India Post online search state (finds ANY village in India by PIN or name!)
  const [onlineResults, setOnlineResults] = useState<VillageOption[]>([]);
  const [onlineLoading, setOnlineLoading] = useState(false);
  const [onlineStatus, setOnlineStatus] = useState<'idle' | 'done' | 'empty' | 'error'>('idle');

  // Custom village fields
  const [customName, setCustomName] = useState('');
  const [customMandal, setCustomMandal] = useState('');
  const [customDistrict, setCustomDistrict] = useState('');
  const [customState, setCustomState] = useState('Telangana');
  const [customPincode, setCustomPincode] = useState('');
  const [customWard, setCustomWard] = useState('Ward 1 • Main Road');

  const allVillages = useMemo(
    () => [...customVillages, ...VILLAGE_DIRECTORY],
    [customVillages]
  );

  const states = useMemo(
    () => Array.from(new Set([...VILLAGE_STATES, ...customVillages.map((v) => v.state)])).sort(),
    [customVillages]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allVillages.filter((v) => {
      if (selectedState !== 'ALL' && v.state !== selectedState) return false;
      if (!q) return true;
      return (
        v.name.toLowerCase().includes(q) ||
        v.mandal.toLowerCase().includes(q) ||
        v.district.toLowerCase().includes(q) ||
        v.state.toLowerCase().includes(q) ||
        v.pincode.includes(q)
      );
    });
  }, [allVillages, selectedState, query]);

  if (!open) return null;

  const isExactCurrent = (v: VillageOption) =>
    currentVillageName.trim().toLowerCase() === v.name.trim().toLowerCase();

  const handleOnlineSearch = async () => {
    const q = query.trim();
    if (q.length < 3) return;
    setOnlineLoading(true);
    setOnlineStatus('idle');
    setOnlineResults([]);

    try {
      const isPin = /^\d{6}$/.test(q);
      const endpoint = isPin
        ? `https://api.postalpincode.in/pincode/${q}`
        : `https://api.postalpincode.in/postoffice/${encodeURIComponent(q)}`;

      const res = await fetch(endpoint);
      if (!res.ok) throw new Error('Lookup failed');
      const data = (await res.json()) as Array<{
        Status: string;
        PostOffice: PostalPostOffice[] | null;
      }>;

      const list = data?.[0]?.Status === 'Success' && Array.isArray(data[0].PostOffice)
        ? data[0].PostOffice
        : [];

      if (list.length === 0) {
        setOnlineStatus('empty');
      } else {
        const mapped: VillageOption[] = list.slice(0, 20).map((po, idx) => ({
          id: `in-${po.Pincode || q}-${po.Name}-${idx}`,
          name: po.Name,
          mandal: po.Block && po.Block !== 'NA' ? po.Block : po.District,
          district: po.District,
          state: po.State,
          pincode: po.Pincode || (isPin ? q : '—'),
          wards: ['Ward 1 • Main Road', 'Ward 2 • Temple Street', 'Ward 3 • School Road', 'Ward 4 • Colony'],
          isCustom: true,
        }));
        setOnlineResults(mapped);
        setOnlineStatus('done');
      }
    } catch {
      setOnlineStatus('error');
    } finally {
      setOnlineLoading(false);
    }
  };

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customName.trim()) return;
    const wardLabel = customWard.trim() || 'Ward 1 • Main Road';
    const newVillage: VillageOption = {
      id: `custom-${Date.now()}`,
      name: customName.trim(),
      mandal: customMandal.trim() || 'Local Mandal',
      district: customDistrict.trim() || 'Local District',
      state: customState.trim() || 'India',
      pincode: customPincode.trim() || '—',
      wards: [wardLabel, 'Ward 2 • Temple Road', 'Ward 3 • School Street'],
      isCustom: true,
    };
    onAddCustomVillage(newVillage, wardLabel);
    setCustomName('');
    setCustomMandal('');
    setCustomDistrict('');
    setCustomPincode('');
    setShowCustomForm(false);
    onClose();
  };

  const renderVillageCard = (v: VillageOption, isOnlineResult = false) => {
    const isCurrent = isExactCurrent(v);
    const isExpanded = expandedVillageId === v.id;
    return (
      <div
        key={v.id}
        className={`rounded-2xl border transition ${
          isCurrent
            ? 'border-[#146C43] bg-[#F1FAF5]'
            : 'border-[#E8E4DC] bg-white hover:border-[#146C43]/45'
        }`}
      >
        <div className="flex items-center justify-between gap-2 px-3.5 py-3">
          <button
            type="button"
            onClick={() => {
              // Selecting a village directly picks Ward 1 immediately so ANY village is 1-tap selectable!
              if (isOnlineResult) {
                onAddCustomVillage(v, v.wards[0]);
              } else {
                onSelectVillage(v, v.wards[0]);
              }
              onClose();
            }}
            className="min-w-0 flex-1 text-left"
          >
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-sm font-extrabold text-[#1A1D1B]">{v.name}</span>
              {isOnlineResult && (
                <span className="rounded-full bg-[#EEF6FF] px-2 py-0.5 text-[10px] font-bold text-[#1D4ED8]">
                  India Post
                </span>
              )}
              {!isOnlineResult && v.isCustom && (
                <span className="rounded-full bg-[#FFF2E6] px-2 py-0.5 text-[10px] font-bold text-[#D96B0A]">
                  Saved
                </span>
              )}
              {isCurrent && (
                <span className="inline-flex items-center gap-0.5 rounded-full bg-[#146C43] px-2 py-0.5 text-[10px] font-bold text-white">
                  <Check className="h-3 w-3" />
                  {ex.selectedBadge}
                </span>
              )}
            </div>
            <p className="mt-0.5 text-xs text-[#5C645E]">
              {v.mandal} • {v.district}, {v.state} {v.pincode !== '—' ? `• ${v.pincode}` : ''}
            </p>
          </button>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => setExpandedVillageId(isExpanded ? null : v.id)}
              className="rounded-xl border border-[#E8E4DC] bg-[#F8F7F4] px-2.5 py-1.5 text-[11px] font-bold text-[#5C645E] hover:border-[#146C43]/50"
            >
              {au.wardsBtn} {isExpanded ? '▲' : '▼'}
            </button>
            <button
              type="button"
              onClick={() => {
                if (isOnlineResult) {
                  onAddCustomVillage(v, v.wards[0]);
                } else {
                  onSelectVillage(v, v.wards[0]);
                }
                onClose();
              }}
              className="rounded-xl bg-[#146C43] px-3 py-1.5 text-xs font-extrabold text-white shadow-xs transition hover:bg-[#0F5132]"
            >
              {au.selectBtn}
            </button>
          </div>
        </div>

        {isExpanded && (
          <div className="border-t border-[#E8E4DC]/80 px-3.5 py-3">
            <div className="mb-2 text-[11px] font-bold uppercase tracking-wide text-[#5C645E]">
              {ex.selectWardLabel}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {v.wards.map((ward) => {
                const wardSelected = isCurrent && currentWardName === ward;
                return (
                  <button
                    key={ward}
                    type="button"
                    onClick={() => {
                      if (isOnlineResult) {
                        onAddCustomVillage(v, ward);
                      } else {
                        onSelectVillage(v, ward);
                      }
                      onClose();
                    }}
                    className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                      wardSelected
                        ? 'border-[#146C43] bg-[#146C43] text-white'
                        : 'border-[#CBE6D6] bg-white text-[#146C43] hover:bg-[#146C43] hover:text-white'
                    }`}
                  >
                    {ward}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-[#1A1D1B]/60 p-3 backdrop-blur-xs animate-fade-in sm:p-4"
      onClick={onClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-3xl border border-[#E8E4DC] bg-[#F8F7F4] shadow-2xl animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 bg-gradient-to-br from-[#146C43] to-[#0F5132] px-5 py-4 text-white">
          <div className="flex items-start gap-2.5">
            <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-white/15">
              <MapPin className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold leading-tight">{ex.selectVillageTitle}</h2>
              <p className="mt-0.5 text-xs text-white/85">{ex.selectVillageSubtitle}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Search & State Filter */}
        <div className="space-y-2.5 border-b border-[#E8E4DC] bg-white px-4 py-3">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7A827C]" />
              <input
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setOnlineStatus('idle');
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && query.trim().length >= 3) {
                    e.preventDefault();
                    handleOnlineSearch();
                  }
                }}
                placeholder={ex.searchVillagePlaceholder}
                className="w-full rounded-xl border border-[#E8E4DC] bg-[#F8F7F4] py-2.5 pl-9 pr-8 text-sm outline-none focus:border-[#146C43] focus:ring-2 focus:ring-[#146C43]/15"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setOnlineResults([]);
                    setOnlineStatus('idle');
                  }}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#7A827C] hover:text-[#1A1D1B]"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={handleOnlineSearch}
              disabled={onlineLoading || query.trim().length < 3}
              title={au.searchOnlineBtn}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#1D4ED8] px-3 py-2 text-xs font-bold text-white transition hover:bg-[#1E40AF] disabled:opacity-45"
            >
              {onlineLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Globe2 className="h-4 w-4" />}
              <span className="hidden sm:inline">India Post</span>
            </button>
          </div>

          <p className="text-[11px] text-[#5C645E]">{au.quickSelectNote}</p>

          <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5">
            <button
              type="button"
              onClick={() => setSelectedState('ALL')}
              className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold transition ${
                selectedState === 'ALL'
                  ? 'bg-[#146C43] text-white'
                  : 'border border-[#E8E4DC] bg-[#F8F7F4] text-[#5C645E]'
              }`}
            >
              {ex.allStates}
            </button>
            {states.map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setSelectedState(st)}
                className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold transition ${
                  selectedState === st
                    ? 'bg-[#146C43] text-white'
                    : 'border border-[#E8E4DC] bg-[#F8F7F4] text-[#5C645E]'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        {/* Village List or Custom Form */}
        <div className="flex-1 space-y-2 overflow-y-auto p-4">
          {showCustomForm ? (
            <form onSubmit={handleCustomSubmit} className="space-y-3 rounded-2xl border border-[#CBE6D6] bg-white p-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-extrabold text-[#146C43]">{ex.addCustomVillageTitle}</h3>
                <button
                  type="button"
                  onClick={() => setShowCustomForm(false)}
                  className="text-xs font-semibold text-[#5C645E] hover:underline"
                >
                  ← Back
                </button>
              </div>
              <input
                type="text"
                required
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                placeholder={ex.customVillageName}
                className="w-full rounded-xl border border-[#E8E4DC] bg-[#F8F7F4] px-3 py-2 text-sm outline-none focus:border-[#146C43]"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={customMandal}
                  onChange={(e) => setCustomMandal(e.target.value)}
                  placeholder={ex.customMandal}
                  className="w-full rounded-xl border border-[#E8E4DC] bg-[#F8F7F4] px-3 py-2 text-sm outline-none focus:border-[#146C43]"
                />
                <input
                  type="text"
                  value={customDistrict}
                  onChange={(e) => setCustomDistrict(e.target.value)}
                  placeholder={ex.customDistrict}
                  className="w-full rounded-xl border border-[#E8E4DC] bg-[#F8F7F4] px-3 py-2 text-sm outline-none focus:border-[#146C43]"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={customState}
                  onChange={(e) => setCustomState(e.target.value)}
                  placeholder={ex.customState}
                  className="w-full rounded-xl border border-[#E8E4DC] bg-[#F8F7F4] px-3 py-2 text-sm outline-none focus:border-[#146C43]"
                />
                <input
                  type="text"
                  value={customPincode}
                  onChange={(e) => setCustomPincode(e.target.value)}
                  placeholder={ex.customPincode}
                  className="w-full rounded-xl border border-[#E8E4DC] bg-[#F8F7F4] px-3 py-2 text-sm outline-none focus:border-[#146C43]"
                />
              </div>
              <input
                type="text"
                value={customWard}
                onChange={(e) => setCustomWard(e.target.value)}
                placeholder={ex.customWard}
                className="w-full rounded-xl border border-[#E8E4DC] bg-[#F8F7F4] px-3 py-2 text-sm outline-none focus:border-[#146C43]"
              />
              <button
                type="submit"
                className="w-full rounded-xl bg-[#146C43] py-2.5 text-sm font-extrabold text-white hover:bg-[#0F5132]"
              >
                {ex.saveCustomVillage}
              </button>
            </form>
          ) : (
            <>
              {/* Live India Post Lookup Status / Results */}
              {onlineLoading && (
                <div className="flex items-center justify-center gap-2 rounded-2xl border border-[#CFE0FF] bg-[#EEF6FF] p-3 text-xs font-bold text-[#1D4ED8]">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  {au.searchingOnline}
                </div>
              )}

              {onlineStatus === 'done' && onlineResults.length > 0 && (
                <div className="space-y-2">
                  <div className="text-[11px] font-extrabold uppercase tracking-wide text-[#1D4ED8]">
                    {au.onlineResultsLabel} ({onlineResults.length})
                  </div>
                  {onlineResults.map((v) => renderVillageCard(v, true))}
                </div>
              )}

              {onlineStatus === 'empty' && (
                <div className="rounded-2xl border border-[#F8D8BC] bg-[#FFF8F1] p-3 text-xs font-semibold text-[#B45309]">
                  {au.onlineNoResults}
                </div>
              )}

              {onlineStatus === 'error' && (
                <div className="rounded-2xl border border-[#F3B8B8] bg-[#FFF0F0] p-3 text-xs font-semibold text-[#C92A2A]">
                  {au.onlineOfflineError}
                </div>
              )}

              {/* Built-in + Saved Villages */}
              {filtered.length === 0 ? (
                <div className="space-y-3 rounded-2xl border border-dashed border-[#D8D2C6] bg-white p-6 text-center">
                  <p className="text-sm text-[#5C645E]">{ex.noVillageMatch}</p>
                  <div className="flex flex-wrap justify-center gap-2">
                    {query.trim().length >= 3 && (
                      <button
                        type="button"
                        onClick={handleOnlineSearch}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#1D4ED8] px-4 py-2 text-xs font-bold text-white"
                      >
                        <Globe2 className="h-4 w-4" />
                        {au.searchOnlineBtn}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setCustomName(/^\d+$/.test(query.trim()) ? '' : query.trim());
                        if (/^\d{6}$/.test(query.trim())) setCustomPincode(query.trim());
                        setShowCustomForm(true);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#146C43] px-4 py-2 text-xs font-bold text-white"
                    >
                      <PlusCircle className="h-4 w-4" />
                      {ex.addCustomVillageTitle}
                    </button>
                  </div>
                  <p className="text-[11px] text-[#7A827C]">{au.onlineHint}</p>
                </div>
              ) : (
                filtered.map((v) => renderVillageCard(v, false))
              )}
            </>
          )}
        </div>

        {/* Footer Add Custom Village Button */}
        {!showCustomForm && (
          <div className="flex flex-wrap gap-2 border-t border-[#E8E4DC] bg-white px-4 py-3">
            {query.trim().length >= 3 && (
              <button
                type="button"
                onClick={handleOnlineSearch}
                disabled={onlineLoading}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-2xl border border-[#CFE0FF] bg-[#EEF6FF] py-2.5 text-xs font-extrabold text-[#1D4ED8] hover:bg-[#1D4ED8] hover:text-white"
              >
                <Globe2 className="h-4 w-4" />
                {au.searchOnlineBtn}
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                if (query.trim() && !/^\d+$/.test(query.trim())) setCustomName(query.trim());
                if (/^\d{6}$/.test(query.trim())) setCustomPincode(query.trim());
                setShowCustomForm(true);
              }}
              className="flex flex-1 items-center justify-center gap-2 rounded-2xl border border-[#146C43] bg-[#E7F4ED] py-2.5 text-xs font-extrabold text-[#146C43] transition hover:bg-[#146C43] hover:text-white sm:text-sm"
            >
              <PlusCircle className="h-4 w-4" />
              {ex.addCustomVillageTitle}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
