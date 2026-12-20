import { db } from './db';
import { startOfDay, fach } from './sched';
import type { Lang } from './content/types';

const DAY = 86400000;
export const MIN_PORTION = 5;

export const RANKS: [number, string, string][] = [
  [0, 'Erstsemester', '📚'], [25, 'Bachelor', '🎓'], [75, 'Master', '📜'], [150, 'Doktorand', '🔬'],
  [300, 'Doktor', '🧐'], [600, 'Privatdozent', '🏛️'], [1000, 'Professor', '👑'], [2000, 'Emeritus', '🌟'],
];

export async function dayCounts() {
  const m = new Map<number, number>();
  await db.reviews.each(r => { const d = startOfDay(new Date(r.ts)); m.set(d, (m.get(d) ?? 0) + 1); });
  return m;
}

// Streak mit Schutztagen (1 pro 7 Tage, max. 3)
export async function streakInfo() {
  const m = await dayCounts();
  const today = startOfDay();
  if (!m.size) return { n: 0, freezes: 0, todayDone: false, usedFreeze: false };
  let first = Math.min(...m.keys());
  let n = 0, freezes = 0, usedFreeze = false;
  for (let d = first; d < today; d += DAY) {
    const ok = (m.get(d) ?? 0) >= MIN_PORTION;
    if (ok) { n++; if (n % 7 === 0 && freezes < 3) freezes++; usedFreeze = false; }
    else if (freezes > 0 && n > 0) { freezes--; usedFreeze = true; }
    else { n = 0; usedFreeze = false; }
  }
  const todayDone = (m.get(today) ?? 0) >= MIN_PORTION;
  if (todayDone) n++;
  return { n, freezes, todayDone, usedFreeze };
}

export async function weekInfo(target: number) {
  const m = await dayCounts();
  const now = new Date(); const dow = (now.getDay() + 6) % 7;
  const monday = startOfDay() - dow * DAY;
  const days = Array.from({ length: 7 }, (_, i) => ({ d: monday + i * DAY, ok: (m.get(monday + i * DAY) ?? 0) >= MIN_PORTION, future: monday + i * DAY > startOfDay() }));
  return { days, done: days.filter(x => x.ok).length, target };
}

export async function rank(lang: Lang) {
  const sure = await db.cards.where('lang').equals(lang).filter(c => c.unlocked && fach(c) >= 4).count();
  let i = 0; while (i + 1 < RANKS.length && sure >= RANKS[i + 1][0]) i++;
  const next = RANKS[i + 1];
  return { sure, name: RANKS[i][1], icon: RANKS[i][2], next: next ? { name: next[1], left: next[0] - sure } : null, idx: i };
}

export async function heatmap(weeks = 16) {
  const m = await dayCounts();
  const now = new Date(); const dow = (now.getDay() + 6) % 7;
  const start = startOfDay() - dow * DAY - (weeks - 1) * 7 * DAY;
  const cells: { d: number; n: number }[] = [];
  for (let d = start; d <= startOfDay(); d += DAY) cells.push({ d, n: m.get(d) ?? 0 });
  return cells;
}

// Erfahrungspunkte (kontoweit, aus allen Wiederholungen)
export const levelStart = (n: number) => 50 * n * (n - 1);
export async function xpInfo() {
  let total = 0, today = 0; const t = startOfDay();
  await db.reviews.each(r => { const x = r.xp ?? (r.rating >= 3 ? 10 : r.rating === 2 ? 6 : 2); total += x; if (r.ts >= t) today += x; });
  let level = 1; while (levelStart(level + 1) <= total) level++;
  const from = levelStart(level), to = levelStart(level + 1);
  return { total, today, level, into: total - from, need: to - from, pct: (total - from) / (to - from) };
}
