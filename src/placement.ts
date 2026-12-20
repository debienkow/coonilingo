import { State, createEmptyCard } from 'ts-fsrs';
import { db, LEVELS, type CardRow, type Note } from './db';
import type { Lang } from './content/types';

export interface Probe { note: Note; card: CardRow; }

// Stichprobe: bis zu 3 ungelernte Sätze je Thema
export async function buildProbes(lang: Lang, perTopic = 3): Promise<Probe[]> {
  const cards = await db.cards.where('lang').equals(lang).filter(c => c.type === 'cloze' && c.fsrs.state === State.New).toArray();
  const notes = new Map((await db.notes.where('lang').equals(lang).toArray()).map(n => [n.id, n]));
  const byTopic = new Map<string, Probe[]>();
  for (const c of cards) {
    const n = notes.get(c.noteId); if (!n) continue;
    if (!byTopic.has(n.topic)) byTopic.set(n.topic, []);
    byTopic.get(n.topic)!.push({ note: n, card: c });
  }
  const out: Probe[] = [];
  for (const list of byTopic.values()) {
    list.sort(() => Math.random() - .5);
    out.push(...list.slice(0, perTopic));
  }
  return out.sort(() => Math.random() - .5);
}

// Stichprobe je Niveau (aufsteigend)
export async function probesByLevel(lang: Lang, per = 8) {
  const cards = await db.cards.where('lang').equals(lang).filter(c => c.type === 'cloze' && c.fsrs.state === State.New).toArray();
  const notes = new Map((await db.notes.where('lang').equals(lang).toArray()).map(n => [n.id, n]));
  const out: { level: string; probes: Probe[] }[] = [];
  for (const lv of LEVELS) {
    const list = cards.map(c => ({ card: c, note: notes.get(c.noteId)! })).filter(p => p.note && p.note.level === lv);
    if (!list.length) continue;
    list.sort(() => Math.random() - .5);
    out.push({ level: lv, probes: list.slice(0, per) });
  }
  return out;
}
export async function notesOfLevel(lang: Lang, level: string) {
  return (await db.notes.where('lang').equals(lang).filter(n => n.level === level).toArray()).map(n => n.id);
}

// Als bekannt einsortieren (Fach 3, verteilte Fälligkeit)
export async function markKnown(noteIds: string[], stabilityDays = 21) {
  const now = Date.now();
  await db.transaction('rw', db.cards, async () => {
    for (const id of noteIds) {
      const c = (await db.cards.get(`${id}:cloze`)) ?? (await db.cards.get(`${id}:rule`));
      if (!c || c.fsrs.state !== State.New) continue;
      const base = createEmptyCard(new Date(now));
      const days = stabilityDays * (0.5 + Math.random() * 0.7);
      await db.cards.put({
        ...c, introduced: now, updated: now,
        fsrs: { ...base, state: State.Review, stability: stabilityDays, difficulty: 5, reps: 1, last_review: new Date(now), due: new Date(now + days * 86400000), scheduled_days: Math.round(days) },
      });
      for (const t of ['produce', 'recognize']) {
        const s = await db.cards.get(`${id}:${t}`);
        if (s && !s.unlocked) await db.cards.update(s.id, { unlocked: true, updated: now });
      }
    }
  });
}

export function estimateLevel(lang: Lang, share: number) {
  if (lang === 'en') return share >= .85 ? 'C1 sicher' : share >= .6 ? 'C1 mit Lücken' : 'B2';
  return share >= .85 ? 'B1+ (Grundlagen sitzen)' : share >= .6 ? 'B1' : share >= .35 ? 'A2–B1' : 'A2 (eingerostet)';
}
