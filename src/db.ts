import Dexie, { type Table } from 'dexie';
import { createEmptyCard, type Card as FCard } from 'ts-fsrs';
import type { Lang, NoteSrc, Pack } from './content/types';
import { esReise } from './content/es-reise';
import { enC1 } from './content/en-c1';

export type CardType = 'cloze' | 'produce' | 'recognize' | 'dictation' | 'speak';

export interface Note extends NoteSrc { lang: Lang; packId: string; level?: string; extraVariants?: string[]; extraUpdated?: number; }
export interface CardRow {
  id: string; noteId: string; lang: Lang; type: CardType;
  unlocked: boolean; introduced?: number;
  fsrs: FCard; updated: number;
}
export interface ReviewRow { id?: number; rid: string; synced: 0 | 1; cardId: string; lang: Lang; ts: number; rating: number; auto?: string; answer?: string; ms?: number; hint?: boolean; }
export interface ReportRow { id?: number; rid: string; synced: 0 | 1; noteId: string; kind: string; text?: string; ts: number; done?: boolean; }
export interface LangSettings { active: boolean; newPerDay: number; dailyGoal: number; }
export interface Settings { id: 'main'; es: LangSettings; en: LangSettings; shorthand: boolean; strictPunct: boolean; retention: number; speakCards: boolean; weeklyDays: number; updatedAt?: number; }

class CooniDB extends Dexie {
  notes!: Table<Note, string>;
  cards!: Table<CardRow, string>;
  reviews!: Table<ReviewRow, number>;
  reports!: Table<ReportRow, number>;
  settings!: Table<Settings, string>;
  meta!: Table<{ key: string; value: unknown }, string>;
  constructor() {
    super('coonilingo');
    this.version(1).stores({
      notes: 'id, lang, packId',
      cards: 'id, noteId, lang, type, unlocked, [lang+unlocked]',
      reviews: '++id, cardId, lang, ts',
      reports: '++id, noteId, ts',
      settings: 'id',
      meta: 'key',
    });
    this.version(2).stores({
      cards: 'id, noteId, lang, type, unlocked, updated',
      reviews: '++id, cardId, lang, ts, rid, synced',
      reports: '++id, noteId, ts, rid, synced',
    }).upgrade(async tx => {
      await tx.table('reviews').toCollection().modify((r: any) => { r.rid = uid(); r.synced = 0; });
      await tx.table('reports').toCollection().modify((r: any) => { r.rid = uid(); r.synced = 0; });
    });
  }
}
export const uid = () => (crypto.randomUUID?.() ?? Math.random().toString(36).slice(2) + Date.now().toString(36));
export const db = new CooniDB();

export const PACKS: Pack[] = [esReise, enC1];

export const defaultSettings: Settings = {
  id: 'main',
  es: { active: true, newPerDay: 10, dailyGoal: 40 },
  en: { active: true, newPerDay: 5, dailyGoal: 20 },
  shorthand: true, strictPunct: false, retention: 0.9, speakCards: true, weeklyDays: 5,
};

export async function getSettings(): Promise<Settings> {
  return { ...defaultSettings, ...(await db.settings.get('main')) };
}
export async function saveSettings(s: Settings) { await db.settings.put({ ...s, updatedAt: Date.now() }); }

export async function syncPacks() {
  for (const p of PACKS) {
    const key = 'pack:' + p.id;
    const cur = (await db.meta.get(key))?.value as number | undefined;
    if (cur === p.version) continue;
    await db.transaction('rw', db.notes, db.cards, db.meta, async () => {
      for (const n of p.notes) {
        const old = await db.notes.get(n.id);
        await db.notes.put({ ...n, lang: p.lang, packId: p.id, level: p.level, extraVariants: old?.extraVariants, extraUpdated: old?.extraUpdated });
        for (const type of ['cloze', 'produce', 'recognize', 'dictation', 'speak'] as CardType[]) {
          const id = `${n.id}:${type}`;
          if (!(await db.cards.get(id))) {
            await db.cards.put({ id, noteId: n.id, lang: p.lang, type, unlocked: type === 'cloze', fsrs: createEmptyCard(new Date()), updated: 0 });
          }
        }
      }
      await db.meta.put({ key, value: p.version });
    });
  }
}

export async function exportAll() {
  return {
    app: 'CooniLingo', exported: new Date().toISOString(),
    cards: await db.cards.toArray(), reviews: await db.reviews.toArray(),
    reports: await db.reports.toArray(), settings: await db.settings.toArray(),
    notes: (await db.notes.toArray()).filter(n => n.extraVariants?.length).map(n => ({ id: n.id, extraVariants: n.extraVariants })),
  };
}

export async function importAll(data: any) {
  const revive = (c: any) => ({ ...c, fsrs: { ...c.fsrs, due: new Date(c.fsrs.due), last_review: c.fsrs.last_review ? new Date(c.fsrs.last_review) : undefined } });
  await db.transaction('rw', [db.cards, db.reviews, db.reports, db.settings, db.notes], async () => {
    await db.cards.bulkPut(data.cards.map((c: any) => ({ ...revive(c), updated: Date.now() })));
    await db.reviews.clear(); await db.reviews.bulkAdd(data.reviews.map((r: any) => { const { id, ...x } = r; return { rid: uid(), ...x, synced: 0 }; }));
    await db.reports.clear(); await db.reports.bulkAdd((data.reports ?? []).map((r: any) => { const { id, ...x } = r; return { rid: uid(), ...x, synced: 0 }; }));
    if (data.settings?.[0]) await db.settings.put(data.settings[0]);
    for (const n of data.notes ?? []) await db.notes.update(n.id, { extraVariants: n.extraVariants });
  });
}
