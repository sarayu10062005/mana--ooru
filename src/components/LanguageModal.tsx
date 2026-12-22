import { Check, HeartHandshake, Volume2 } from 'lucide-react';
import type { Language } from '../types';
import { UI } from '../i18n/translations';
import { speakText } from '../utils/helpers';

interface LanguageModalProps {
  selected: Language;
  onSelect: (lang: Language) => void;
  onConfirm: () => void;
}

const LANGUAGES: { code: Language; native: string; sub: string; sample: string }[] = [
  {
    code: 'te',
    native: 'తెలుగు',
    sub: 'Telugu • మా ఊరి భాష',
    sample: 'మన ఊరుకు స్వాగతం. పెన్షన్, రేషన్ మరియు ఇంటికే ఫుడ్ డెలివరీ.',
  },
  {
    code: 'en',
    native: 'English',
    sub: 'Simple & clear English',
    sample: 'Welcome to ManaOoru. Pension alerts, ration updates, and local delivery.',
  },
  {
    code: 'hi',
    native: 'हिन्दी',
    sub: 'Hindi • सरल हिन्दी',
    sample: 'हमारा गाँव में आपका स्वागत है। पेंशन, राशन अलर्ट और घर तक डिलीवरी।',
  },
];

export function LanguageModal({ selected, onSelect, onConfirm }: LanguageModalProps) {
  const t = UI[selected];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1A1D1B]/55 p-4 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-md overflow-hidden rounded-3xl border border-[#E8E4DC] bg-[#F8F7F4] shadow-2xl animate-slide-up">
        <div className="bg-gradient-to-br from-[#146C43] to-[#0F5132] px-6 py-6 text-white">
          <div className="flex items-center gap-3">
            <img src="/icon.svg" alt="ManaOoru" className="h-12 w-12 rounded-2xl bg-white/10 p-0.5" />
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight">ManaOoru • మన ఊరు</h1>
              <p className="text-xs font-medium text-white/85 flex items-center gap-1 mt-0.5">
                <HeartHandshake className="h-3.5 w-3.5" />
                {t.nonCommercialBadge}
              </p>
            </div>
          </div>
          <h2 className="mt-5 text-lg font-bold">{t.chooseLanguageTitle}</h2>
          <p className="mt-1 text-sm text-white/85">{t.chooseLanguageSubtitle}</p>
        </div>

        <div className="space-y-3 p-5">
          {LANGUAGES.map((lang) => {
            const isSelected = selected === lang.code;
            return (
              <div
                key={lang.code}
                onClick={() => onSelect(lang.code)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && onSelect(lang.code)}
                className={`flex cursor-pointer items-center justify-between rounded-2xl border-2 px-4 py-3.5 transition ${
                  isSelected
                    ? 'border-[#146C43] bg-[#E7F4ED] shadow-xs'
                    : 'border-[#E8E4DC] bg-white hover:border-[#146C43]/40'
                }`}
              >
                <div>
                  <div className="text-lg font-bold text-[#1A1D1B]">{lang.native}</div>
                  <div className="text-xs font-medium text-[#5C645E]">{lang.sub}</div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelect(lang.code);
                      speakText(lang.sample, lang.code, `lang-${lang.code}`);
                    }}
                    title="Listen"
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E8E4DC] bg-white text-[#146C43] transition hover:bg-[#146C43] hover:text-white"
                  >
                    <Volume2 className="h-4 w-4" />
                  </button>
                  <div
                    className={`flex h-6 w-6 items-center justify-center rounded-full border-2 transition ${
                      isSelected ? 'border-[#146C43] bg-[#146C43] text-white' : 'border-[#D1CCC0]'
                    }`}
                  >
                    {isSelected && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
                  </div>
                </div>
              </div>
            );
          })}

          <button
            type="button"
            onClick={onConfirm}
            className="mt-2 w-full rounded-2xl bg-[#146C43] py-3.5 text-base font-bold text-white shadow-md transition hover:bg-[#0F5132] active:scale-[0.99]"
          >
            {t.continueBtn}
          </button>
        </div>
      </div>
    </div>
  );
}
