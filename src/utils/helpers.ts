import type { Language, LocalizedText } from '../types';

export function tLoc(value: LocalizedText, lang: Language): string {
  return value[lang] || value.en || value.te || value.hi || '';
}

export function makeLocalized(text: string): LocalizedText {
  return { en: text, te: text, hi: text };
}

export function formatCurrency(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}

export function formatTimeShort(timestamp: number, lang: Language): string {
  const diffSec = Math.floor((Date.now() - timestamp) / 1000);
  if (diffSec < 60) {
    return lang === 'te' ? 'ఇప్పుడే' : lang === 'hi' ? 'अभी' : 'Just now';
  }
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) {
    return lang === 'te'
      ? `${diffMin} ని. క్రితం`
      : lang === 'hi'
        ? `${diffMin} मि. पहले`
        : `${diffMin}m ago`;
  }
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) {
    return lang === 'te'
      ? `${diffHr} గం. క్రితం`
      : lang === 'hi'
        ? `${diffHr} घं. पहले`
        : `${diffHr}h ago`;
  }
  const d = new Date(timestamp);
  return d.toLocaleDateString(lang === 'te' ? 'te-IN' : lang === 'hi' ? 'hi-IN' : 'en-IN', {
    day: 'numeric',
    month: 'short',
  });
}

let activeSpeechId: string | null = null;

export function speakText(text: string, lang: Language, id?: string, onEnd?: () => void): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return false;
  }
  window.speechSynthesis.cancel();
  if (id && activeSpeechId === id) {
    activeSpeechId = null;
    onEnd?.();
    return false;
  }

  const utterance = new SpeechSynthesisUtterance(text);
  const langTag = lang === 'te' ? 'te-IN' : lang === 'hi' ? 'hi-IN' : 'en-IN';
  utterance.lang = langTag;
  utterance.rate = 0.92;
  utterance.pitch = 1.0;

  const voices = window.speechSynthesis.getVoices();
  const preferred =
    voices.find((v) => v.lang.toLowerCase().startsWith(lang)) ||
    voices.find((v) => v.lang.toLowerCase().startsWith('en-in')) ||
    voices[0];
  if (preferred) {
    utterance.voice = preferred;
  }

  activeSpeechId = id || 'default';
  utterance.onend = () => {
    activeSpeechId = null;
    onEnd?.();
  };
  utterance.onerror = () => {
    activeSpeechId = null;
    onEnd?.();
  };

  window.speechSynthesis.speak(utterance);
  return true;
}

export function stopSpeaking(): void {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
  activeSpeechId = null;
}

export function playNotificationChime(): void {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const notes = [523.25, 659.25, 783.99];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.09);
      gain.gain.setValueAtTime(0.001, now + idx * 0.09);
      gain.gain.exponentialRampToValueAtTime(0.08, now + idx * 0.09 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.09 + 0.28);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.09);
      osc.stop(now + idx * 0.09 + 0.3);
    });
  } catch {
    // Ignore audio errors if autoplay policy blocks it
  }
}

export function getNotificationPermission(): NotificationPermission | 'unsupported' {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return Notification.permission;
}

export async function requestBrowserNotificationPermission(): Promise<NotificationPermission | 'unsupported'> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  try {
    return await Notification.requestPermission();
  } catch {
    return Notification.permission;
  }
}

export function sendBrowserNotification(title: string, body: string): void {
  if (typeof window === 'undefined' || !('Notification' in window)) return;
  if (Notification.permission !== 'granted') return;
  try {
    new Notification(title, {
      body,
      icon: '/icon.svg',
      badge: '/icon.svg',
    });
  } catch {
    // Some mobile contexts require SW registration for Notification constructor
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.ready
        .then((reg) => reg.showNotification(title, { body, icon: '/icon.svg', badge: '/icon.svg' }))
        .catch(() => undefined);
    }
  }
}

export function playReminderBell(): void {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    // Gentle double-ring notification bell
    const rings = [
      { t: 0, freq: 880 },
      { t: 0.14, freq: 1174.66 },
      { t: 0.42, freq: 880 },
      { t: 0.56, freq: 1318.51 },
    ];
    rings.forEach(({ t, freq }) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + t);
      gain.gain.setValueAtTime(0.001, now + t);
      gain.gain.exponentialRampToValueAtTime(0.14, now + t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + t + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + t);
      osc.stop(now + t + 0.38);
    });
  } catch {
    // Ignore audio errors
  }

  // Subtle vibration on supported mobile devices
  if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    try {
      navigator.vibrate([180, 90, 220]);
    } catch {
      // Ignore
    }
  }
}

export function toDateInputValue(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function toTimeInputValue(date: Date): string {
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

export function formatScheduledDateTime(timestamp: number, lang: Language): string {
  const d = new Date(timestamp);
  const locale = lang === 'te' ? 'te-IN' : lang === 'hi' ? 'hi-IN' : 'en-IN';
  return d.toLocaleString(locale, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function formatCountdown(targetMs: number, nowMs: number, lang: Language): string {
  const diffMs = targetMs - nowMs;
  if (diffMs <= 0) {
    return lang === 'te' ? 'ఇప్పుడే!' : lang === 'hi' ? 'अभी!' : 'Due now!';
  }
  const totalSec = Math.ceil(diffMs / 1000);
  if (totalSec < 60) {
    return lang === 'te' ? `${totalSec} సె.` : lang === 'hi' ? `${totalSec} से.` : `in ${totalSec}s`;
  }
  const totalMin = Math.floor(totalSec / 60);
  if (totalMin < 60) {
    const remSec = totalSec % 60;
    return lang === 'te'
      ? `${totalMin} ని. ${remSec} సె.`
      : lang === 'hi'
        ? `${totalMin} मि. ${remSec} से.`
        : `in ${totalMin}m ${remSec}s`;
  }
  const totalHr = Math.floor(totalMin / 60);
  if (totalHr < 24) {
    const remMin = totalMin % 60;
    return lang === 'te'
      ? `${totalHr} గం. ${remMin} ని.`
      : lang === 'hi'
        ? `${totalHr} घं. ${remMin} मि.`
        : `in ${totalHr}h ${remMin}m`;
  }
  const days = Math.floor(totalHr / 24);
  return lang === 'te'
    ? `${days} రోజుల్లో`
    : lang === 'hi'
      ? `${days} दिन में`
      : `in ${days}d`;
}

export function getNextRepeatTime(fromMs: number, repeat: 'none' | 'daily' | 'weekly' | 'monthly'): number | null {
  if (repeat === 'none') return null;
  const d = new Date(fromMs);
  if (repeat === 'daily') d.setDate(d.getDate() + 1);
  if (repeat === 'weekly') d.setDate(d.getDate() + 7);
  if (repeat === 'monthly') d.setMonth(d.getMonth() + 1);
  return d.getTime();
}
