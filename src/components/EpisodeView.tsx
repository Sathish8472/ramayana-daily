import { Image } from 'expo-image';
import { Link, router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { FREE_DAYS, getEpisode, readMinutes, TOTAL_PLANNED_DAYS, type Block, type Episode } from '@/content';
import { isUnlocked } from '@/lib/journey-logic';
import { pictures } from '@/content/pictures';
import { useApp } from '@/state/AppState';
import { fonts, storyFonts, textSizes, useColors, useThemedStyles, type Palette, type StoryFontId } from '@/theme';

import { CheckIcon, FlameIcon, InfoIcon, MoonIcon, SunIcon } from './Icons';
import { useIsWide } from './Shell';
import { Button, Card, Eyebrow, ProgressBar } from './ui';

function longDate(key: string): string {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
}

export function EpisodeView({ episode }: { episode: Episode }) {
  const colors = useColors();
  const styles = useThemedStyles(makeStyles);
  const { log, today, streak, settings, setTheme, markRead } = useApp();
  const [panelOpen, setPanelOpen] = useState(false);
  const night = settings.theme === 'dark';
  const wide = useIsWide();
  const sf = storyFonts[settings.storyFont ?? 'A'] ?? storyFonts.A;
  const base = textSizes[settings.textSize] ?? textSizes[0];
  const fs = wide ? base + 1 : base;
  const readOn = log[episode.day];
  const next = getEpisode(episode.day + 1);

  const onRead = () => {
    markRead(episode.day);
    if (episode.day === FREE_DAYS) router.push('/paywall');
  };

  const header = (
    <View style={styles.headerRow}>
      <View style={{ flex: 1 }}>
        <Eyebrow>
          {episode.kanda} · Day {episode.day} of {TOTAL_PLANNED_DAYS}
        </Eyebrow>
        <Text style={styles.date}>{longDate(today)}</Text>
      </View>
      <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
        <Link href="/journey" asChild>
          <Pressable accessibilityRole="link" accessibilityLabel={`Your streak: ${streak} days`} style={styles.streakChip}>
            <FlameIcon />
            <Text style={styles.streakText}>{streak}</Text>
          </Pressable>
        </Link>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ expanded: panelOpen }}
          accessibilityLabel="Text size and font"
          onPress={() => setPanelOpen((o) => !o)}
          style={[styles.aa, panelOpen && styles.aaOn]}>
          <Text style={{ fontFamily: sf.bold, fontSize: 18, color: panelOpen ? colors.onPrimary : colors.heading }}>Aa</Text>
        </Pressable>
        <Pressable
          accessibilityRole="switch"
          accessibilityState={{ checked: night }}
          accessibilityLabel="Night mode"
          onPress={() => setTheme(night ? 'light' : 'dark')}
          style={styles.aa}>
          {night ? <SunIcon /> : <MoonIcon />}
        </Pressable>
      </View>
    </View>
  );

  // Pictures come in V2. A day without one simply has no picture block, so nothing looks unfinished.
  const pictureSource = pictures[episode.day];
  const picture = pictureSource ? (
    <View style={[styles.picture, { aspectRatio: wide ? 2 : 1.6 }]}>
      <Image
        source={pictureSource}
        style={StyleSheet.absoluteFill}
        contentFit="cover"
        accessibilityLabel={episode.pictureIdea}
      />
    </View>
  ) : null;

  const para = { fontFamily: sf.regular, fontSize: fs, lineHeight: Math.round(fs * 1.7), color: colors.story };

  const titleBlock = (
    <View style={{ marginTop: 22, gap: 8 }}>
      <Text accessibilityRole="header" style={[styles.title, { fontFamily: sf.bold }, wide && styles.titleWide]}>
        {episode.title}
      </Text>
      <Text style={styles.meta}>
        {episode.subtitle ? `${episode.subtitle} · ` : ''}
        {readMinutes(episode)} min read
      </Text>
    </View>
  );

  // The new layout uses body blocks. Older episodes only have plain paragraphs.
  const paragraphs = episode.hook && episode.story[0] === episode.hook ? episode.story.slice(1) : episode.story;
  const blocks: Block[] = episode.body ?? paragraphs;

  const story = (
    <View style={{ marginTop: 20, maxWidth: 680, gap: 16 }}>
      {episode.hook ? (
        <Text style={[styles.hook, { fontFamily: sf.italic, fontSize: fs + 2, lineHeight: Math.round((fs + 2) * 1.5) }]}>
          {episode.hook}
        </Text>
      ) : null}
      {blocks.map((b, i) => (
        <StoryBlock key={i} block={b} para={para} fontBold={sf.bold} fontItalic={sf.italic} fs={fs} />
      ))}
    </View>
  );

  const keyPoints = episode.keyPoints?.length ? (
    <View style={[styles.points, { maxWidth: 680 }]}>
      <Eyebrow>Today in {episode.keyPoints.length === 3 ? 'three' : episode.keyPoints.length} points</Eyebrow>
      {episode.keyPoints.map((pt, i) => (
        <View key={i} style={{ flexDirection: 'row', gap: 10 }}>
          <Text style={[para, styles.pointNum, { lineHeight: Math.round((fs - 1) * 1.55) }]}>{i + 1}.</Text>
          <Text style={[para, { flex: 1, fontSize: fs - 1, lineHeight: Math.round((fs - 1) * 1.55) }]}>{pt}</Text>
        </View>
      ))}
    </View>
  ) : null;

  const verse = (
    <View style={styles.verse}>
      <Eyebrow>Verse of the day · {episode.verse.ref}</Eyebrow>
      <Text style={styles.sanskrit}>{episode.verse.sanskrit}</Text>
      <Text style={[styles.translit, { fontFamily: sf.italic }]}>{episode.verse.transliteration}</Text>
      <View style={{ height: 1, backgroundColor: colors.verseRule, marginVertical: 16 }} />
      <Text style={{ fontFamily: fonts.uiBold, fontSize: 14, color: colors.heading }}>Meaning</Text>
      <Text style={[para, { color: colors.heading, marginTop: 6, fontSize: fs - 1, lineHeight: Math.round((fs - 1) * 1.6) }]}>
        {episode.verse.meaning}
      </Text>
    </View>
  );

  const nextOpen = !!readOn && !!next && !log[next.day] && isUnlocked(next.day, log, today);
  const done = (
    <View style={{ marginTop: 22, maxWidth: 680, gap: 10 }}>
      {readOn ? (
        <View style={styles.readNote}>
          <CheckIcon color={colors.primary} />
          <Text style={styles.readNoteText}>{readOn === today ? 'Read today. Well done.' : `Read on ${longDate(readOn)}.`}</Text>
        </View>
      ) : (
        <Button label="I’ve read today’s part" onPress={onRead} icon={<CheckIcon />} />
      )}
      {nextOpen ? <Button label={`Read Day ${next!.day} now`} href={`/day/${next!.day}`} kind="outline" /> : null}
      {!next && episode.day >= FREE_DAYS ? <Text style={styles.tomorrow}>This is the end of Bala Kanda.</Text> : null}
    </View>
  );

  // What comes next: the story file's teaser if it has one, else just the next title.
  const upNext = next ? (
    <View style={[styles.upNext, { maxWidth: 680 }]}>
      <Eyebrow>
        {readOn === today && !log[next.day] ? 'Tomorrow' : 'Next'} · Day {next.day}
      </Eyebrow>
      <Text style={[styles.upNextTitle, { fontFamily: sf.bold }]}>{episode.tomorrow?.title ?? next.title}</Text>
      {episode.tomorrow?.teaser ? (
        <Text style={[para, { fontSize: fs - 2, lineHeight: Math.round((fs - 2) * 1.55), color: colors.body, textAlign: 'center' }]}>
          {episode.tomorrow.teaser}
        </Text>
      ) : null}
    </View>
  ) : null;

  const panel = panelOpen ? <ReadingPanel onClose={() => setPanelOpen(false)} /> : null;

  if (wide) {
    return (
      <View style={{ flexDirection: 'row', gap: 40, alignItems: 'flex-start' }}>
        <View style={{ flex: 1, minWidth: 0 }}>
          {header}
          {panel}
          {titleBlock}
          {picture ? <View style={{ marginTop: 22 }}>{picture}</View> : null}
          {story}
          {keyPoints}
          {done}
          {upNext}
        </View>
        <View style={{ width: 340, gap: 18, paddingTop: 4 }}>
          {verse}
          <StreakCard />
        </View>
      </View>
    );
  }

  return (
    <View>
      {header}
      {panel}
      {picture ? <View style={{ marginTop: 14 }}>{picture}</View> : null}
      {titleBlock}
      {story}
      {keyPoints}
      <View style={{ marginTop: 20 }}>{verse}</View>
      {done}
      {upNext}
    </View>
  );
}

type ParaStyle = { fontFamily: string; fontSize: number; lineHeight: number; color: string };

/** One piece of the story: a paragraph, heading, quote, "Did you know?" note, list or big word. */
function StoryBlock({ block, para, fontBold, fontItalic, fs }: { block: Block; para: ParaStyle; fontBold: string; fontItalic: string; fs: number }) {
  const colors = useColors();
  const styles = useThemedStyles(makeStyles);
  if (typeof block === 'string') return <Text style={para}>{block}</Text>;
  if ('h' in block) {
    return (
      <Text accessibilityRole="header" style={[styles.h2, { fontFamily: fontBold, fontSize: fs + 3 }]}>
        {block.h}
      </Text>
    );
  }
  if ('quote' in block) {
    const cite = [block.by, block.ref].filter(Boolean).join(' · ');
    return (
      <View style={styles.quote}>
        <Svg width={28} height={20} viewBox="0 0 28 20" aria-hidden>
          <Path d="M2 18 C2 9 6 3 12 2 M16 18 C16 9 20 3 26 2" fill="none" stroke={colors.thoughtLabel} strokeWidth={2.5} strokeLinecap="round" />
        </Svg>
        <Text style={[styles.quoteText, { fontFamily: fontItalic, fontSize: fs + 5, lineHeight: Math.round((fs + 5) * 1.35) }]}>
          {block.quote}
        </Text>
        {cite ? <Text style={styles.quoteBy}>{cite}</Text> : null}
      </View>
    );
  }
  if ('note' in block) {
    return (
      <View style={styles.note}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <InfoIcon />
          <Eyebrow>{block.title ?? 'Did you know?'}</Eyebrow>
        </View>
        <Text style={[para, { fontSize: fs - 1, lineHeight: Math.round((fs - 1) * 1.6) }]}>{block.note}</Text>
      </View>
    );
  }
  if ('list' in block) {
    return (
      <View style={styles.list}>
        {block.list.map((item, i) => (
          <View key={i} style={{ flexDirection: 'row', gap: 10 }}>
            <Text style={[para, { color: colors.accent }]}>•</Text>
            <Text style={[para, { flex: 1 }]}>{item}</Text>
          </View>
        ))}
      </View>
    );
  }
  if ('big' in block) {
    return <Text style={[styles.big, { fontFamily: fontBold }]}>{block.big}</Text>;
  }
  return null;
}

/** Text size and story font, opened from the "Aa" button. Both are remembered. */
function ReadingPanel({ onClose }: { onClose: () => void }) {
  const colors = useColors();
  const styles = useThemedStyles(makeStyles);
  const { settings, setTextSize, setStoryFont } = useApp();
  const current = settings.storyFont ?? 'A';
  const size = settings.textSize;
  return (
    <View style={styles.panel}>
      <Text style={styles.panelLabel}>Text size</Text>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Smaller text"
          disabled={size <= 0}
          onPress={() => setTextSize(size - 1)}
          style={[styles.sizeBtn, size <= 0 && { opacity: 0.4 }]}>
          <Text style={[styles.sizeBtnText, { fontSize: 15 }]}>A−</Text>
        </Pressable>
        <View style={{ flexDirection: 'row', gap: 6, flex: 1, justifyContent: 'center' }} accessibilityLabel={`Size ${size + 1} of ${textSizes.length}`}>
          {textSizes.map((_, i) => (
            <View key={i} style={[styles.sizeDot, i <= size && { backgroundColor: colors.primary }]} />
          ))}
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Bigger text"
          disabled={size >= textSizes.length - 1}
          onPress={() => setTextSize(size + 1)}
          style={[styles.sizeBtn, size >= textSizes.length - 1 && { opacity: 0.4 }]}>
          <Text style={[styles.sizeBtnText, { fontSize: 20 }]}>A+</Text>
        </Pressable>
      </View>
      <Text style={[styles.panelLabel, { marginTop: 16 }]}>Font</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }} accessibilityRole="radiogroup">
        {(Object.keys(storyFonts) as StoryFontId[]).map((id) => {
          const f = storyFonts[id];
          const on = id === current;
          return (
            <Pressable
              key={id}
              accessibilityRole="radio"
              accessibilityState={{ checked: on }}
              accessibilityLabel={`${f.name}${id === 'A' ? ', the default' : ''}`}
              onPress={() => setStoryFont(id)}
              style={[styles.fontChip, on && styles.fontChipOn]}>
              <Text style={{ fontFamily: f.bold, fontSize: 20, color: colors.heading }}>Aa</Text>
              <Text style={{ fontFamily: f.regular, fontSize: 13, color: colors.body }} numberOfLines={1}>
                {f.name}
              </Text>
            </Pressable>
          );
        })}
      </View>
      <Button label="Done" kind="quiet" onPress={onClose} style={{ marginTop: 8 }} />
    </View>
  );
}

function StreakCard() {
  const colors = useColors();
  const { streak, log } = useApp();
  const read = Object.keys(log).filter((d) => Number(d) <= FREE_DAYS).length;
  return (
    <Card>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Text style={{ fontFamily: fonts.uiBold, fontSize: 16, color: colors.heading }}>Your streak</Text>
        <View style={{ flexDirection: 'row', gap: 4, alignItems: 'center' }}>
          <FlameIcon />
          <Text style={{ fontFamily: fonts.uiBold, color: colors.strong }}>
            {streak} {streak === 1 ? 'day' : 'days'}
          </Text>
        </View>
      </View>
      <View style={{ marginTop: 14 }}>
        <ProgressBar value={read / FREE_DAYS} />
      </View>
      <Text style={{ fontFamily: fonts.ui, fontSize: 13, color: colors.body, marginTop: 8 }}>
        Bala Kanda: {read} of {FREE_DAYS} days
      </Text>
      <Button label="Set a daily reminder" href="/reminder" kind="outline" style={{ marginTop: 14, minHeight: 44 }} />
    </Card>
  );
}

const makeStyles = (colors: Palette) =>
  StyleSheet.create({
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 },
  date: { fontFamily: fonts.ui, fontSize: 13, color: colors.muted, marginTop: 2 },
  streakChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    minHeight: 44,
    paddingHorizontal: 12,
    borderRadius: 22,
    backgroundColor: colors.tint,
  },
  streakText: { fontFamily: fonts.uiBold, fontSize: 14, color: colors.strong },
  aa: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  picture: { width: '100%', borderRadius: 20, overflow: 'hidden', backgroundColor: colors.picture },
  aaOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  title: { fontSize: 30, lineHeight: 37, color: colors.heading },
  titleWide: { fontSize: 42, lineHeight: 50 },
  meta: { fontFamily: fonts.ui, fontSize: 14, color: colors.muted, marginTop: 6 },
  hook: { color: colors.primary, borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 16 },
  h2: { color: colors.heading, marginTop: 6, marginBottom: -6 },
  quote: { borderRadius: 16, backgroundColor: colors.thought, paddingVertical: 24, paddingHorizontal: 22, alignItems: 'center', gap: 12, marginVertical: 4 },
  quoteText: { color: colors.onThought, textAlign: 'center' },
  quoteBy: { fontFamily: fonts.ui, fontSize: 13, color: colors.onThoughtMuted, textAlign: 'center' },
  note: { borderRadius: 14, backgroundColor: colors.noteBg, borderWidth: 1, borderColor: colors.border, padding: 18, gap: 8 },
  list: { borderRadius: 12, backgroundColor: colors.quoteBg, paddingVertical: 14, paddingHorizontal: 18, gap: 4 },
  big: { fontSize: 44, lineHeight: 52, color: colors.primary, textAlign: 'center', paddingVertical: 4 },
  points: { marginTop: 22, borderRadius: 14, backgroundColor: colors.quoteBg, padding: 20, gap: 8 },
  pointNum: { fontFamily: fonts.uiBold, color: colors.label, fontSize: 15 },
  upNext: { marginTop: 22, borderRadius: 16, borderWidth: 1.5, borderStyle: 'dashed', borderColor: colors.borderSoft, padding: 20, gap: 6, alignItems: 'center' },
  upNextTitle: { fontSize: 22, lineHeight: 28, color: colors.heading, textAlign: 'center' },
  panel: { marginTop: 14, borderRadius: 18, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.card, padding: 18 },
  panelLabel: { fontFamily: fonts.uiBold, fontSize: 14, color: colors.heading, marginBottom: 10 },
  sizeBtn: { width: 52, height: 44, borderRadius: 22, borderWidth: 1, borderColor: colors.borderStrong, alignItems: 'center', justifyContent: 'center' },
  sizeBtnText: { fontFamily: fonts.uiBold, color: colors.heading },
  sizeDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.track },
  fontChip: { flexGrow: 1, flexBasis: 130, minHeight: 64, borderRadius: 14, borderWidth: 1, borderColor: colors.borderStrong, alignItems: 'center', justifyContent: 'center', paddingVertical: 8, paddingHorizontal: 10, gap: 2 },
  fontChipOn: { borderWidth: 2, borderColor: colors.primary, backgroundColor: colors.selectedBg },
  verse: { borderRadius: 20, backgroundColor: colors.verseBg, padding: 22, marginTop: 8 },
  sanskrit: { fontFamily: fonts.verse, fontSize: 19, lineHeight: 34, color: colors.heading, marginTop: 14 },
  translit: { fontFamily: fonts.storyItalic, fontSize: 15, lineHeight: 24, color: colors.body, marginTop: 10 },
  readNote: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    minHeight: 54,
    borderRadius: 27,
    backgroundColor: colors.tint,
  },
  readNoteText: { fontFamily: fonts.uiBold, fontSize: 16, color: colors.strong },
  tomorrow: { fontFamily: fonts.ui, fontSize: 14, color: colors.muted, textAlign: 'center' },
});
