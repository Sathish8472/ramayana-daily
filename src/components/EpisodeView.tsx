import { Image } from 'expo-image';
import { Link, router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { FREE_DAYS, getEpisode, readMinutes, TOTAL_PLANNED_DAYS, type Episode } from '@/content';
import { isUnlocked } from '@/lib/journey-logic';
import { pictures } from '@/content/pictures';
import { useApp } from '@/state/AppState';
import { fonts, textSizes, useColors, useThemedStyles, type Palette } from '@/theme';

import { CheckIcon, FlameIcon, MoonIcon, SunIcon } from './Icons';
import { useIsWide } from './Shell';
import { Button, Card, Eyebrow, ProgressBar } from './ui';

function longDate(key: string): string {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
}

export function EpisodeView({ episode }: { episode: Episode }) {
  const colors = useColors();
  const styles = useThemedStyles(makeStyles);
  const { log, today, streak, settings, setTextSize, setTheme, markRead } = useApp();
  const night = settings.theme === 'dark';
  const wide = useIsWide();
  const fs = textSizes[settings.textSize] ?? textSizes[0];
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
          accessibilityLabel={`Change text size. Now size ${settings.textSize + 1} of ${textSizes.length}`}
          onPress={() => setTextSize((settings.textSize + 1) % textSizes.length)}
          style={styles.aa}>
          <Text style={{ fontFamily: fonts.headingBold, fontSize: 20, color: colors.heading }}>Aa</Text>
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

  const story = (
    <View style={{ marginTop: 22, maxWidth: 680 }}>
      {episode.story.map((p, i) => (
        <Text key={i} style={[styles.story, { fontSize: wide ? fs + 2 : fs, lineHeight: (wide ? fs + 2 : fs) * 1.72 }]}>
          {p}
        </Text>
      ))}
    </View>
  );

  const verse = (
    <View style={styles.verse}>
      <Eyebrow>Verse of the day · {episode.verse.ref}</Eyebrow>
      <Text style={styles.sanskrit}>
        {episode.verse.sanskrit}
      </Text>
      <Text style={styles.translit}>{episode.verse.transliteration}</Text>
      <View style={{ height: 1, backgroundColor: colors.verseRule, marginVertical: 16 }} />
      <Text style={{ fontFamily: fonts.uiBold, fontSize: 14, color: colors.heading }}>Meaning</Text>
      <Text style={[styles.meaning, { fontSize: fs - 1, lineHeight: (fs - 1) * 1.6 }]}>{episode.verse.meaning}</Text>
    </View>
  );

  const thought = (
    <View style={styles.thought}>
      <Eyebrow color={colors.thoughtLabel}>Thought for today</Eyebrow>
      <Text style={styles.thoughtText}>{episode.thought}</Text>
    </View>
  );

  const reflect = (
    <Card style={{ marginTop: 16, maxWidth: 680 }}>
      <Text style={{ fontFamily: fonts.uiBold, fontSize: 15, color: colors.heading }}>Reflect</Text>
      <Text style={[styles.reflect, { fontSize: fs - 1, lineHeight: (fs - 1) * 1.6 }]}>{episode.reflect}</Text>
    </Card>
  );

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
      {readOn && next && !log[next.day] && isUnlocked(next.day, log, today) ? (
        <Button label={`Read Day ${next.day} now`} href={`/day/${next.day}`} kind="outline" />
      ) : null}
      <Text style={styles.tomorrow}>
        {next
          ? `Next: Day ${next.day}, ${next.title}${readOn === today && !log[next.day] ? '. Read it now, or come back tomorrow.' : ''}`
          : episode.day >= FREE_DAYS
            ? 'This is the end of Bala Kanda.'
            : ''}
      </Text>
    </View>
  );

  const titleBlock = (
    <View style={{ marginTop: 22 }}>
      <Text accessibilityRole="header" style={[styles.title, wide && styles.titleWide]}>
        {episode.title}
      </Text>
      <Text style={styles.meta}>
        {readMinutes(episode)} min read · {episode.weekTitle}
      </Text>
    </View>
  );

  if (wide) {
    return (
      <View style={{ flexDirection: 'row', gap: 40, alignItems: 'flex-start' }}>
        <View style={{ flex: 1, minWidth: 0 }}>
          {header}
          {titleBlock}
          {picture ? <View style={{ marginTop: 22 }}>{picture}</View> : null}
          {story}
          {reflect}
          {done}
        </View>
        <View style={{ width: 340, gap: 18, paddingTop: 4 }}>
          {verse}
          {thought}
          <StreakCard />
        </View>
      </View>
    );
  }

  return (
    <View>
      {header}
      {picture ? <View style={{ marginTop: 14 }}>{picture}</View> : null}
      {titleBlock}
      {story}
      {verse}
      <View style={{ marginTop: 16 }}>{thought}</View>
      {reflect}
      {done}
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
  title: { fontFamily: fonts.heading, fontSize: 38, lineHeight: 44, color: colors.heading },
  titleWide: { fontSize: 60, lineHeight: 66 },
  meta: { fontFamily: fonts.ui, fontSize: 14, color: colors.muted, marginTop: 6 },
  story: { fontFamily: fonts.story, color: colors.story, marginBottom: 16 },
  verse: { borderRadius: 20, backgroundColor: colors.verseBg, padding: 22, marginTop: 8 },
  sanskrit: { fontFamily: fonts.verse, fontSize: 19, lineHeight: 34, color: colors.heading, marginTop: 14 },
  translit: { fontFamily: fonts.storyItalic, fontSize: 15, lineHeight: 24, color: colors.body, marginTop: 10 },
  meaning: { fontFamily: fonts.story, color: colors.heading, marginTop: 6 },
  thought: { borderRadius: 20, backgroundColor: colors.thought, padding: 24, alignItems: 'center' },
  thoughtText: {
    fontFamily: fonts.heading,
    fontSize: 28,
    lineHeight: 34,
    color: colors.onThought,
    textAlign: 'center',
    marginTop: 10,
  },
  reflect: { fontFamily: fonts.story, color: colors.story, marginTop: 6 },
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
