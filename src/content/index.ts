import balaKanda from './bala-kanda.json';

export type Episode = {
  day: number;
  kanda: string;
  week: number;
  weekTitle: string;
  title: string;
  /** One line used to brief the AI picture tool. Also used as the picture's alt text. */
  pictureIdea: string;
  /** Plain paragraphs. Used for the reading time, and shown when there is no body yet. */
  story: string[];
  verse: { ref: string; sanskrit: string; transliteration: string; meaning: string };
  /** Kept in the file but no longer shown (Sathish, 27 Dec 2026). */
  thought?: string;
  reflect?: string;
  /** The new story layout (all optional, so older episodes still show). */
  subtitle?: string;
  hook?: string;
  body?: Block[];
  keyPoints?: string[];
  tomorrow?: { title: string; teaser: string } | null;
};

/** One piece of the story body. */
export type Block =
  | string // a paragraph
  | { h: string } // a small heading
  | { quote: string; by?: string; ref?: string } // a pull quote card
  | { note: string; title?: string } // a "Did you know?" box
  | { list: string[] } // a shaded bullet list
  | { big: string }; // one big centred word, like "Rama."

export const episodes: Episode[] = balaKanda as Episode[];

/** Days 1 to 21 are free. Every later day needs a subscription. */
export const FREE_DAYS = 21;


export function getEpisode(day: number): Episode | undefined {
  return episodes.find((e) => e.day === day);
}

/** Reading time at 150 words a minute, counting what the page shows. */
export function readMinutes(e: Episode): number {
  const parts: string[] = e.body
    ? [
        e.hook ?? '',
        ...e.body.map((b) =>
          typeof b === 'string' ? b : 'h' in b ? b.h : 'quote' in b ? b.quote : 'note' in b ? b.note : 'list' in b ? b.list.join(' ') : b.big,
        ),
        ...(e.keyPoints ?? []),
      ]
    : e.story;
  const words = parts.join(' ').split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 150));
}

export const kandas = [
  { name: 'Bala Kanda', sub: 'Childhood: from Valmiki’s question to Rama’s wedding.' },
  { name: 'Ayodhya Kanda', sub: 'The exile from Ayodhya.' },
  { name: 'Aranya Kanda', sub: 'The forest years and Sita taken.' },
  { name: 'Kishkindha Kanda', sub: 'Friendship with Hanuman and Sugriva.' },
  { name: 'Sundara Kanda', sub: 'Hanuman’s leap to Lanka.' },
  { name: 'Yuddha Kanda', sub: 'The great battle.' },
  { name: 'Uttara Kanda', sub: 'The return and after.' },
];

/** Set EXPO_PUBLIC_UNLOCK_ALL=true to open every day at once, for reviewing the stories. */
export const UNLOCK_ALL = process.env.EXPO_PUBLIC_UNLOCK_ALL === 'true';
