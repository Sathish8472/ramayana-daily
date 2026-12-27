import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BookIcon, LampIcon, MoonIcon, SunriseHero, VerseIcon } from '@/components/Icons';
import { Button } from '@/components/ui';
import { defaultReminder, formatTime } from '@/lib/reminder-types';
import { remindersSupported } from '@/lib/reminders';
import { supabase } from '@/lib/supabase';
import { useApp } from '@/state/AppState';
import { fonts, useColors, useThemedStyles, type Palette } from '@/theme';

const times = [
  { id: 'm', label: 'Morning', hour: 6, minute: 30 },
  { id: 'n', label: 'Lunchtime', hour: 13, minute: 0 },
  { id: 'e', label: 'Evening', hour: 20, minute: 30 },
  { id: 'x', label: 'No reminder', hour: 0, minute: 0 },
];

const perks = [
  { Icon: BookIcon, title: 'A daily story', sub: 'A seven minute read, told simply and faithfully.' },
  { Icon: VerseIcon, title: 'A verse and its meaning', sub: 'The Sanskrit, how to say it, and what it means.' },
  { Icon: LampIcon, title: 'Three points to keep', sub: 'The heart of the day, in a few lines.' },
  { Icon: MoonIcon, title: 'Reading made comfortable', sub: 'Choose the font and text size, or switch to night mode.' },
];

export default function Onboarding() {
  const colors = useColors();
  const styles = useThemedStyles(makeStyles);
  const { finishOnboarding } = useApp();
  const insets = useSafeAreaInsets();
  const steps = remindersSupported ? 3 : 2;
  const [step, setStep] = useState(0);
  const [time, setTime] = useState('m');
  const [busy, setBusy] = useState(false);
  const last = step === steps - 1;

  const start = async () => {
    setBusy(true);
    const t = times.find((x) => x.id === time)!;
    await finishOnboarding(
      remindersSupported && t.id !== 'x' ? { ...defaultReminder, enabled: true, hour: t.hour, minute: t.minute } : defaultReminder,
    );
    setBusy(false);
    router.replace('/');
  };

  const skip = async () => {
    await finishOnboarding(defaultReminder);
    router.replace('/');
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.page }}
      contentContainerStyle={[styles.wrap, { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 28 }]}>
      <View style={styles.inner}>
        <View style={styles.topRow}>
          <View style={{ flexDirection: 'row', gap: 6 }} accessibilityLabel={`Step ${step + 1} of ${steps}`}>
            {Array.from({ length: steps }, (_, i) => (
              <View
                key={i}
                style={{
                  height: 6,
                  borderRadius: 3,
                  width: i === step ? 22 : 6,
                  backgroundColor: i <= step ? colors.primary : colors.borderStrong,
                }}
              />
            ))}
          </View>
          {!last ? (
            <Pressable accessibilityRole="button" onPress={skip} style={{ paddingVertical: 10, paddingLeft: 16 }}>
              <Text style={{ fontFamily: fonts.ui, fontSize: 14, color: colors.muted }}>Skip</Text>
            </Pressable>
          ) : null}
        </View>

        <View style={styles.body}>
          {step === 0 ? (
            <View style={{ gap: 22, alignItems: 'center' }}>
              <SunriseHero />
              <Text style={styles.brand}>Ramayana Daily</Text>
              <Text accessibilityRole="header" style={[styles.h1, { textAlign: 'center', fontSize: 34, lineHeight: 42 }]}>
                One small part of the Ramayana, every day
              </Text>
              <Text style={styles.lead}>
                Follow Valmiki’s Ramayana from the first verse to Rama’s return. About seven quiet minutes a day. The first 21
                days are free.
              </Text>
            </View>
          ) : null}

          {step === 1 ? (
            <View style={{ gap: 24 }}>
              <Text accessibilityRole="header" style={styles.h1}>
                Each day you get
              </Text>
              <View style={{ gap: 18 }}>
                {perks.map((p) => (
                  <View key={p.title} style={{ flexDirection: 'row', gap: 14, alignItems: 'flex-start' }}>
                    <View style={styles.perkIcon}>
                      <p.Icon />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontFamily: fonts.uiBold, fontSize: 16, color: colors.heading }}>{p.title}</Text>
                      <Text style={{ fontFamily: fonts.ui, fontSize: 14, lineHeight: 21, color: colors.body, marginTop: 2 }}>
                        {p.sub}
                      </Text>
                    </View>
                  </View>
                ))}
              </View>
            </View>
          ) : null}

          {step === 2 ? (
            <View style={{ gap: 18 }}>
              <Text accessibilityRole="header" style={styles.h1}>
                When would you like to read?
              </Text>
              <Text style={{ fontFamily: fonts.ui, fontSize: 15, lineHeight: 22, color: colors.body }}>
                We’ll send one gentle reminder a day. You can change it any time.
              </Text>
              <View accessibilityRole="radiogroup" style={{ gap: 10, marginTop: 6 }}>
                {times.map((t) => {
                  const on = time === t.id;
                  return (
                    <Pressable
                      key={t.id}
                      accessibilityRole="radio"
                      accessibilityState={{ checked: on }}
                      onPress={() => setTime(t.id)}
                      style={[
                        styles.option,
                        { borderWidth: on ? 2 : 1, borderColor: on ? colors.primary : colors.borderStrong, backgroundColor: on ? colors.selectedBg : colors.card },
                      ]}>
                      <Text style={{ fontSize: 16, color: colors.heading }}>
                        <Text style={{ fontFamily: fonts.uiBold }}>{t.label}</Text>
                        <Text style={{ fontFamily: fonts.ui, color: colors.muted }}>
                          {t.id === 'x' ? '' : `  ${formatTime(t.hour, t.minute)}`}
                        </Text>
                      </Text>
                      <View
                        style={{
                          width: 20,
                          height: 20,
                          borderRadius: 10,
                          borderWidth: on ? 6 : 2,
                          borderColor: on ? colors.primary : colors.radioOff,
                          backgroundColor: colors.card,
                        }}
                      />
                    </Pressable>
                  );
                })}
              </View>
            </View>
          ) : null}
        </View>

        <View style={{ gap: 12 }}>
          {last ? (
            <Button label="Start Day 1" onPress={start} busy={busy} />
          ) : (
            <Button label={step === 0 ? 'Begin' : 'Next'} onPress={() => setStep(step + 1)} />
          )}
          {supabase ? (
            <Pressable accessibilityRole="link" onPress={() => router.push('/sign-in')} style={{ paddingVertical: 8 }}>
              <Text style={{ textAlign: 'center', fontFamily: fonts.ui, fontSize: 14, color: colors.muted }}>
                Already reading? <Text style={{ fontFamily: fonts.uiBold, color: colors.primary }}>Sign in</Text>
              </Text>
            </Pressable>
          ) : null}
        </View>
      </View>
    </ScrollView>
  );
}

const makeStyles = (colors: Palette) =>
  StyleSheet.create({
  wrap: { flexGrow: 1, paddingHorizontal: 28 },
  inner: { flex: 1, width: '100%', maxWidth: 480, alignSelf: 'center' },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', minHeight: 44 },
  body: { flex: 1, justifyContent: 'center', paddingVertical: 32 },
  brand: { fontFamily: fonts.uiBold, fontSize: 13, letterSpacing: 1.8, textTransform: 'uppercase', color: colors.label },
  h1: { fontFamily: fonts.heading, fontSize: 30, lineHeight: 38, color: colors.heading },
  lead: { fontFamily: fonts.story, fontSize: 17, lineHeight: 27, color: colors.body, textAlign: 'center' },
  perkIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.tint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  option: {
    minHeight: 56,
    paddingHorizontal: 18,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
});
