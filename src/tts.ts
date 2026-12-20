import type { Lang } from './content/types';

const LOCALE: Record<Lang, string> = { es: 'es-ES', en: 'en-US' };
let voices: SpeechSynthesisVoice[] = [];
if ('speechSynthesis' in window) {
  const load = () => { voices = speechSynthesis.getVoices(); };
  load(); speechSynthesis.onvoiceschanged = load;
}

export function canSpeak() { return 'speechSynthesis' in window; }

export function speak(text: string, lang: Lang, slow = false) {
  if (!canSpeak()) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = LOCALE[lang];
  const v = voices.find(v => v.lang === LOCALE[lang]) ?? voices.find(v => v.lang.startsWith(lang));
  if (v) u.voice = v;
  u.rate = slow ? 0.65 : 0.95;
  speechSynthesis.speak(u);
}
