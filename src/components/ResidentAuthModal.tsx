import { useEffect, useState } from 'react';
import { Home, LogOut, Mail, MapPin, Phone, UserCheck, UserRound, X } from 'lucide-react';
import type { Language, UserProfile } from '../types';
import { AUTH_UI } from '../i18n/authStrings';

interface ResidentAuthModalProps {
  open: boolean;
  required?: boolean;
  onClose?: () => void;
  language: Language;
  existingProfile: UserProfile | null;
  villageName: string;
  wardName: string;
  onOpenVillagePicker: () => void;
  onSubmitProfile: (profile: Omit<UserProfile, 'id' | 'registeredAt'>) => void;
  onSignOut?: () => void;
}

export function ResidentAuthModal({
  open,
  required = false,
  onClose,
  language,
  existingProfile,
  villageName,
  wardName,
  onOpenVillagePicker,
  onSubmitProfile,
  onSignOut,
}: ResidentAuthModalProps) {
  const au = AUTH_UI[language];
  const [name, setName] = useState('');
  const [authMethod, setAuthMethod] = useState<'phone' | 'email'>('phone');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [houseAddress, setHouseAddress] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setName(existingProfile?.name || '');
    setAuthMethod(existingProfile?.authMethod || 'phone');
    setPhone(existingProfile?.phone || '');
    setEmail(existingProfile?.email || '');
    setHouseAddress(existingProfile?.houseAddress || '');
    setError('');
  }, [open, existingProfile]);

  if (!open) return null;

  const isEditing = Boolean(existingProfile && !required);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    if (cleanName.length < 2) {
      setError(au.invalidName);
      return;
    }

    const cleanPhone = phone.replace(/\D/g, '');
    const cleanEmail = email.trim();

    if (authMethod === 'phone') {
      if (cleanPhone.length !== 10) {
        setError(au.invalidPhone);
        return;
      }
    } else {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        setError(au.invalidEmail);
        return;
      }
    }

    setError('');
    onSubmitProfile({
      name: cleanName,
      phone: cleanPhone,
      email: cleanEmail,
      authMethod,
      villageName,
      wardName,
      houseAddress: houseAddress.trim(),
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1A1D1B]/60 p-3 backdrop-blur-xs animate-fade-in sm:p-4"
      onClick={() => {
        if (!required) onClose?.();
      }}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[92vh] w-full max-w-md flex-col overflow-hidden rounded-3xl border border-[#E8E4DC] bg-[#F8F7F4] shadow-2xl animate-slide-up"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 bg-gradient-to-br from-[#146C43] to-[#0F5132] px-5 py-5 text-white">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white/15">
              <UserCheck className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold leading-tight">
                {isEditing ? au.editProfileTitle : au.title}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-white/85">{au.subtitle}</p>
            </div>
          </div>
          {!required && onClose && (
            <button
              type="button"
              onClick={onClose}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Form Body */}
        <div className="flex-1 space-y-3.5 overflow-y-auto p-5">
          {/* Full Name */}
          <div>
            <label className="mb-1 flex items-center gap-1.5 text-xs font-bold text-[#5C645E]">
              <UserRound className="h-3.5 w-3.5 text-[#146C43]" />
              {au.nameLabel}
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setError('');
              }}
              placeholder={au.namePlaceholder}
              className="w-full rounded-xl border border-[#E8E4DC] bg-white px-3.5 py-2.5 text-sm font-medium outline-none focus:border-[#146C43] focus:ring-2 focus:ring-[#146C43]/15"
            />
          </div>

          {/* Phone / Email Switch */}
          <div>
            <label className="mb-1.5 block text-xs font-bold text-[#5C645E]">
              {au.signInWithLabel}
            </label>
            <div className="grid grid-cols-2 gap-1.5 rounded-2xl border border-[#E8E4DC] bg-white p-1">
              <button
                type="button"
                onClick={() => {
                  setAuthMethod('phone');
                  setError('');
                }}
                className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-extrabold transition ${
                  authMethod === 'phone'
                    ? 'bg-[#146C43] text-white shadow-xs'
                    : 'text-[#5C645E] hover:bg-[#F3F1EC]'
                }`}
              >
                <Phone className="h-3.5 w-3.5" />
                {au.phoneTab}
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthMethod('email');
                  setError('');
                }}
                className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-extrabold transition ${
                  authMethod === 'email'
                    ? 'bg-[#146C43] text-white shadow-xs'
                    : 'text-[#5C645E] hover:bg-[#F3F1EC]'
                }`}
              >
                <Mail className="h-3.5 w-3.5" />
                {au.emailTab}
              </button>
            </div>
          </div>

          {/* Contact Input */}
          {authMethod === 'phone' ? (
            <div>
              <label className="mb-1 block text-xs font-bold text-[#5C645E]">{au.phoneLabel}</label>
              <div className="flex items-center overflow-hidden rounded-xl border border-[#E8E4DC] bg-white focus-within:border-[#146C43] focus-within:ring-2 focus-within:ring-[#146C43]/15">
                <span className="border-r border-[#E8E4DC] bg-[#F3F1EC] px-3 py-2.5 text-sm font-bold text-[#5C645E]">
                  +91
                </span>
                <input
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  required
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value.replace(/\D/g, '').slice(0, 10));
                    setError('');
                  }}
                  placeholder={au.phonePlaceholder}
                  className="w-full px-3 py-2.5 text-sm font-semibold tracking-wide outline-none"
                />
              </div>
            </div>
          ) : (
            <div>
              <label className="mb-1 block text-xs font-bold text-[#5C645E]">{au.emailLabel}</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError('');
                }}
                placeholder={au.emailPlaceholder}
                className="w-full rounded-xl border border-[#E8E4DC] bg-white px-3.5 py-2.5 text-sm font-medium outline-none focus:border-[#146C43] focus:ring-2 focus:ring-[#146C43]/15"
              />
            </div>
          )}

          {/* Village Selection Row */}
          <div>
            <label className="mb-1 block text-xs font-bold text-[#5C645E]">
              {au.villageLabel}
            </label>
            <button
              type="button"
              onClick={onOpenVillagePicker}
              className="flex w-full items-center justify-between gap-2 rounded-xl border border-[#CBE6D6] bg-[#F1FAF5] px-3.5 py-2.5 text-left transition hover:border-[#146C43]"
            >
              <div className="flex min-w-0 items-center gap-2">
                <MapPin className="h-4 w-4 shrink-0 text-[#146C43]" />
                <div className="min-w-0">
                  <div className="truncate text-sm font-extrabold text-[#1A1D1B]">{villageName}</div>
                  {wardName && (
                    <div className="truncate text-[11px] font-medium text-[#5C645E]">{wardName}</div>
                  )}
                </div>
              </div>
              <span className="shrink-0 rounded-lg bg-[#146C43] px-2.5 py-1 text-[11px] font-bold text-white">
                {au.chooseVillageBtn}
              </span>
            </button>
          </div>

          {/* Optional House Address */}
          <div>
            <label className="mb-1 flex items-center gap-1.5 text-xs font-bold text-[#5C645E]">
              <Home className="h-3.5 w-3.5 text-[#D96B0A]" />
              {au.houseLabel}
            </label>
            <input
              type="text"
              value={houseAddress}
              onChange={(e) => setHouseAddress(e.target.value)}
              placeholder={au.housePlaceholder}
              className="w-full rounded-xl border border-[#E8E4DC] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#146C43]"
            />
          </div>

          {error && (
            <div className="rounded-xl border border-[#F3B8B8] bg-[#FFF0F0] px-3 py-2 text-xs font-bold text-[#C92A2A]">
              {error}
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="space-y-2 border-t border-[#E8E4DC] bg-white p-4">
          <button
            type="submit"
            className="w-full rounded-2xl bg-[#146C43] py-3.5 text-sm font-extrabold text-white shadow-md transition hover:bg-[#0F5132]"
          >
            {isEditing ? au.saveBtn : au.submitBtn}
          </button>

          {isEditing && onSignOut && (
            <button
              type="button"
              onClick={onSignOut}
              className="flex w-full items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold text-[#C92A2A] hover:bg-[#FFF0F0]"
            >
              <LogOut className="h-3.5 w-3.5" />
              {au.signOutBtn}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
