import { Link, type Href } from 'expo-router';
import type { ReactNode } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, fonts } from '@/theme';

type ButtonProps = {
  label: string;
  onPress?: () => void;
  href?: Href;
  kind?: 'primary' | 'outline' | 'quiet';
  icon?: ReactNode;
  busy?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
};

/** The rounded saffron button, or an outlined one. Uses a link when given href. */
export function Button({ label, onPress, href, kind = 'primary', icon, busy, disabled, style, accessibilityLabel }: ButtonProps) {
  const inner = (pressed: boolean) => (
    <View
      style={[
        styles.btn,
        kind === 'primary' && styles.primary,
        kind === 'outline' && styles.outline,
        kind === 'quiet' && styles.quiet,
        (pressed || disabled) && { opacity: 0.75 },
        style,
      ]}>
      {busy ? <ActivityIndicator color={kind === 'primary' ? colors.onSaffron : colors.saffron} /> : icon}
      <Text style={[styles.label, kind !== 'primary' && { color: colors.saffron }]}>{label}</Text>
    </View>
  );
  if (href) {
    return (
      <Link href={href} asChild>
        <Pressable accessibilityRole="link" accessibilityLabel={accessibilityLabel}>
          {({ pressed }) => inner(pressed)}
        </Pressable>
      </Link>
    );
  }
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled: !!disabled || !!busy }}
      onPress={onPress}
      disabled={disabled || busy}>
      {({ pressed }) => inner(pressed)}
    </Pressable>
  );
}

export function Eyebrow({ children, color = colors.saffron }: { children: ReactNode; color?: string }) {
  return <Text style={[styles.eyebrow, { color }]}>{children}</Text>;
}

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function ProgressBar({ value, height = 6 }: { value: number; height?: number }) {
  return (
    <View style={{ height, borderRadius: height / 2, backgroundColor: colors.track, overflow: 'hidden' }}>
      <View
        style={{ width: `${Math.round(Math.max(0, Math.min(1, value)) * 100)}%`, height, backgroundColor: colors.ember }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  btn: {
    minHeight: 54,
    borderRadius: 27,
    paddingHorizontal: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  primary: { backgroundColor: colors.saffron },
  outline: { borderWidth: 1, borderColor: colors.saffron, backgroundColor: 'transparent', minHeight: 50 },
  quiet: { backgroundColor: 'transparent', minHeight: 44 },
  label: { fontFamily: fonts.uiBold, fontSize: 17, color: colors.onSaffron },
  eyebrow: { fontFamily: fonts.uiBold, fontSize: 12, letterSpacing: 1.4, textTransform: 'uppercase' },
  card: {
    borderRadius: 20,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 20,
  },
});
