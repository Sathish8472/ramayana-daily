import { Redirect, useLocalSearchParams } from 'expo-router';
import { Text, View } from 'react-native';

import { EpisodeView } from '@/components/EpisodeView';
import { Head } from '@/components/Head';
import { Shell } from '@/components/Shell';
import { Button } from '@/components/ui';
import { FREE_DAYS, getEpisode, UNLOCK_ALL } from '@/content';
import { isUnlocked } from '@/lib/journey-logic';
import { useApp } from '@/state/AppState';
import { fonts, useColors } from '@/theme';

/** Any one day, opened from the Journey screen or a shared link. */
export default function DayScreen() {
  const colors = useColors();
  const { day: raw } = useLocalSearchParams<{ day: string }>();
  const { log, today, premium } = useApp();
  const day = Number(raw);
  const episode = getEpisode(day);

  if (!episode) return <Redirect href="/journey" />;
  if (day > FREE_DAYS && !premium) return <Redirect href="/paywall" />;

  if (!isUnlocked(day, log, today, UNLOCK_ALL)) {
    return (
      <Shell>
        <Head title={`Day ${day}: ${episode.title} · Ramayana Daily`} />
        <View style={{ gap: 16, paddingTop: 40, maxWidth: 680 }}>
          <Text accessibilityRole="header" style={{ fontFamily: fonts.heading, fontSize: 30, color: colors.heading }}>
            Day {day} is not open yet
          </Text>
          <Text style={{ fontFamily: fonts.story, fontSize: 18, lineHeight: 30, color: colors.story }}>
            The days open in order. Day {day} opens as soon as you have read Day {day - 1}.
          </Text>
          <Button label="Go to today’s part" href="/" />
        </View>
      </Shell>
    );
  }

  return (
    <Shell>
      <Head title={`Day ${day}: ${episode.title} · Ramayana Daily`} description={episode.thought} />
      <EpisodeView episode={episode} />
    </Shell>
  );
}
