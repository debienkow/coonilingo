export type Lang = 'es' | 'en';

export interface NoteSrc {
  id: string;
  text: string;
  de: string;
  cloze: string;
  variants?: string[];
  clozeVariants?: string[];
  hint?: string;
  topic: string;
  kind?: 'sentence' | 'rule' | 'drill';
  level?: string;
  rule?: string;
  cue?: string;
  order?: number;
  wish?: string;
}

export interface Pack {
  id: string;
  lang: Lang;
  title: string;
  level: string;
  version: number;
  notes: NoteSrc[];
}

export type StoryLine = [string, string] | string;
export interface Story { id: string; lang: Lang; level: string; title: string; de: string; grammar?: string[]; lines: StoryLine[]; words: Record<string, string>; }
