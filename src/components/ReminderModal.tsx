import { useEffect, useState } from 'react';
import { BellRing, Calendar, Clock, Repeat, Volume2, X } from 'lucide-react';
import type { Language, ReminderCategory, ReminderRepeat } from '../types';
import { EXTRA_UI } from '../i18n/extraStrings';
import { toDateInputValue, toTimeInputValue } from '../utils/helpers';

export interface ReminderDraft {
  title: string;
  note: string;
  category: ReminderCategory;
  scheduledFor: number;
  repeat: ReminderRepeat;
  speakOnTrigger: boolean;
}

interface ReminderModalProps {
  open: boolean;
  onClose: () => void;
  language: Language;
  initialTitle?: string;
  initialNote?: string;
  initialCategory?: ReminderCategory;
  onSave: (draft: ReminderDraft) => void;
}

export function ReminderModal({
  open,
  onClose,
  language,
  initialTitle = '',
  initialNote = '',
  initialCategory = 'pension',
  onSave,
}: ReminderModalProps) {
  const ex = EXTRA_UI[language];
  const [title, setTitle] = useState(initialTitle);
  const [note, setNote] = useState(initialNote);
  const [category, setCategory] = useState<ReminderCategory>(initialCategory);
  const [dateStr, setDateStr] = useState('');
  const [timeStr, setTimeStr] = useState('');
  const [repeat, setRepeat] = useState<ReminderRepeat>('none');
  const [speakOnTrigger, setSpeakOnTrigger] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    const defaultDate = new Date(Date.now() + 5 * 60 * 1000);
    setTitle(initialTitle);
    setNote(initialNote);
    setCategory(initialCategory);
    setDateStr(toDateInputValue(defaultDate));
    setTimeStr(toTimeInputValue(defaultDate));
    setRepeat('none');
    setSpeakOnTrigger(true);
    setError('');
  }, [open, initialTitle, initialNote, initialCategory]);

  if (!open) return null;

  const applyPreset = (date: Date) => {
    setDateStr(toDateInputValue(date));
    setTimeStr(toTimeInputValue(date));
    setError('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const [y, m, d] = dateStr.split('-').map(Number);
    const [hh, mm] = timeStr.split(':').map(Number);
    const target = new Date(y, (m || 1) - 1, d || 1, hh || 0, mm || 0, 0, 0).getTime();

    if (!Number.isFinite(target) || target <= Date.now() - 1000) {
      setError(ex.futureTimeError);
      return;
    }

    onSave({
      title: title.trim(),
      note: note.trim(),
      category,
      scheduledFor: target,
      repeat,
      speakOnTrigger,
    });
    onClose();
  };

  const categories: { id: ReminderCategory; label: string; emoji: string }[] = [
    { id: 'pension', label: ex.catPension, emoji: '💰' },
    { id: 'ration', label: ex.catRation, emoji: '🌾' },
    { id: 'update', label: ex.catUpdate, emoji: '📢' },
    { id: 'medicine', label: ex.catMedicine, emoji: '💊' },
    { id: 'custom', label: ex.catCustom, emoji: '🔔' },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1A1D1B]/55 p-3 backdrop-blur-xs animate-fade-in sm:p-4"
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[90vh] w-full max-w-md flex-col overflow-hidden rounded-3xl border border-[#E8E4DC] bg-[#F8F7F4] shadow-2xl animate-slide-up"
      >
        <div className="flex items-start justify-between gap-3 bg-gradient-to-br from-[#D96B0A] to-[#B45309] px-5 py-4 text-white">
          <div className="flex items-start gap-2.5">
            <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-white/15">
              <BellRing className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold leading-tight">{ex.reminderModalTitle}</h2>
              <p className="mt-0.5 text-xs text-white/90">{ex.reminderModalSubtitle}</p>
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

        <div className="flex-1 space-y-3.5 overflow-y-auto p-4">
          {/* Category */}
          <div>
            <label className="mb-1.5 block text-xs font-bold text-[#5C645E]">
              {ex.reminderCategoryLabel}
            </label>
            <div className="flex flex-wrap gap-1.5">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategory(cat.id)}
                  className={`inline-flex items-center gap-1 rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                    category === cat.id
                      ? 'border-[#D96B0A] bg-[#FFF2E6] text-[#D96B0A]'
                      : 'border-[#E8E4DC] bg-white text-[#5C645E]'
                  }`}
                >
                  <span>{cat.emoji}</span>
                  <span>{cat.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Title & Note */}
          <div>
            <label className="mb-1 block text-xs font-bold text-[#5C645E]">
              {ex.reminderTitleLabel}
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={ex.reminderTitlePlaceholder}
              className="w-full rounded-xl border border-[#E8E4DC] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#D96B0A]"
            />
          </div>

          <textarea
            rows={2}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder={ex.reminderNotePlaceholder}
            className="w-full rounded-xl border border-[#E8E4DC] bg-white px-3.5 py-2 text-sm outline-none focus:border-[#D96B0A]"
          />

          {/* Quick Presets */}
          <div>
            <span className="mb-1.5 block text-xs font-bold text-[#5C645E]">
              {ex.quickPresetLabel}
            </span>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => applyPreset(new Date(Date.now() + 65 * 1000))}
                className="rounded-lg border border-[#CBE6D6] bg-[#E7F4ED] px-2.5 py-1 text-[11px] font-bold text-[#146C43] hover:bg-[#146C43] hover:text-white"
              >
                {ex.preset1Min}
              </button>
              <button
                type="button"
                onClick={() => applyPreset(new Date(Date.now() + 5 * 60 * 1000))}
                className="rounded-lg border border-[#E8E4DC] bg-white px-2.5 py-1 text-[11px] font-bold text-[#5C645E] hover:border-[#D96B0A]"
              >
                {ex.preset5Min}
              </button>
              <button
                type="button"
                onClick={() => {
                  const tmr = new Date();
                  tmr.setDate(tmr.getDate() + 1);
                  tmr.setHours(9, 0, 0, 0);
                  applyPreset(tmr);
                }}
                className="rounded-lg border border-[#E8E4DC] bg-white px-2.5 py-1 text-[11px] font-bold text-[#5C645E] hover:border-[#D96B0A]"
              >
                {ex.presetTomorrow9}
              </button>
              <button
                type="button"
                onClick={() => {
                  const next = new Date();
                  next.setMonth(next.getMonth() + 1, 1);
                  next.setHours(9, 0, 0, 0);
                  applyPreset(next);
                }}
                className="rounded-lg border border-[#E8E4DC] bg-white px-2.5 py-1 text-[11px] font-bold text-[#5C645E] hover:border-[#D96B0A]"
              >
                {ex.presetNextMonth1}
              </button>
            </div>
          </div>

          {/* Date & Time Inputs */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 flex items-center gap-1 text-xs font-bold text-[#5C645E]">
                <Calendar className="h-3.5 w-3.5 text-[#D96B0A]" />
                {ex.pickDateLabel}
              </label>
              <input
                type="date"
                required
                value={dateStr}
                min={toDateInputValue(new Date())}
                onChange={(e) => {
                  setDateStr(e.target.value);
                  setError('');
                }}
                className="w-full rounded-xl border border-[#E8E4DC] bg-white px-3 py-2.5 text-sm font-semibold outline-none focus:border-[#D96B0A]"
              />
            </div>
            <div>
              <label className="mb-1 flex items-center gap-1 text-xs font-bold text-[#5C645E]">
                <Clock className="h-3.5 w-3.5 text-[#D96B0A]" />
                {ex.pickTimeLabel}
              </label>
              <input
                type="time"
                required
                value={timeStr}
                onChange={(e) => {
                  setTimeStr(e.target.value);
                  setError('');
                }}
                className="w-full rounded-xl border border-[#E8E4DC] bg-white px-3 py-2.5 text-sm font-semibold outline-none focus:border-[#D96B0A]"
              />
            </div>
          </div>

          {error && (
            <div className="rounded-xl border border-[#F3B8B8] bg-[#FFF0F0] px-3 py-2 text-xs font-bold text-[#C92A2A]">
              {error}
            </div>
          )}

          {/* Repeat & Voice Options */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#E8E4DC] bg-white p-3">
            <div className="flex items-center gap-2 text-xs font-bold text-[#5C645E]">
              <Repeat className="h-4 w-4 text-[#146C43]" />
              <span>{ex.repeatLabel}</span>
            </div>
            <select
              value={repeat}
              onChange={(e) => setRepeat(e.target.value as ReminderRepeat)}
              className="rounded-lg border border-[#E8E4DC] bg-[#F8F7F4] px-2.5 py-1 text-xs font-bold outline-none focus:border-[#146C43]"
            >
              <option value="none">{ex.repeatNone}</option>
              <option value="daily">{ex.repeatDaily}</option>
              <option value="weekly">{ex.repeatWeekly}</option>
              <option value="monthly">{ex.repeatMonthly}</option>
            </select>
          </div>

          <label className="flex cursor-pointer items-center gap-2.5 rounded-2xl border border-[#E8E4DC] bg-white p-3 text-xs font-semibold text-[#1A1D1B]">
            <input
              type="checkbox"
              checked={speakOnTrigger}
              onChange={(e) => setSpeakOnTrigger(e.target.checked)}
              className="h-4 w-4 accent-[#146C43]"
            />
            <Volume2 className="h-4 w-4 shrink-0 text-[#146C43]" />
            <span>{ex.speakOnTriggerLabel}</span>
          </label>
        </div>

        <div className="border-t border-[#E8E4DC] bg-white p-4">
          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#D96B0A] py-3 text-sm font-extrabold text-white shadow-md transition hover:bg-[#BE5C06]"
          >
            <BellRing className="h-4 w-4" />
            {ex.saveReminderBtn}
          </button>
        </div>
      </form>
    </div>
  );
}
