import { Text, View } from 'react-native';

import { Head } from '@/components/Head';
import { Shell } from '@/components/Shell';
import { colors, fonts } from '@/theme';

// Google Play asks for a privacy policy link. This page is a plain starting point: review it before launch.
const sections: [string, string][] = [
  [
    'What we keep',
    'Which days you have read and when, so we can show your journey and streak. Your text size and reminder time stay on your device.',
  ],
  [
    'If you make an account',
    'Your email address, used only to sign you in and to save your progress so you can read on other devices. We never sell it or send marketing without asking.',
  ],
  [
    'Subscriptions',
    'Payments are handled by Google Play. We use RevenueCat to check whether your subscription is active. We never see your card details.',
  ],
  ['Reminders', 'Daily reminders are set on your phone itself. No reminder data leaves your device.'],
  ['Deleting your data', 'Email us at [CONTACT EMAIL] and we will delete your account and progress.'],
];

export default function Privacy() {
  return (
    <Shell>
      <Head title="Privacy · Ramayana Daily" />
      <View style={{ maxWidth: 680, gap: 18 }}>
        <Text accessibilityRole="header" style={{ fontFamily: fonts.heading, fontSize: 36, color: colors.ink }}>
          Privacy
        </Text>
        {sections.map(([h, body]) => (
          <View key={h} style={{ gap: 4 }}>
            <Text style={{ fontFamily: fonts.uiBold, fontSize: 16, color: colors.ink }}>{h}</Text>
            <Text style={{ fontFamily: fonts.ui, fontSize: 15, lineHeight: 23, color: colors.body }}>{body}</Text>
          </View>
        ))}
      </View>
    </Shell>
  );
}
