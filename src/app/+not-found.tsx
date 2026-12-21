import { Text, View } from 'react-native';

import { Shell } from '@/components/Shell';
import { Button } from '@/components/ui';
import { colors, fonts } from '@/theme';

export default function NotFound() {
  return (
    <Shell>
      <View style={{ gap: 16, paddingTop: 40, maxWidth: 560 }}>
        <Text accessibilityRole="header" style={{ fontFamily: fonts.heading, fontSize: 36, color: colors.ink }}>
          This page isn’t here
        </Text>
        <Button label="Go to today’s part" href="/" />
      </View>
    </Shell>
  );
}
