import { Linking, Text, View } from 'react-native';

import { Head } from '@/components/Head';
import { Shell } from '@/components/Shell';
import { colors, fonts } from '@/theme';

// Keep this in step with site/privacy.html, the public page linked from Google Play.
const EMAIL = 'shanox.business@gmail.com';

const sections: [string, string[]][] = [
  ['Who we are', [`Ramayana Daily is made by Shanox, the developer named on Google Play. You can reach us at ${EMAIL}.`]],
  [
    'What stays on your device',
    [
      'You can read without an account. Your progress, streak, text size and reminder settings are saved only on your phone. Daily reminders are set on your phone itself, so no reminder information is sent to us.',
    ],
  ],
  [
    'What we keep if you make an account',
    [
      'Making an account is optional. It lets you keep your progress on more than one device. If you sign in, we keep your email address (used only to send your sign-in code and to identify your account), an account ID that our system creates, and which days you have read and the date you read each one.',
      'We don’t ask for your name, phone number, location, contacts or photos.',
    ],
  ],
  [
    'Subscriptions',
    [
      'Days 1 to 21 are free. Later days will need a subscription, paid through Google Play. Google handles the payment, and we never see your card details. We will use RevenueCat to check whether your subscription is active. RevenueCat receives your account ID and the purchase details from Google Play, but not your card.',
    ],
  ],
  ['What we don’t do', ['No adverts. No analytics or tracking tools. We never sell or share your information for marketing.']],
  [
    'Services that handle data for us',
    [
      'Supabase stores accounts and reading progress, on servers in Europe. Google sends the sign-in code email and handles Google Play payments. RevenueCat will check subscription status once subscriptions start. They use your information only to provide these services to us.',
    ],
  ],
  [
    'How long we keep it',
    [
      'We keep your account information for as long as your account exists. When you delete your account, your email address, account ID and reading history are deleted within 30 days.',
    ],
  ],
  [
    'Deleting your account and data',
    [
      'Email us from the address you sign in with, with the subject “Delete my Ramayana Daily account”, and we will delete it within 30 days. Deleting your account does not cancel a Google Play subscription; cancel that in the Play Store under Payments & subscriptions.',
    ],
  ],
  [
    'Your rights',
    [`You can ask to see, correct or delete the information we hold about you at any time. Email ${EMAIL} and we will reply within 30 days.`],
  ],
  ['Children', ['Ramayana Daily is made for adults. It is not aimed at children under 13, and we don’t knowingly collect information from them.']],
  ['Changes', ['If we change this policy, we will update this page and the date at the top.']],
];

export default function Privacy() {
  return (
    <Shell>
      <Head title="Privacy policy · Ramayana Daily" description="How Ramayana Daily uses and protects your information." />
      <View style={{ maxWidth: 680, gap: 18 }}>
        <View style={{ gap: 4 }}>
          <Text accessibilityRole="header" style={{ fontFamily: fonts.heading, fontSize: 36, color: colors.ink }}>
            Privacy policy
          </Text>
          <Text style={{ fontFamily: fonts.ui, fontSize: 13, color: colors.muted }}>
            Ramayana Daily, made by Shanox. Last updated 24 December 2026.
          </Text>
        </View>
        <Text style={{ fontFamily: fonts.ui, fontSize: 15, lineHeight: 23, color: colors.body }}>
          Ramayana Daily brings you one short part of Valmiki’s Ramayana each day. This page explains what information
          the app uses, why, and how you can delete it. We keep it to the minimum the app needs.
        </Text>
        {sections.map(([h, paras]) => (
          <View key={h} style={{ gap: 6 }}>
            <Text accessibilityRole="header" style={{ fontFamily: fonts.uiBold, fontSize: 16, color: colors.ink }}>
              {h}
            </Text>
            {paras.map((p) => (
              <Text key={p} style={{ fontFamily: fonts.ui, fontSize: 15, lineHeight: 23, color: colors.body }}>
                {p}
              </Text>
            ))}
          </View>
        ))}
        <Text
          accessibilityRole="link"
          onPress={() => Linking.openURL(`mailto:${EMAIL}`)}
          style={{ fontFamily: fonts.uiBold, fontSize: 15, color: colors.saffron, paddingVertical: 10 }}>
          Email {EMAIL}
        </Text>
      </View>
    </Shell>
  );
}
