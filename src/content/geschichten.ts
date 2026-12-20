import type { Story } from './types';
import { GESCHICHTEN_ES_1 } from './geschichten-es-1';
import { GESCHICHTEN_ES_2 } from './geschichten-es-2';
import { GESCHICHTEN_EN } from './geschichten-en';

export const STORIES: Story[] = [...GESCHICHTEN_ES_1, ...GESCHICHTEN_ES_2, ...GESCHICHTEN_EN];

export const targetsOf = (s: Story) => s.lines.filter((l): l is string => typeof l === 'string').map(l => l.slice(1));

const map = new Map<string, { story: string; idx: number }>();
STORIES.forEach((s, si) => {
  targetsOf(s).forEach((id, i) => map.set(id, { story: s.id, idx: si * 100 + i }));
  (s.grammar ?? []).forEach((g, i) => map.set(g, { story: s.id, idx: si * 100 + 50 + i }));
});
export function storyOf(noteId: string, rule?: string) { return map.get(noteId) ?? (rule ? map.get(rule) : undefined); }
