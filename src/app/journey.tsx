import { Link } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Head } from '@/components/Head';
import { FlameIcon, LockIcon } from '@/components/Icons';
import { Shell } from '@/components/Shell';
import { Button, ProgressBar } from '@/components/ui';
import { episodes, FREE_DAYS, kandas, UNLOCK_ALL } from '@/content';
import { addDays, computeStreak, isUnlocked, weekStart } from '@/lib/journey-logic';
import { deleteAccount, supabase } from '@/lib/supabase';
import { useApp } from '@/state/AppState';
import { fonts, useColors, useThemedStyles, type Palette } from '@/theme';

const weekLabels = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
const weekNames = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export default function Journey() {
  const colors = useColors();
  const styles = useThemedStyles(makeStyles);
  const { log, today, streak, settings, premium, user, signOut } = useApp();
  const readDates = new Set(Object.values(log));
  const rest = new Set(computeStreak(log, today).restDays);
  const monday = weekStart(today);
  const readCount = Object.keys(log).filter((d) => Number(d) <= FREE_DAYS).length;
  const best = Math.max(settings.bestStreak, streak);

  return (
    <Shell>
      <Head title="Your journey · Ramayana Daily" />
      <View style={{ maxWidth: 680, width: '100%' }}>
        <Text accessibilityRole="header" style={styles.h1}>
          Your journey
        </Text>

        <View style={styles.streakCard}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
            <View style={styles.flameCircle}>
              <FlameIcon size={28} color={colors.thoughtLabel} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontFamily: fonts.uiBold, fontSize: 26, color: colors.onThought }}>
                {streak} day streak
              </Text>
              <Text style={{ fontFamily: fonts.ui, fontSize: 14, color: colors.onThoughtMuted }}>
                Your best: {best} {best === 1 ? 'day' : 'days'}. Keep the lamp lit.
              </Text>
            </View>
          </View>
          <View style={styles.weekRow}>
            {weekLabels.map((l, i) => {
              const key = addDays(monday, i);
              const done = readDates.has(key);
              const isRest = rest.has(key);
              const isToday = key === today;
              return (
                <View
                  key={key}
                  style={{ alignItems: 'center', gap: 6, flex: 1 }}
                  accessible
                  accessibilityLabel={`${weekNames[i]}: ${done ? 'read' : isRest ? 'rest day' : isToday ? 'today' : 'not read'}`}>
                  <Text style={{ fontFamily: fonts.ui, fontSize: 12, color: colors.onThoughtMuted }}>{l}</Text>
                  <View
                    style={[
                      styles.weekDot,
                      done && { backgroundColor: colors.thoughtLabel, borderWidth: 0 },
                      !done && isToday && { borderWidth: 2, borderColor: colors.thoughtLabel },
                      isRest && { borderStyle: 'dashed', borderColor: colors.thoughtLabel },
                    ]}>
                    <Text style={{ fontFamily: fonts.uiBold, fontSize: 13, color: colors.thought }}>{done ? '✓' : ''}</Text>
                  </View>
                </View>
              );
            })}
          </View>
          <Text style={{ fontFamily: fonts.ui, fontSize: 12, lineHeight: 18, color: colors.onThoughtMuted, marginTop: 14 }}>
            Missed a day? One free “rest day” a week keeps your streak safe.
          </Text>
        </View>

        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 26 }}>
          <Text style={styles.h2}>Bala Kanda</Text>
          <Text style={{ fontFamily: fonts.ui, fontSize: 14, color: colors.muted }}>
            {readCount} of {FREE_DAYS} days
          </Text>
        </View>
        <Text style={{ fontFamily: fonts.ui, fontSize: 14, color: colors.body, marginTop: 4 }}>{kandas[0].sub}</Text>
        <View style={{ marginTop: 14 }}>
          <ProgressBar value={readCount / FREE_DAYS} />
        </View>

        <View style={styles.grid}>
          {episodes.map((e) => {
            const done = !!log[e.day];
            const open = isUnlocked(e.day, log, today, UNLOCK_ALL);
            const isNext = open && !done;
            const cell = (
              <View
                style={[
                  styles.cell,
                  done && { backgroundColor: colors.primary },
                  isNext && { backgroundColor: colors.card, borderWidth: 2, borderColor: colors.primary },
                ]}>
                <Text style={[styles.cellText, { color: done ? colors.onPrimary : isNext ? colors.primary : colors.muted }]}>
                  {e.day}
                </Text>
              </View>
            );
            const label = `Day ${e.day}, ${e.title}, ${done ? 'read' : isNext ? 'ready to read' : 'coming up'}`;
            return open ? (
              <Link key={e.day} href={`/day/${e.day}`} asChild>
                <Pressable accessibilityRole="link" accessibilityLabel={label} style={styles.cellWrap}>
                  {cell}
                </Pressable>
              </Link>
            ) : (
              <View key={e.day} accessible accessibilityLabel={label} style={styles.cellWrap}>
                {cell}
              </View>
            );
          })}
        </View>
        <View style={{ flexDirection: 'row', gap: 16, marginTop: 12, flexWrap: 'wrap' }}>
          <Legend swatch={{ backgroundColor: colors.primary }} label="Read" />
          <Legend swatch={{ borderWidth: 2, borderColor: colors.primary }} label="Ready" />
          <Legend swatch={{ backgroundColor: colors.track }} label="Coming up" />
        </View>

        <Text style={[styles.h2, { marginTop: 28 }]}>The seven Kandas</Text>
        <View style={{ marginTop: 12 }}>
          {kandas.map((k, i) => (
            <View key={k.name} style={{ flexDirection: 'row', gap: 14 }}>
              <View style={{ alignItems: 'center', width: 28 }}>
                <View
                  style={[
                    styles.kandaDot,
                    i === 0 ? { backgroundColor: colors.accent } : { borderWidth: 1, borderColor: colors.borderSoft, backgroundColor: colors.card },
                  ]}>
                  <Text style={{ fontFamily: fonts.uiBold, fontSize: 13, color: i === 0 ? colors.card : colors.muted }}>{i + 1}</Text>
                </View>
                <View style={{ flex: 1, width: 2, minHeight: 22, backgroundColor: i === 6 ? 'transparent' : colors.borderStrong }} />
              </View>
              <View style={{ paddingBottom: 18, flex: 1 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Text style={{ fontFamily: fonts.uiBold, fontSize: 16, color: colors.heading }}>{k.name}</Text>
                  {i > 0 && !premium ? <LockIcon /> : null}
                </View>
                <Text style={{ fontFamily: fonts.ui, fontSize: 13, lineHeight: 19, color: colors.body, marginTop: 2 }}>
                  {i === 0 ? 'Childhood. You are here.' : k.sub}
                </Text>
              </View>
            </View>
          ))}
        </View>

        {!premium ? <Button label="See what happens after Day 21" href="/paywall" kind="outline" /> : null}

        {supabase ? (
          <View style={styles.account}>
            {user ? (
              <>
                <Text style={styles.accountText}>Signed in as {user.email}. Your journey is saved online.</Text>
                <Button label="Sign out" kind="quiet" onPress={signOut} />
                <DeleteAccount />
              </>
            ) : (
              <>
                <Text style={styles.accountText}>Save your journey, so you can read on another phone or on the website.</Text>
                <Button label="Sign in or create an account" kind="outline" href="/sign-in" />
              </>
            )}
          </View>
        ) : null}

        <Link href="/privacy" style={styles.privacy}>
          Privacy policy
        </Link>
      </View>
    </Shell>
  );
}

/** Google Play requires a way to delete the account inside the app. Asks once more before deleting. */
function DeleteAccount() {
  const styles = useThemedStyles(makeStyles);
  const [stage, setStage] = useState<'idle' | 'confirm' | 'busy' | 'failed'>('idle');

  const remove = async () => {
    setStage('busy');
    // On success the reader is signed out, so this section disappears by itself.
    if (!(await deleteAccount())) setStage('failed');
  };

  if (stage === 'idle') return <Button label="Delete my account" kind="quiet" onPress={() => setStage('confirm')} />;
  return (
    <View style={{ gap: 10 }}>
      <Text accessibilityLiveRegion="polite" style={styles.accountText}>
        {stage === 'failed'
          ? 'Your account could not be deleted. Check your internet connection and try again.'
          : 'This deletes your account, your email address and the progress saved online. It cannot be undone. The days you have read stay on this device.'}
      </Text>
      <Button label="Yes, delete my account" kind="outline" onPress={remove} busy={stage === 'busy'} />
      <Button label="Keep my account" kind="quiet" onPress={() => setStage('idle')} disabled={stage === 'busy'} />
    </View>
  );
}

function Legend({ swatch, label }: { swatch: object; label: string }) {
  const colors = useColors();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
      <View style={[{ width: 12, height: 12, borderRadius: 4 }, swatch]} />
      <Text style={{ fontFamily: fonts.ui, fontSize: 12, color: colors.body }}>{label}</Text>
    </View>
  );
}

const makeStyles = (colors: Palette) =>
  StyleSheet.create({
  h1: { fontFamily: fonts.heading, fontSize: 30, lineHeight: 38, color: colors.heading },
  h2: { fontFamily: fonts.heading, fontSize: 24, color: colors.heading },
  streakCard: { marginTop: 16, borderRadius: 20, backgroundColor: colors.thought, padding: 20 },
  flameCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.thoughtSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  weekRow: { flexDirection: 'row', gap: 6, marginTop: 18 },
  weekDot: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.thoughtLine,
    alignItems: 'center',
    justifyContent: 'center',
  },
  grid: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 16, marginHorizontal: -4 },
  cellWrap: { width: `${100 / 7}%`, padding: 4 },
  cell: { height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.track },
  cellText: { fontFamily: fonts.uiBold, fontSize: 14 },
  kandaDot: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  account: { marginTop: 28, gap: 10, borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 20 },
  privacy: {
    marginTop: 20,
    paddingVertical: 12,
    textAlign: 'center',
    fontFamily: fonts.ui,
    fontSize: 14,
    color: colors.muted,
    textDecorationLine: 'underline',
  },
  accountText: { fontFamily: fonts.ui, fontSize: 14, lineHeight: 21, color: colors.body },
});
