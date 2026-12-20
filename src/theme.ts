// The calm "temple dawn" look from the screen designs.
export const colors = {
  ivory: '#FBF6EC',
  paper: '#FFFDF8',
  white: '#FFFFFF',
  ink: '#2A1E17',
  storyText: '#33261D',
  body: '#5C4B3E',
  muted: '#6B5A4C',
  saffron: '#9A3F12',
  saffronDark: '#6E2C0C',
  ember: '#C2571A',
  onSaffron: '#FFF8EE',
  cream: '#F3E3C7',
  verseBg: '#F6E8D2',
  verseRule: '#E2CBA8',
  selectedBg: '#FFF3E2',
  border: '#EADBC4',
  borderStrong: '#E2D3BC',
  borderSoft: '#D8C6AC',
  radioOff: '#BFAE98',
  track: '#EEE2CF',
  indigo: '#2E2A4A',
  indigoSoft: '#45406A',
  indigoLine: '#6A6490',
  gold: '#F2C48D',
  onIndigo: '#F7EFE2',
  onIndigoMuted: '#D9CFE0',
  picture: '#EAD7B8',
} as const;

// Font family names, as loaded in src/app/_layout.tsx.
// Android ignores fontWeight for custom fonts, so each weight is its own family.
export const fonts = {
  heading: 'CormorantGaramond_600SemiBold',
  headingBold: 'CormorantGaramond_700Bold',
  story: 'Literata_400Regular',
  storyItalic: 'Literata_400Regular_Italic',
  ui: 'Inter_400Regular',
  uiMedium: 'Inter_500Medium',
  uiBold: 'Inter_600SemiBold',
  verse: 'NotoSerifDevanagari_500Medium',
} as const;

// Story text sizes for the "Aa" button. Larger sizes help older readers.
export const textSizes = [17, 19, 21, 23] as const;

// Wider than this, the website shows the two-column layout and a top menu.
export const WIDE_BREAKPOINT = 900;
