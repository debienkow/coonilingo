import type { Lang } from './content/types';

export type Verdict = 'correct' | 'almost' | 'wrong';
export interface TokenRes { word: string; kind: 'ok' | 'accent' | 'typo' | 'wrong' | 'extra' | 'missing'; expected?: string; }
export interface CheckRes { verdict: Verdict; tokens: TokenRes[]; best: string; notes: string[]; }

const MEANING_ACCENTS = new Set(['esta|está', 'este|esté', 'si|sí', 'tu|tú', 'el|él', 'mi|mí', 'te|té', 'se|sé', 'de|dé', 'mas|más', 'hablo|habló', 'llego|llegó', 'paso|pasó', 'papa|papá', 'trabajo|trabajó', 'compro|compró', 'tomo|tomó', 'esta|ésta']);

const EN_CONTR: [RegExp, string][] = [
  [/\bcan't\b/g, 'cannot'], [/\bwon't\b/g, 'will not'], [/\bn't\b/g, ' not'], [/\b(\w+)n't\b/g, '$1 not'],
  [/\bi'm\b/g, 'i am'], [/\b(\w+)'re\b/g, '$1 are'], [/\b(\w+)'ve\b/g, '$1 have'], [/\b(\w+)'ll\b/g, '$1 will'],
  [/\b(\w+)'d\b/g, '$1 would'], [/\blet's\b/g, 'let us'], [/\b(it|that|he|she|what|there|here)'s\b/g, '$1 is'],
];

export const stripAcc = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').normalize('NFC');

export function normalize(s: string, lang: Lang, strictPunct = false) {
  let x = s.normalize('NFC').toLowerCase().replace(/[’‘`´]/g, "'").replace(/[“”«»"]/g, '').replace(/\s+/g, ' ').trim();
  if (lang === 'en') { x = x.replace(/\bcan't\b/g, 'cannot'); for (const [r, t] of EN_CONTR) x = x.replace(r, t); x = x.replace(/\bcannot\b/g, 'can not'); }
  x = x.replace(/[.,;:!?…]/g, ' ');
  if (!strictPunct) x = x.replace(/[¿¡]/g, ' ');
  return x.replace(/\s+/g, ' ').trim();
}

function lev(a: string, b: string) {
  const m = a.length, n = b.length; const d = Array.from({ length: m + 1 }, (_, i) => [i, ...Array(n).fill(0)]);
  for (let j = 1; j <= n; j++) d[0][j] = j;
  for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++)
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1),
      i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1] ? d[i - 2][j - 2] + 1 : Infinity);
  return d[m][n];
}

function pairKind(u: string, e: string): TokenRes['kind'] {
  if (u === e) return 'ok';
  if (stripAcc(u) === stripAcc(e)) {
    const k1 = `${stripAcc(e)}|${e}`, k2 = `${stripAcc(u)}|${u}`;
    return MEANING_ACCENTS.has(k1) || MEANING_ACCENTS.has(k2) ? 'wrong' : 'accent';
  }
  if (e.length >= 4 && lev(stripAcc(u), stripAcc(e)) === 1) return 'typo';
  return 'wrong';
}
const cost = (k: TokenRes['kind']) => k === 'ok' ? 0 : k === 'accent' ? 0.3 : k === 'typo' ? 0.5 : 1.2;

function align(user: string[], exp: string[]) {
  const m = user.length, n = exp.length;
  const D = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) D[i][0] = i; for (let j = 0; j <= n; j++) D[0][j] = j;
  for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++)
    D[i][j] = Math.min(D[i - 1][j] + 1, D[i][j - 1] + 1, D[i - 1][j - 1] + cost(pairKind(user[i - 1], exp[j - 1])));
  const out: TokenRes[] = []; let i = m, j = n;
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && D[i][j] === D[i - 1][j - 1] + cost(pairKind(user[i - 1], exp[j - 1]))) { out.unshift({ word: user[i - 1], kind: pairKind(user[i - 1], exp[j - 1]), expected: exp[j - 1] }); i--; j--; }
    else if (i > 0 && D[i][j] === D[i - 1][j] + 1) { out.unshift({ word: user[i - 1], kind: 'extra' }); i--; }
    else { out.unshift({ word: '', kind: 'missing', expected: exp[j - 1] }); j--; }
  }
  return { score: D[m][n], tokens: out };
}

export function check(input: string, candidates: string[], lang: Lang, strictPunct = false): CheckRes {
  const u = normalize(input, lang, strictPunct);
  if (lang === 'en') {
    const flat = (x: string) => x.toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
    for (const c of candidates) if (flat(input) === flat(c) && normalize(c, lang) !== u)
      return { verdict: 'almost', tokens: u.split(' ').map(w => ({ word: w, kind: 'ok' as const })), best: c, notes: ['Apostroph fehlt'] };
  }
  let best: { score: number; tokens: TokenRes[]; cand: string } | null = null;
  for (const c of candidates) {
    const e = normalize(c, lang, strictPunct);
    if (u === e) return { verdict: 'correct', tokens: u.split(' ').map(w => ({ word: w, kind: 'ok' })), best: c, notes: [] };
    const a = align(u ? u.split(' ') : [], e.split(' '));
    if (!best || a.score < best.score) best = { ...a, cand: c };
  }
  const t = best!.tokens;
  const hard = t.some(x => x.kind === 'wrong' || x.kind === 'extra' || x.kind === 'missing');
  const notes: string[] = [];
  if (t.some(x => x.kind === 'accent')) notes.push('Akzent fehlt oder sitzt falsch');
  if (t.some(x => x.kind === 'typo')) notes.push('Tippfehler');
  if (t.some(x => x.kind === 'wrong' && x.expected && stripAcc(x.word) === stripAcc(x.expected))) notes.push('Hier ändert der Akzent die Bedeutung');
  if (lang === 'es' && strictPunct === false && /^[¿¡]/.test(best!.cand) && !/^[¿¡]/.test(input.trim())) notes.push('Tipp: Im Spanischen beginnt der Satz mit ¿ bzw. ¡');
  return { verdict: hard ? 'wrong' : 'almost', tokens: t, best: best!.cand, notes };
}

// Kurzschreibweise für Sonderzeichen
const SHORT: [RegExp, string][] = [
  [/n~$/, 'ñ'], [/N~$/, 'Ñ'], [/a'$/, 'á'], [/e'$/, 'é'], [/i'$/, 'í'], [/o'$/, 'ó'], [/u'$/, 'ú'],
  [/A'$/, 'Á'], [/E'$/, 'É'], [/I'$/, 'Í'], [/O'$/, 'Ó'], [/U'$/, 'Ú'], [/u:$/, 'ü'], [/U:$/, 'Ü'], [/\?\?$/, '¿'], [/!!$/, '¡'],
];
export function applyShorthand(before: string) {
  for (const [r, t] of SHORT) if (r.test(before)) return before.replace(r, t);
  return null;
}
