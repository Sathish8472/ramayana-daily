import { Text, View } from 'react-native';

import { Shell } from '@/components/Shell';
import { Button } from '@/components/ui';
import { fonts, useColors } from '@/theme';

export default function NotFound() {
  const colors = useColors();
  return (
    <Shell>
      <View style={{ gap: 16, paddingTop: 40, maxWidth: 560 }}>
        <Text accessibilityRole="header" style={{ fontFamily: fonts.heading, fontSize: 30, color: colors.heading }}>
          This page isn’t here
        </Text>
        <Button label="Go to today’s part" href="/" />
      </View>
    </Shell>
  );
}
