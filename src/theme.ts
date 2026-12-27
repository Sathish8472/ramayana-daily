import { createContext, useContext, useMemo } from 'react';

// "Rama blue": paper-white page, near-black text, deep blue buttons with saffron touches.
const ramaBlue = {
  page: '#FAF8F4',
  surface: '#FFFFFF',
  card: '#FFFFFF',
  heading: '#141C28',
  story: '#1F2733',
  body: '#3A4555',
  muted: '#556070',
  label: '#A04F0E', // small labels above titles
  primary: '#1E4A7A', // buttons, links, the active tab
  strong: '#183C64', // emphasised text on a tinted box
  accent: '#D07020', // saffron touches: streak flame, quote mark, progress
  onPrimary: '#FFFFFF',
  tint: '#EEF2F7', // streak chip, "read today" note
  quoteBg: '#EEF2F7',
  noteBg: '#FCF1E2',
  verseBg: '#F2EEE6',
  verseRule: '#DDD3C2',
  selectedBg: '#EEF2F7',
  border: '#E2E5EA',
  borderStrong: '#D5DAE1',
  borderSoft: '#C3CAD4',
  radioOff: '#9AA3AF',
  track: '#E6E9EE',
  thought: '#1E3A5F', // "Thought for today" and the streak card
  thoughtSoft: '#2B4C75',
  thoughtLine: '#4A6A93',
  thoughtLabel: '#F2B66B',
  onThought: '#F7F2E8',
  onThoughtMuted: '#D3DCE8',
  picture: '#E6E1D8',
};

export type Palette = Record<keyof typeof ramaBlue, string>;

// "Evening lamp": the night look, warm lamp-light on a dark page.
const eveningLamp: Palette = {
  page: '#16141D',
  surface: '#1C1A24',
  card: '#211E2A',
  heading: '#F2E9DA',
  story: '#E3D9C9',
  body: '#CFC5B6',
  muted: '#A79E91',
  label: '#E8AC52',
  primary: '#E3A54A',
  strong: '#E8AC52',
  accent: '#E8AC52',
  onPrimary: '#1A1408',
  tint: '#272231',
  quoteBg: '#221E2C',
  noteBg: '#272231',
  verseBg: '#231F2B',
  verseRule: '#3A3446',
  selectedBg: '#2A2433',
  border: '#322D3E',
  borderStrong: '#3D374B',
  borderSoft: '#4A4358',
  radioOff: '#7A728C',
  track: '#2C2838',
  thought: '#2E2540',
  thoughtSoft: '#3B3150',
  thoughtLine: '#5A4E72',
  thoughtLabel: '#E8AC52',
  onThought: '#F2E9DA',
  onThoughtMuted: '#CFC3DA',
  picture: '#2A2633',
};

export type ThemeName = 'light' | 'dark';
export const palettes: Record<ThemeName, Palette> = { light: ramaBlue, dark: eveningLamp };

export const ThemeContext = createContext<Palette>(ramaBlue);

/** The colours for the look the reader chose (day or night). */
export function useColors(): Palette {
  return useContext(ThemeContext);
}

/** Builds a component's styles from the current colours, again only when the look changes. */
export function useThemedStyles<T>(make: (c: Palette) => T): T {
  const c = useColors();
  return useMemo(() => make(c), [c, make]);
}

// Font family names, as loaded in src/app/_layout.tsx.
// Android ignores fontWeight for custom fonts, so each weight is its own family.
export const fonts = {
  heading: 'NotoSerif_700Bold',
  headingBold: 'NotoSerif_700Bold',
  story: 'NotoSerif_400Regular',
  storyItalic: 'NotoSerif_400Regular_Italic',
  ui: 'Inter_400Regular',
  uiMedium: 'Inter_500Medium',
  uiBold: 'Inter_600SemiBold',
  verse: 'NotoSerifDevanagari_500Medium',
} as const;

// The story fonts a reader can pick (the "Aa" button). A is the default. Each is used for
// the story title, headings and text alike.
export const storyFonts = {
  A: { name: 'Noto Serif', regular: 'NotoSerif_400Regular', italic: 'NotoSerif_400Regular_Italic', bold: 'NotoSerif_700Bold' },
  B: { name: 'Merriweather', regular: 'Merriweather_400Regular', italic: 'Merriweather_400Regular_Italic', bold: 'Merriweather_700Bold' },
  C: { name: 'Lora', regular: 'Lora_400Regular', italic: 'Lora_400Regular_Italic', bold: 'Lora_700Bold' },
  D: {
    name: 'Atkinson Hyperlegible',
    regular: 'AtkinsonHyperlegibleNext_400Regular',
    italic: 'AtkinsonHyperlegibleNext_400Regular_Italic',
    bold: 'AtkinsonHyperlegibleNext_700Bold',
  },
} as const;
export type StoryFontId = keyof typeof storyFonts;

// Story text sizes for the "Aa" button. Larger sizes help older readers.
export const textSizes = [18, 20, 22, 24] as const;

// Wider than this, the website shows the two-column layout and a top menu.
export const WIDE_BREAKPOINT = 900;
