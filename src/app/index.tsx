import { Redirect } from 'expo-router';
import { Text, View } from 'react-native';

import { EpisodeView } from '@/components/EpisodeView';
import { Head } from '@/components/Head';
import { Shell } from '@/components/Shell';
import { Button } from '@/components/ui';
import { episodes, FREE_DAYS, getEpisode, UNLOCK_ALL } from '@/content';
import { planToday } from '@/lib/journey-logic';
import { useApp } from '@/state/AppState';
import { fonts, useColors } from '@/theme';

/** Today: the next day to read, or today's day again if it is already read. */
export default function Today() {
  const colors = useColors();
  const { log, today, settings, premium } = useApp();
  if (!settings.onboarded) return <Redirect href="/onboarding" />;

  const plan = planToday(log, today, episodes.length, UNLOCK_ALL);

  if (plan.kind === 'finished') {
    return (
      <Shell>
        <Head title="Ramayana Daily" />
        <View style={{ gap: 16, paddingTop: 40, maxWidth: 680 }}>
          <Text accessibilityRole="header" style={{ fontFamily: fonts.heading, fontSize: 32, color: colors.heading }}>
            Bala Kanda is complete
          </Text>
          <Text style={{ fontFamily: fonts.story, fontSize: 18, lineHeight: 30, color: colors.story }}>
            You have read all {plan.lastDay} days. Ayodhya Kanda is being written now, and will appear here day by day.
          </Text>
          {!premium && plan.lastDay >= FREE_DAYS ? <Button label="See what comes next" href="/paywall" /> : null}
          <Button label="Read a past day again" href="/journey" kind="outline" />
        </View>
      </Shell>
    );
  }

  const episode = getEpisode(plan.day)!;
  return (
    <Shell>
      <Head title={`Day ${episode.day}: ${episode.title} · Ramayana Daily`} description={episode.thought} />
      <EpisodeView episode={episode} />
    </Shell>
  );
}
