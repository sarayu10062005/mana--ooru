import { useMemo, useState } from 'react';
import { Check, MapPin, PlusCircle, Search, X } from 'lucide-react';
import type { Language, VillageOption } from '../types';
import { VILLAGE_DIRECTORY, VILLAGE_STATES } from '../data/villages';
import { EXTRA_UI } from '../i18n/extraStrings';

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
  const [query, setQuery] = useState('');
  const [selectedState, setSelectedState] = useState<string>('ALL');
  const [showCustomForm, setShowCustomForm] = useState(false);
  const [expandedVillageId, setExpandedVillageId] = useState<string | null>(null);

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

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1A1D1B]/55 p-3 backdrop-blur-xs animate-fade-in sm:p-4"
      onClick={onClose}
    >
      <div
        className="flex max-h-[88vh] w-full max-w-lg flex-col overflow-hidden rounded-3xl border border-[#E8E4DC] bg-[#F8F7F4] shadow-2xl animate-slide-up"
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
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7A827C]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={ex.searchVillagePlaceholder}
              className="w-full rounded-xl border border-[#E8E4DC] bg-[#F8F7F4] py-2.5 pl-9 pr-8 text-sm outline-none focus:border-[#146C43] focus:ring-2 focus:ring-[#146C43]/15"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#7A827C] hover:text-[#1A1D1B]"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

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
          ) : filtered.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#D8D2C6] bg-white p-6 text-center">
              <p className="text-sm text-[#5C645E]">{ex.noVillageMatch}</p>
              <button
                type="button"
                onClick={() => {
                  setCustomName(query.trim());
                  setShowCustomForm(true);
                }}
                className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-[#146C43] px-4 py-2 text-xs font-bold text-white"
              >
                <PlusCircle className="h-4 w-4" />
                {ex.addCustomVillageTitle}
              </button>
            </div>
          ) : (
            filtered.map((v) => {
              const isCurrent = currentVillageName.toLowerCase().includes(v.name.toLowerCase());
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
                  <button
                    type="button"
                    onClick={() => setExpandedVillageId(isExpanded ? null : v.id)}
                    className="flex w-full items-center justify-between gap-2 px-4 py-3 text-left"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-extrabold text-[#1A1D1B]">{v.name}</span>
                        {v.isCustom && (
                          <span className="rounded-full bg-[#FFF2E6] px-2 py-0.5 text-[10px] font-bold text-[#D96B0A]">
                            Custom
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
                    </div>
                    <span className="shrink-0 text-xs font-bold text-[#146C43]">
                      {isExpanded ? '▲' : '▼'}
                    </span>
                  </button>

                  {isExpanded && (
                    <div className="border-t border-[#E8E4DC]/80 px-4 py-3">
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
                                onSelectVillage(v, ward);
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
            })
          )}
        </div>

        {/* Footer Add Custom Village Button */}
        {!showCustomForm && (
          <div className="border-t border-[#E8E4DC] bg-white px-4 py-3">
            <button
              type="button"
              onClick={() => setShowCustomForm(true)}
              className="flex w-full items-center justify-center gap-2 rounded-2xl border border-[#146C43] bg-[#E7F4ED] py-2.5 text-sm font-extrabold text-[#146C43] transition hover:bg-[#146C43] hover:text-white"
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
