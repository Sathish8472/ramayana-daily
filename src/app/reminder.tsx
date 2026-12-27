import { useState } from 'react';
import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';

import { Head } from '@/components/Head';
import { BookIcon } from '@/components/Icons';
import { Shell } from '@/components/Shell';
import { Button, Card } from '@/components/ui';
import { episodes, getEpisode, UNLOCK_ALL } from '@/content';
import { planToday } from '@/lib/journey-logic';
import { formatTime, type ReminderSettings } from '@/lib/reminder-types';
import { remindersSupported } from '@/lib/reminders';
import { useApp } from '@/state/AppState';
import { fonts, useColors, useThemedStyles, type Palette } from '@/theme';

const times = [
  [6, 0],
  [6, 30],
  [7, 0],
  [13, 0],
  [20, 0],
  [21, 0],
] as const;
const dayNames = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const playUrl = process.env.EXPO_PUBLIC_PLAY_STORE_URL;

export default function Reminder() {
  const colors = useColors();
  const styles = useThemedStyles(makeStyles);
  const { settings, saveReminder, log, today, streak } = useApp();
  const [r, setR] = useState<ReminderSettings>(settings.reminder);
  const [status, setStatus] = useState<'idle' | 'saving' | 'saved' | 'denied'>('idle');

  const plan = planToday(log, today, episodes.length, UNLOCK_ALL);
  const nextDay = plan.kind === 'read' ? plan.day : plan.kind === 'doneToday' ? plan.next : null;
  const next = nextDay ? getEpisode(nextDay) : undefined;

  const update = (patch: Partial<ReminderSettings>) => {
    setR((cur) => ({ ...cur, ...patch }));
    setStatus('idle');
  };

  const save = async () => {
    setStatus('saving');
    const ok = await saveReminder(r);
    if (!ok) setR((cur) => ({ ...cur, enabled: false }));
    setStatus(ok ? 'saved' : 'denied');
  };

  if (!remindersSupported) {
    return (
      <Shell>
        <Head title="Daily reminder · Ramayana Daily" />
        <View style={{ maxWidth: 560, gap: 16 }}>
          <Text accessibilityRole="header" style={styles.h1}>
            Daily reminder
          </Text>
          <Text style={styles.lead}>
            Reminders come from the Android app, as one gentle notification a day at a time you choose. Your place in
            the story is saved here on the website too.
          </Text>
          {playUrl ? <Button label="Get the Android app" href={playUrl as never} /> : null}
        </View>
      </Shell>
    );
  }

  return (
    <Shell>
      <Head title="Daily reminder · Ramayana Daily" />
      <Text accessibilityRole="header" style={styles.h1}>
        Daily reminder
      </Text>
      <Text style={[styles.lead, { marginTop: 6 }]}>One gentle nudge a day, at a time that suits you.</Text>

      <Card style={{ marginTop: 20, paddingVertical: 4 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', minHeight: 60 }}>
          <Text style={{ fontFamily: fonts.uiBold, fontSize: 16, color: colors.heading }}>Remind me every day</Text>
          <Switch
            accessibilityLabel="Remind me every day"
            value={r.enabled}
            onValueChange={(v) => update({ enabled: v })}
            trackColor={{ true: colors.primary, false: colors.radioOff }}
            thumbColor={colors.card}
          />
        </View>
      </Card>

      {r.enabled ? (
        <View>
          <Text style={styles.label}>Time</Text>
          <View style={styles.timeGrid}>
            {times.map(([h, m]) => {
              const on = r.hour === h && r.minute === m;
              return (
                <View key={`${h}:${m}`} style={{ width: '33.333%', padding: 4 }}>
                  <Pressable
                    accessibilityRole="radio"
                    accessibilityState={{ checked: on }}
                    onPress={() => update({ hour: h, minute: m })}
                    style={[
                      styles.time,
                      { borderWidth: on ? 2 : 1, borderColor: on ? colors.primary : colors.borderStrong, backgroundColor: on ? colors.selectedBg : colors.card },
                    ]}>
                    <Text style={{ fontFamily: fonts.uiBold, fontSize: 15, color: on ? colors.strong : colors.heading }}>
                      {formatTime(h, m)}
                    </Text>
                  </Pressable>
                </View>
              );
            })}
          </View>

          <Text style={styles.label}>Days</Text>
          <View style={{ flexDirection: 'row', gap: 6 }}>
            {dayNames.map((d, i) => {
              const on = r.days[i];
              return (
                <Pressable
                  key={d}
                  accessibilityRole="checkbox"
                  accessibilityLabel={d}
                  accessibilityState={{ checked: on }}
                  onPress={() => update({ days: r.days.map((x, j) => (j === i ? !x : x)) })}
                  style={[
                    styles.dayBtn,
                    on ? { backgroundColor: colors.primary } : { borderWidth: 1, borderColor: colors.borderSoft, backgroundColor: colors.card },
                  ]}>
                  <Text style={{ fontFamily: fonts.uiBold, fontSize: 14, color: on ? colors.onPrimary : colors.muted }}>{d[0]}</Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={[styles.label, { paddingTop: 26 }]}>What you’ll see</Text>
          <View style={{ borderRadius: 18, backgroundColor: colors.verseBg, padding: 14 }}>
            <View style={{ borderRadius: 14, backgroundColor: colors.card, padding: 14, flexDirection: 'row', gap: 12 }}>
              <View style={styles.notifIcon}>
                <BookIcon size={20} color={colors.onPrimary} />
              </View>
              <View style={{ flex: 1 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  <Text style={{ fontFamily: fonts.ui, fontSize: 12, color: colors.muted }}>Ramayana Daily</Text>
                  <Text style={{ fontFamily: fonts.ui, fontSize: 12, color: colors.muted }}>{formatTime(r.hour, r.minute)}</Text>
                </View>
                <Text style={{ fontFamily: fonts.uiBold, fontSize: 14, color: colors.heading, marginTop: 2 }}>
                  {next ? `Day ${next.day} is ready: ${next.title}` : 'Ramayana Daily'}
                </Text>
                <Text style={{ fontFamily: fonts.ui, fontSize: 13, color: colors.body, marginTop: 2 }}>
                  Seven quiet minutes with Rama.{streak > 0 ? ` Your streak is ${streak} ${streak === 1 ? 'day' : 'days'}.` : ''}
                </Text>
              </View>
            </View>
          </View>
        </View>
      ) : (
        <Text style={[styles.lead, { marginTop: 20 }]}>
          No reminders. You can still read whenever you like, and your place is always saved.
        </Text>
      )}

      <View style={{ marginTop: 24, gap: 10 }}>
        <Button label={status === 'saved' ? 'Saved' : 'Save'} onPress={save} busy={status === 'saving'} />
        {status === 'denied' ? (
          <Text style={{ fontFamily: fonts.ui, fontSize: 14, lineHeight: 21, color: colors.strong, textAlign: 'center' }}>
            Notifications are turned off for Ramayana Daily. To get reminders, allow them in your phone’s Settings, then
            save again.
          </Text>
        ) : null}
      </View>
    </Shell>
  );
}

const makeStyles = (colors: Palette) =>
  StyleSheet.create({
  h1: { fontFamily: fonts.heading, fontSize: 30, lineHeight: 38, color: colors.heading },
  lead: { fontFamily: fonts.ui, fontSize: 15, lineHeight: 23, color: colors.body },
  label: { fontFamily: fonts.uiBold, fontSize: 15, color: colors.heading, paddingTop: 22, paddingBottom: 8 },
  timeGrid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -4 },
  time: { minHeight: 48, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  dayBtn: { flex: 1, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  notifIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
