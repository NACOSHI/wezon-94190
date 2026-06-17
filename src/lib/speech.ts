/**
 * Shared TTS helper — picks the best available female voice from the device
 * and applies warm/friendly defaults. Falls back to any voice for the language
 * if no female voice is found.
 */

// Map app language codes → BCP-47 locales the browser uses.
const LANG_TO_LOCALE: Record<string, string> = {
  fr: "fr-FR",
  en: "en-US",
  es: "es-ES",
  pt: "pt-BR",
  de: "de-DE",
  it: "it-IT",
  nl: "nl-NL",
  pl: "pl-PL",
  tr: "tr-TR",
  ja: "ja-JP",
  ko: "ko-KR",
  hi: "hi-IN",
  zh: "zh-CN",
  zht: "zh-TW",
  ru: "ru-RU",
  ar: "ar-SA",
  // West African fallbacks — no native voices exist on most devices, use closest carrier
  ewe: "fr-FR",
  kabye: "fr-FR",
  hausa: "en-US",
  twi: "en-GB",
  dioula: "fr-FR",
  moore: "fr-FR",
  fon: "fr-FR",
  wolof: "fr-FR",
};

// Common female voice name hints across iOS/macOS/Android/Windows.
const FEMALE_HINTS = [
  "female", "femme", "woman",
  // Apple
  "samantha", "victoria", "karen", "moira", "tessa", "fiona", "amelie", "amélie",
  "audrey", "marie", "thomas's wife", "monica", "paulina", "luciana", "joana",
  "anna", "alice", "ellen", "kyoko", "yuna", "sin-ji",
  // Google / Android
  "google français", "google english", "google deutsch", "google español",
  // Microsoft
  "zira", "hazel", "susan", "catherine", "linda", "heera", "huihui",
  "hortense", "julie", "elsa", "helena", "irina", "haruka",
  // Other
  "natalia", "milena", "anna", "claudia",
];

const MALE_HINTS = [
  "male", "homme", "man",
  "daniel", "alex", "fred", "diego", "jorge", "luca",
  "thomas", "nicolas", "henri", "antonio",
  "david", "mark", "george", "paul", "richard",
];

let cachedVoices: SpeechSynthesisVoice[] | null = null;

function loadVoices(): SpeechSynthesisVoice[] {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return [];
  const voices = window.speechSynthesis.getVoices();
  if (voices && voices.length) cachedVoices = voices;
  return cachedVoices ?? [];
}

// Some browsers populate voices async — warm cache on first import.
if (typeof window !== "undefined" && "speechSynthesis" in window) {
  loadVoices();
  window.speechSynthesis.addEventListener?.("voiceschanged", () => {
    cachedVoices = window.speechSynthesis.getVoices();
  });
}

function scoreVoice(v: SpeechSynthesisVoice, locale: string): number {
  const name = v.name.toLowerCase();
  let score = 0;
  // Locale match
  if (v.lang?.toLowerCase() === locale.toLowerCase()) score += 100;
  else if (v.lang?.toLowerCase().startsWith(locale.split("-")[0].toLowerCase())) score += 60;
  // Female hint
  if (FEMALE_HINTS.some((h) => name.includes(h))) score += 50;
  // Penalize obvious male voices
  if (MALE_HINTS.some((h) => name.includes(h))) score -= 40;
  // Prefer "enhanced" / "premium" / "natural" / "neural" voices
  if (/enhanced|premium|natural|neural|google|microsoft/.test(name)) score += 15;
  // Slight bonus for default voice
  if ((v as any).default) score += 3;
  return score;
}

export function pickFemaleVoice(appLang: string): SpeechSynthesisVoice | null {
  const voices = loadVoices();
  if (!voices.length) return null;
  const locale = LANG_TO_LOCALE[appLang] ?? appLang;
  const ranked = voices
    .map((v) => ({ v, s: scoreVoice(v, locale) }))
    .sort((a, b) => b.s - a.s);
  return ranked[0]?.v ?? null;
}

export interface SpeakOptions {
  lang?: string;            // App language code (fr, en, ar, …)
  rate?: number;            // 0.7–1.2
  pitch?: number;           // 0–2
  volume?: number;          // 0–1
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (e: any) => void;
}

/**
 * Speak text with the best available female voice and warm defaults.
 * Cancels any ongoing speech first.
 */
export function speak(text: string, opts: SpeakOptions = {}): void {
  if (typeof window === "undefined" || !("speechSynthesis" in window) || !text) return;
  const synth = window.speechSynthesis;
  try { synth.cancel(); } catch { /* ignore */ }

  const utterance = new SpeechSynthesisUtterance(text);
  const lang = opts.lang ?? "fr";
  const locale = LANG_TO_LOCALE[lang] ?? lang;
  utterance.lang = locale;

  const voice = pickFemaleVoice(lang);
  if (voice) utterance.voice = voice;

  // Warm, friendly hospitality defaults
  utterance.rate = opts.rate ?? 0.95;
  utterance.pitch = opts.pitch ?? 1.15; // slightly higher → friendlier, more feminine
  utterance.volume = opts.volume ?? 0.9;

  if (opts.onStart) utterance.onstart = opts.onStart;
  if (opts.onEnd) utterance.onend = opts.onEnd;
  if (opts.onError) utterance.onerror = opts.onError;

  synth.speak(utterance);
}

export function stopSpeaking() {
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    try { window.speechSynthesis.cancel(); } catch { /* ignore */ }
  }
}
