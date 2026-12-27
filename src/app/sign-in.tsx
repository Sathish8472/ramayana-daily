import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';

import { Head } from '@/components/Head';
import { Shell } from '@/components/Shell';
import { Button } from '@/components/ui';
import { sendSignInCode, verifySignInCode } from '@/lib/supabase';
import { useApp } from '@/state/AppState';
import { fonts, useColors, useThemedStyles, type Palette } from '@/theme';

/** Sign in with a code sent by email. No password to remember. */

// Supabase sends 6 to 10 digits, set under Authentication > Email > Email OTP Length. This project uses 6, valid for 30 minutes.
// The app accepts any length in that range, so changing the setting needs no app update.
const MIN_CODE = 6;
const MAX_CODE = 10;
export default function SignIn() {
  const colors = useColors();
  const styles = useThemedStyles(makeStyles);
  const { settings, finishOnboarding } = useApp();
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [stage, setStage] = useState<'email' | 'code'>('email');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const send = async () => {
    setBusy(true);
    setError(null);
    const err = await sendSignInCode(email.trim());
    setBusy(false);
    if (err) setError(err);
    else setStage('code');
  };

  const verify = async () => {
    setBusy(true);
    setError(null);
    const err = await verifySignInCode(email.trim(), code.trim());
    setBusy(false);
    if (err) {
      setError('That code did not work. Check it and try again, or ask for a new one.');
      return;
    }
    if (!settings.onboarded) await finishOnboarding(settings.reminder);
    router.replace('/');
  };

  return (
    <Shell showNav={false}>
      <Head title="Sign in · Ramayana Daily" />
      <View style={{ maxWidth: 480, width: '100%', alignSelf: 'center', gap: 16, paddingTop: 20 }}>
        <Text accessibilityRole="header" style={styles.h1}>
          {stage === 'email' ? 'Save your journey' : 'Check your email'}
        </Text>
        <Text style={styles.lead}>
          {stage === 'email'
            ? 'Enter your email and we’ll send you a sign-in code. Your streak and progress will then be saved on every device.'
            : `We sent a 6-digit code to ${email.trim()}. It works for 30 minutes.`}
        </Text>

        {stage === 'email' ? (
          <View style={{ gap: 6 }}>
            <Text nativeID="email-label" style={styles.label}>
              Email
            </Text>
            <TextInput
              aria-labelledby="email-label"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              autoComplete="email"
              keyboardType="email-address"
              inputMode="email"
              placeholder="you@example.com"
              placeholderTextColor={colors.radioOff}
              style={styles.input}
              onSubmitEditing={send}
            />
          </View>
        ) : (
          <View style={{ gap: 6 }}>
            <Text nativeID="code-label" style={styles.label}>
              6-digit code from the email
            </Text>
            <TextInput
              aria-labelledby="code-label"
              value={code}
              onChangeText={(t) => setCode(t.replace(/\D/g, ''))}
              keyboardType="number-pad"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={MAX_CODE}
              style={[styles.input, { letterSpacing: 4, fontSize: 22 }]}
              onSubmitEditing={verify}
            />
          </View>
        )}

        {error ? <Text style={styles.error}>{error}</Text> : null}

        {stage === 'email' ? (
          <Button label="Send me a code" onPress={send} busy={busy} disabled={!email.includes('@')} />
        ) : (
          <>
            <Button label="Sign in" onPress={verify} busy={busy} disabled={code.length < MIN_CODE} />
            <Button label="Use a different email" kind="quiet" onPress={() => setStage('email')} />
          </>
        )}
        <Button label="Not now" kind="quiet" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
      </View>
    </Shell>
  );
}

const makeStyles = (colors: Palette) =>
  StyleSheet.create({
  h1: { fontFamily: fonts.heading, fontSize: 30, lineHeight: 38, color: colors.heading },
  lead: { fontFamily: fonts.ui, fontSize: 15, lineHeight: 23, color: colors.body },
  label: { fontFamily: fonts.uiBold, fontSize: 14, color: colors.heading },
  input: {
    minHeight: 52,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.card,
    paddingHorizontal: 16,
    fontFamily: fonts.ui,
    fontSize: 17,
    color: colors.heading,
  },
  error: { fontFamily: fonts.ui, fontSize: 14, lineHeight: 21, color: colors.strong },
});
