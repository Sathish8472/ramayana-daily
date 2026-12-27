import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Head } from '@/components/Head';
import { CheckIcon, CloseIcon } from '@/components/Icons';
import { Button } from '@/components/ui';
import { FREE_DAYS } from '@/content';
import { buyPlan, getPlans, purchasesAvailable, restorePurchases, type Plan } from '@/lib/purchases';
import { useApp } from '@/state/AppState';
import { fonts, useColors, useThemedStyles, type Palette } from '@/theme';

const perks = [
  'All seven Kandas, one day at a time',
  'Every story and verse, with its meaning',
  'Your streak and journey saved on every device',
  'Supports a careful, faithful retelling',
];

const playUrl = process.env.EXPO_PUBLIC_PLAY_STORE_URL;

function close() {
  if (router.canGoBack()) router.back();
  else router.replace('/journey');
}

export default function Paywall() {
  const colors = useColors();
  const styles = useThemedStyles(makeStyles);
  const { log, premium, setPremium } = useApp();
  const insets = useSafeAreaInsets();
  const [plans, setPlans] = useState<Plan[]>([]);
  const [choice, setChoice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const finishedFree = !!log[FREE_DAYS];

  useEffect(() => {
    getPlans().then((p) => {
      // Yearly first, as in the design.
      const sorted = [...p].sort((a, b) => (a.kind === 'yearly' ? -1 : b.kind === 'yearly' ? 1 : 0));
      setPlans(sorted);
      setChoice(sorted[0]?.id ?? null);
    });
  }, []);

  const buy = async () => {
    if (!choice) return;
    setBusy(true);
    setNote(null);
    const ok = await buyPlan(choice);
    setBusy(false);
    if (ok) {
      setPremium(true);
      close();
    }
  };

  const restore = async () => {
    setBusy(true);
    const ok = await restorePurchases();
    setBusy(false);
    if (ok) {
      setPremium(true);
      close();
    } else setNote('No subscription was found for this Google account.');
  };

  const chosen = plans.find((p) => p.id === choice);

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.page }} contentContainerStyle={{ paddingBottom: insets.bottom + 28 }}>
      <Head title="Continue the journey · Ramayana Daily" />
      <View style={[styles.hero, { paddingTop: insets.top + 36 }]}>
        <View style={styles.inner}>
          <Pressable accessibilityRole="button" accessibilityLabel="Close" onPress={close} style={styles.close}>
            <CloseIcon />
          </Pressable>
          <Text style={styles.eyebrow}>{finishedFree ? 'Bala Kanda complete' : `After day ${FREE_DAYS}`}</Text>
          <Text accessibilityRole="header" style={styles.h1}>
            {finishedFree ? 'You’ve read 21 days. The forest awaits.' : 'The first 21 days are free.'}
          </Text>
          <Text style={styles.heroText}>
            Continue with Rama into Ayodhya Kanda and all 365 days of the journey.
          </Text>
        </View>
      </View>

      <View style={[styles.inner, { paddingHorizontal: 24, paddingTop: 22, gap: 12 }]}>
        {perks.map((p) => (
          <View key={p} style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
            <CheckIcon size={20} color={colors.accent} />
            <Text style={{ fontFamily: fonts.ui, fontSize: 15, color: colors.heading, flex: 1 }}>{p}</Text>
          </View>
        ))}
      </View>

      <View style={[styles.inner, { paddingHorizontal: 20, paddingTop: 22, gap: 10 }]}>
        {premium ? (
          <Text style={styles.info}>You are subscribed. Thank you for walking with Rama.</Text>
        ) : !purchasesAvailable && Platform.OS !== 'web' ? (
          <Text style={styles.info}>
            The next part of the story is being written now. Subscriptions are not open yet, so there is nothing to pay.
          </Text>
        ) : !purchasesAvailable ? (
          <View style={{ gap: 12 }}>
            <Text style={styles.info}>
              Subscriptions are made in the Android app, through Google Play. Once you subscribe there and sign in, the
              website opens every day for you too.
            </Text>
            {playUrl ? <Button label="Get the Android app" href={playUrl as never} /> : null}
          </View>
        ) : plans.length === 0 ? (
          <Text style={styles.info}>Plans are loading. If they don’t appear, check your internet connection.</Text>
        ) : (
          <>
            <View accessibilityRole="radiogroup" style={{ gap: 10 }}>
              {plans.map((p) => {
                const on = p.id === choice;
                return (
                  <Pressable
                    key={p.id}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: on }}
                    onPress={() => setChoice(p.id)}
                    style={[
                      styles.plan,
                      { borderWidth: on ? 2 : 1, borderColor: on ? colors.primary : colors.borderStrong, backgroundColor: on ? colors.selectedBg : colors.card },
                    ]}>
                    <View style={[styles.radio, { borderWidth: on ? 7 : 2, borderColor: on ? colors.primary : colors.radioOff }]} />
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontFamily: fonts.uiBold, fontSize: 16, color: colors.heading }}>
                        {p.kind === 'yearly' ? 'Yearly' : p.kind === 'monthly' ? 'Monthly' : p.title}
                      </Text>
                      <Text style={{ fontFamily: fonts.ui, fontSize: 13, color: colors.body, marginTop: 2 }}>
                        {p.kind === 'yearly' ? 'The whole journey, all 365 days' : 'Pay as you go'}
                      </Text>
                    </View>
                    <Text style={{ fontFamily: fonts.uiBold, fontSize: 15, color: colors.heading }}>
                      {p.price}
                      {p.kind === 'yearly' ? ' / year' : p.kind === 'monthly' ? ' / month' : ''}
                    </Text>
                    {p.kind === 'yearly' ? (
                      <View style={styles.best}>
                        <Text style={{ fontFamily: fonts.uiBold, fontSize: 11, color: colors.card }}>Best value</Text>
                      </View>
                    ) : null}
                  </Pressable>
                );
              })}
            </View>
            <Button
              label={chosen?.kind === 'monthly' ? 'Continue monthly' : 'Continue yearly'}
              onPress={buy}
              busy={busy}
              style={{ marginTop: 10 }}
            />
            <Text style={{ fontFamily: fonts.ui, fontSize: 12, lineHeight: 18, color: colors.muted, textAlign: 'center' }}>
              Paid through Google Play. Cancel any time in Play Store settings.
            </Text>
          </>
        )}
        {note ? <Text style={[styles.info, { color: colors.strong }]}>{note}</Text> : null}

        <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 22, paddingTop: 6 }}>
          {purchasesAvailable && !premium ? <Button label="Restore purchase" kind="quiet" onPress={restore} /> : null}
          <Button label="Not now" kind="quiet" onPress={close} />
        </View>
      </View>
    </ScrollView>
  );
}

const makeStyles = (colors: Palette) =>
  StyleSheet.create({
  hero: { backgroundColor: colors.thought, paddingHorizontal: 24, paddingBottom: 28 },
  inner: { width: '100%', maxWidth: 520, alignSelf: 'center' },
  close: { position: 'absolute', right: -12, top: -8, width: 44, height: 44, alignItems: 'center', justifyContent: 'center', zIndex: 1 },
  eyebrow: { fontFamily: fonts.uiBold, fontSize: 12, letterSpacing: 1.4, textTransform: 'uppercase', color: colors.thoughtLabel },
  h1: { fontFamily: fonts.heading, fontSize: 30, lineHeight: 38, color: colors.onThought, marginTop: 10, paddingRight: 32 },
  heroText: { fontFamily: fonts.ui, fontSize: 15, lineHeight: 23, color: colors.onThoughtMuted, marginTop: 10 },
  info: { fontFamily: fonts.ui, fontSize: 15, lineHeight: 23, color: colors.body },
  plan: { minHeight: 76, paddingHorizontal: 16, paddingVertical: 14, borderRadius: 16, flexDirection: 'row', alignItems: 'center', gap: 14 },
  radio: { width: 22, height: 22, borderRadius: 11, backgroundColor: colors.card },
  best: { position: 'absolute', top: -10, right: 14, backgroundColor: colors.accent, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
});
