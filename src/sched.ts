import { fsrs, generatorParameters, Rating, State, type Grade } from 'ts-fsrs';
import { db, getSettings, uid, levelRank, type CardRow, type CardType } from './db';
import { scheduleSync } from './sync';

const hasSR = () => 'SpeechRecognition' in window || 'webkitSpeechRecognition' in window;
const hasTTS = () => 'speechSynthesis' in window;
import type { Lang, Story } from './content/types';
import { STORIES, storyOf } from './content/geschichten';

export { Rating };

let customW: number[] | undefined;
export function setWeights(w?: number[]) { customW = w; }
export function scheduler(retention = 0.9) {
  return fsrs(generatorParameters({ ...(customW ? { w: customW } : {}), request_retention: retention, enable_fuzz: true, enable_short_term: true, learning_steps: ['1m', '10m'], relearning_steps: ['10m'] }));
}

export function fach(c: CardRow): number {
  const f = c.fsrs;
  if (f.state === State.New || f.state === State.Learning || f.state === State.Relearning) return 1;
  const s = f.stability;
  if (s < 7) return 2;
  if (s < 28) return 3;
  if (s < 180) return 4;
  return 5;
}

export const FACH_NAMEN = ['', 'Neu / am Lernen', 'Angekommen', 'Gefestigt', 'Sicher', 'Gemeistert'];

export function startOfDay(d = new Date()) { const x = new Date(d); x.setHours(4, 0, 0, 0); if (d.getHours() < 4) x.setDate(x.getDate() - 1); return x.getTime(); }

export async function newIntroducedToday(lang: Lang) {
  const t = startOfDay();
  return db.cards.where('lang').equals(lang).filter(c => (c.type === 'cloze' || c.type === 'rule') && (c.introduced ?? 0) >= t).count();
}

export async function reviewsToday(lang?: Lang) {
  const t = startOfDay();
  return db.reviews.where('ts').aboveOrEqual(t).filter(r => !lang || r.lang === lang).count();
}

export async function buildQueue(lang: Lang): Promise<CardRow[]> {
  const s = await getSettings();
  const now = Date.now();
  const ahead = now + 20 * 60 * 1000;
  const all = await db.cards.where('lang').equals(lang).filter(c => c.unlocked && !c.parked && (c.type !== 'speak' || (s.speakCards && hasSR())) && (c.type !== 'dictation' || hasTTS())).toArray();
  const due = all.filter(c => c.fsrs.state !== State.New && c.fsrs.due.getTime() <= now).sort((a, b) => (a.deprio ? 1 : 0) - (b.deprio ? 1 : 0) || +a.fsrs.due - +b.fsrs.due);
  const left = Math.max(0, s[lang].newPerDay - await newIntroducedToday(lang));
  const notesSeenToday = new Set<string>();
  const fresh: CardRow[] = [];
  const notes = new Map((await db.notes.where('lang').equals(lang).toArray()).map(n => [n.id, n]));
  const readSet = new Set((await db.reads.toArray()).map(r => r.id));
  const key = (c: CardRow) => { const n = notes.get(c.noteId); const st = storyOf(c.noteId, n?.rule); return (c.deprio ? 1e6 : 0) + (st ? 1000 + st.idx : levelRank(n?.level) * 10 + (n?.order ?? 0)); };
  const ruleState = (ruleId?: string) => ruleId ? all.find(x => x.id === `${ruleId}:rule`) : undefined;
  const picked = new Set<string>();
  let entries = 0;
  for (const c of all.filter(c => c.fsrs.state === State.New).sort((a, b) => key(a) - key(b) || a.id.localeCompare(b.id))) {
    if (c.type !== 'cloze' && c.type !== 'rule') { fresh.push(c); continue; }
    if (entries >= left) continue;
    const st = storyOf(c.noteId, notes.get(c.noteId)?.rule);
    if (st && !readSet.has(st.story)) continue;
    const r = ruleState(notes.get(c.noteId)?.rule);
    if (r && r.fsrs.state === State.New && !picked.has(r.id)) continue;
    fresh.push(c); picked.add(c.id); entries++;
  }
  // Geschwister nicht am selben Tag
  const reviewedToday = new Set((await db.reviews.where('ts').aboveOrEqual(startOfDay()).toArray()).map(r => r.cardId.split(':')[0]));
  const freshOk = fresh.filter(c => c.type === 'cloze' || c.type === 'rule' || !reviewedToday.has(c.noteId)).filter(c => {
    if (c.type === 'cloze' || c.type === 'rule') return true;
    if (notesSeenToday.has(c.noteId)) return false;
    notesSeenToday.add(c.noteId); return true;
  });
  const learnAhead = due.length === 0 && freshOk.length === 0
    ? all.filter(c => (c.fsrs.state === State.Learning || c.fsrs.state === State.Relearning) && c.fsrs.due.getTime() <= ahead).sort((a, b) => +a.fsrs.due - +b.fsrs.due)
    : [];
  // neue Karten zwischen Wiederholungen mischen
  const q: CardRow[] = [];
  const d = [...due], n = [...freshOk];
  while (d.length || n.length) { if (d.length) q.push(d.shift()!); if (d.length) q.push(d.shift()!); if (n.length) q.push(n.shift()!); }
  return [...q, ...learnAhead];
}

export async function counts(lang: Lang) {
  const q = await buildQueue(lang);
  return { due: q.filter(c => c.fsrs.state !== State.New).length, fresh: q.filter(c => c.fsrs.state === State.New).length };
}

export async function nextLearning(lang: Lang) {
  const all = await db.cards.where('lang').equals(lang).filter(c => c.unlocked && (c.fsrs.state === State.Learning || c.fsrs.state === State.Relearning)).toArray();
  if (!all.length) return null;
  return Math.min(...all.map(c => +c.fsrs.due));
}

let lastUndo: { card: CardRow; rid: string; sibs: CardRow[] } | null = null;
export const canUndo = () => !!lastUndo;
export async function undoLast() {
  if (!lastUndo) return;
  const u = lastUndo; lastUndo = null;
  await db.transaction('rw', db.cards, db.reviews, async () => {
    await db.cards.put({ ...u.card, updated: Date.now() });
    for (const s of u.sibs) await db.cards.put({ ...s, updated: Date.now() });
    await db.reviews.where('rid').equals(u.rid).delete();
  });
  scheduleSync();
}

export function xpFor(card: CardRow, grade: number, hint?: boolean) {
  if (card.type === 'rule') return grade === Rating.Again ? 2 : 6;
  const base = ({ [Rating.Again]: 2, [Rating.Hard]: 6, [Rating.Good]: 10, [Rating.Easy]: 12 } as Record<number, number>)[grade] ?? 0;
  const bonus = card.type === 'produce' || card.type === 'speak' ? 1.3 : 1;
  return Math.round(base * bonus * (hint ? .5 : 1));
}

export async function answer(card: CardRow, grade: Grade, info: { auto?: string; answer?: string; ms?: number; hint?: boolean }) {
  const s = await getSettings();
  const f = scheduler(s.retention);
  const now = new Date();
  const wasNew = card.fsrs.state === State.New;
  const res = f.next(card.fsrs, now, grade);
  const upd: CardRow = { ...card, fsrs: res.card, updated: Date.now(), introduced: wasNew ? Date.now() : card.introduced, deprio: wasNew ? card.deprio : undefined };
  const xp = xpFor(card, grade, info.hint);
  const rid = uid();
  const sibsBefore = await db.cards.where('noteId').equals(card.noteId).filter(c => c.id !== card.id).toArray();
  lastUndo = { card, rid, sibs: sibsBefore };
  await db.transaction('rw', db.cards, db.reviews, async () => {
    await db.cards.put(upd);
    await db.reviews.add({ rid, synced: 0, cardId: card.id, lang: card.lang, ts: Date.now(), rating: grade, xp, ...info });
    // Lückenkarte im Langzeit-Modus -> Übersetzungskarten freischalten
    const chain: Partial<Record<CardType, CardType[]>> = { cloze: ['produce', 'recognize'], produce: ['dictation', 'speak'] };
    if (chain[card.type] && res.card.state === State.Review) {
      for (const t of chain[card.type]!) {
        const id = `${card.noteId}:${t}`;
        const sib = await db.cards.get(id);
        if (sib && !sib.unlocked) await db.cards.update(id, { unlocked: true, updated: Date.now() });
      }
    }
  });
  scheduleSync();
  return { card: upd, xp };
}

// Wartebank & hinten anstellen (ganze Notiz)
export async function parkNote(noteId: string, parked: boolean) {
  await db.cards.where('noteId').equals(noteId).modify({ parked, updated: Date.now() });
  scheduleSync();
}
export async function deprioNote(noteId: string) {
  await db.cards.where('noteId').equals(noteId).modify({ deprio: Date.now(), updated: Date.now() });
  scheduleSync();
}

export function previewIntervals(card: CardRow, retention = 0.9): Record<number, string> {
  const f = scheduler(retention);
  const now = new Date();
  const r = f.repeat(card.fsrs, now);
  const out: Record<number, string> = {};
  for (const g of [Rating.Again, Rating.Hard, Rating.Good, Rating.Easy]) out[g] = human(+r[g as Grade].card.due - +now);
  return out;
}

export function human(ms: number) {
  const m = ms / 60000;
  if (m < 60) return `${Math.max(1, Math.round(m))} Min`;
  const h = m / 60; if (h < 24) return `${Math.round(h)} Std`;
  const d = h / 24; if (d < 31) return `${Math.round(d)} ${Math.round(d) === 1 ? 'Tag' : 'Tage'}`;
  const mo = d / 30.4; if (mo < 12) return `${Math.round(mo)} Mon`;
  return `${(d / 365).toFixed(1).replace('.', ',')} J`;
}


// Geschichten
export interface StoryState { story: Story; locked: number; open: number; read: boolean; }
export async function storyStates(lang: Lang): Promise<StoryState[]> {
  const readSet = new Set((await db.reads.toArray()).map(r => r.id));
  const notes = new Map((await db.notes.where('lang').equals(lang).toArray()).map(n => [n.id, n]));
  const fresh = await db.cards.where('lang').equals(lang).filter(c => (c.type === 'cloze' || c.type === 'rule') && c.fsrs.state === State.New && !c.parked).toArray();
  const cnt = new Map<string, number>();
  for (const c of fresh) { const st = storyOf(c.noteId, notes.get(c.noteId)?.rule); if (st) cnt.set(st.story, (cnt.get(st.story) ?? 0) + 1); }
  return STORIES.filter(s => s.lang === lang).map(s => { const read = readSet.has(s.id); const n = cnt.get(s.id) ?? 0; return { story: s, read, locked: read ? 0 : n, open: read ? n : 0 }; });
}
export async function nextStory(lang: Lang) {
  const all = await storyStates(lang);
  return { next: all.find(x => !x.read && x.locked > 0), backlog: all.reduce((a, x) => a + x.open, 0) };
}
