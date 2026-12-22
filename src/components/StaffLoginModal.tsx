import { useState } from 'react';
import { Building2, HeartPulse, KeyRound, Lock, ShieldCheck, ShoppingBag, Wheat, X } from 'lucide-react';
import type { Language, StaffRole } from '../types';
import { ROLE_UI } from '../i18n/roleStrings';

interface StaffLoginModalProps {
  open: boolean;
  onClose: () => void;
  language: Language;
  onLogin: (role: StaffRole, pin: string) => Promise<{ ok: boolean; error?: string }>;
}

const ROLE_CARDS: { role: StaffRole; Icon: typeof Building2; color: string }[] = [
  { role: 'panchayat', Icon: Building2, color: 'bg-[#E7F4ED] text-[#146C43] border-[#CBE6D6]' },
  { role: 'ration', Icon: Wheat, color: 'bg-[#FFF2E6] text-[#D96B0A] border-[#F8D8BC]' },
  { role: 'health', Icon: HeartPulse, color: 'bg-[#FFF0F0] text-[#C92A2A] border-[#FAD1D1]' },
  { role: 'volunteer', Icon: ShoppingBag, color: 'bg-[#EEF6FF] text-[#1D4ED8] border-[#CFE0FF]' },
];

export function StaffLoginModal({ open, onClose, language, onLogin }: StaffLoginModalProps) {
  const ru = ROLE_UI[language];
  const [role, setRole] = useState<StaffRole>('panchayat');
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pin.trim().length < 4) {
      setError(ru.invalidPinError);
      return;
    }
    setLoading(true);
    setError('');
    const result = await onLogin(role, pin.trim());
    setLoading(false);
    if (!result.ok) {
      setError(result.error || ru.invalidPinError);
      return;
    }
    setPin('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1A1D1B]/55 p-3 backdrop-blur-xs animate-fade-in sm:p-4"
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md overflow-hidden rounded-3xl border border-[#E8E4DC] bg-[#F8F7F4] shadow-2xl animate-slide-up"
      >
        <div className="flex items-start justify-between gap-3 bg-gradient-to-br from-[#146C43] to-[#0F5132] px-5 py-4 text-white">
          <div className="flex items-start gap-2.5">
            <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-white/15">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold leading-tight">{ru.loginTitle}</h2>
              <p className="mt-0.5 text-xs text-white/85">{ru.loginSubtitle}</p>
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

        <div className="space-y-4 p-5">
          <div>
            <label className="mb-2 block text-xs font-bold text-[#5C645E]">
              {ru.chooseRoleLabel}
            </label>
            <div className="grid grid-cols-2 gap-2">
              {ROLE_CARDS.map(({ role: r, Icon, color }) => {
                const info = ru.roles[r];
                const selected = role === r;
                return (
                  <button
                    key={r}
                    type="button"
                    onClick={() => {
                      setRole(r);
                      setError('');
                    }}
                    className={`flex flex-col items-start rounded-2xl border-2 p-3 text-left transition ${
                      selected
                        ? 'border-[#146C43] bg-white shadow-sm ring-1 ring-[#146C43]/20'
                        : 'border-[#E8E4DC] bg-white/80 hover:border-[#146C43]/40'
                    }`}
                  >
                    <div className={`flex h-8 w-8 items-center justify-center rounded-xl border ${color}`}>
                      <Icon className="h-4 w-4" />
                    </div>
                    <span className="mt-2 text-xs font-extrabold leading-snug text-[#1A1D1B]">
                      {info.label}
                    </span>
                    <span className="mt-0.5 text-[10px] leading-tight text-[#5C645E]">
                      {info.desc}
                    </span>
                    <span className="mt-1.5 rounded-md bg-[#F3F1EC] px-1.5 py-0.5 text-[10px] font-bold text-[#5C645E]">
                      PIN: {info.demoPin}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-[#5C645E]">
              <KeyRound className="h-3.5 w-3.5 text-[#146C43]" />
              {ru.enterPinLabel}
            </label>
            <input
              type="password"
              inputMode="numeric"
              maxLength={6}
              required
              value={pin}
              onChange={(e) => {
                setPin(e.target.value.replace(/\D/g, ''));
                setError('');
              }}
              placeholder="••••"
              className="w-full rounded-2xl border border-[#E8E4DC] bg-white px-4 py-3 text-center text-2xl font-extrabold tracking-[0.45em] text-[#1A1D1B] outline-none focus:border-[#146C43] focus:ring-2 focus:ring-[#146C43]/15"
            />
          </div>

          {error && (
            <div className="rounded-xl border border-[#F3B8B8] bg-[#FFF0F0] px-3 py-2 text-xs font-bold text-[#C92A2A]">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#146C43] py-3.5 text-sm font-extrabold text-white shadow-md transition hover:bg-[#0F5132] disabled:opacity-60"
          >
            <Lock className="h-4 w-4" />
            {loading ? '...' : ru.loginBtn}
          </button>

          <p className="text-center text-[11px] text-[#7A827C]">{ru.demoHint}</p>
        </div>
      </form>
    </div>
  );
}
