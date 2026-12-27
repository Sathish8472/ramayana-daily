import { Link, usePathname, type Href } from 'expo-router';
import type { ReactNode } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { fonts, WIDE_BREAKPOINT, useColors, useThemedStyles, type Palette } from '@/theme';

import { BellIcon, BookIcon, PathIcon, SunriseMark } from './Icons';

const tabs: { href: Href; match: (p: string) => boolean; label: string; Icon: typeof BookIcon }[] = [
  { href: '/', match: (p) => p === '/' || p.startsWith('/day'), label: 'Today', Icon: BookIcon },
  { href: '/journey', match: (p) => p.startsWith('/journey'), label: 'Journey', Icon: PathIcon },
  { href: '/reminder', match: (p) => p.startsWith('/reminder'), label: 'Reminder', Icon: BellIcon },
];

const playUrl = process.env.EXPO_PUBLIC_PLAY_STORE_URL;

export function useIsWide(): boolean {
  const { width } = useWindowDimensions();
  return Platform.OS === 'web' && width >= WIDE_BREAKPOINT;
}

/** Every main screen: the page content, plus the menu (top on a wide website, bottom elsewhere). */
export function Shell({ children, maxWidth = 640, showNav = true }: { children: ReactNode; maxWidth?: number; showNav?: boolean }) {
  const styles = useThemedStyles(makeStyles);
  const wide = useIsWide();
  const insets = useSafeAreaInsets();
  return (
    <View style={styles.root}>
      {wide && showNav ? <TopBar /> : null}
      <ScrollView
        contentContainerStyle={{ paddingTop: wide ? 36 : insets.top + 20, paddingBottom: 40, flexGrow: 1 }}
        style={{ flex: 1 }}>
        <View style={{ width: '100%', maxWidth: wide ? 1160 : maxWidth, alignSelf: 'center', paddingHorizontal: wide ? 24 : 20, flex: 1 }}>
          {children}
        </View>
        {wide ? <Footer /> : null}
      </ScrollView>
      {!wide && showNav ? <BottomBar bottom={insets.bottom} /> : null}
    </View>
  );
}

function BottomBar({ bottom }: { bottom: number }) {
  const colors = useColors();
  const styles = useThemedStyles(makeStyles);
  const path = usePathname();
  return (
    <View accessibilityRole="tablist" style={[styles.bottom, { paddingBottom: Math.max(bottom, 10) }]}>
      {tabs.map((t) => {
        const on = t.match(path);
        const color = on ? colors.primary : colors.muted;
        return (
          <Link key={t.label} href={t.href} asChild>
            <Pressable accessibilityRole="tab" accessibilityState={{ selected: on }} style={styles.tab}>
              <t.Icon color={color} />
              <Text style={[styles.tabLabel, { color, fontFamily: on ? fonts.uiBold : fonts.ui }]}>{t.label}</Text>
            </Pressable>
          </Link>
        );
      })}
    </View>
  );
}

function TopBar() {
  const colors = useColors();
  const styles = useThemedStyles(makeStyles);
  const path = usePathname();
  return (
    <View style={styles.top}>
      <View style={styles.topInner}>
        <Link href="/" asChild>
          <Pressable accessibilityRole="link" style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <SunriseMark />
            <Text style={{ fontFamily: fonts.headingBold, fontSize: 24, color: colors.heading }}>Ramayana Daily</Text>
          </Pressable>
        </Link>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, flexWrap: 'wrap' }}>
          {tabs.map((t) => {
            const on = t.match(path);
            return (
              <Link key={t.label} href={t.href} asChild>
                <Pressable accessibilityRole="link" style={{ paddingVertical: 10, paddingHorizontal: 14 }}>
                  <Text style={{ fontSize: 15, fontFamily: on ? fonts.uiBold : fonts.ui, color: on ? colors.primary : colors.body }}>
                    {t.label}
                  </Text>
                </Pressable>
              </Link>
            );
          })}
          {playUrl ? (
            <Link href={playUrl as Href} asChild>
              <Pressable accessibilityRole="link" style={styles.playBtn}>
                <Text style={{ color: colors.onPrimary, fontFamily: fonts.uiBold, fontSize: 15 }}>Get the Android app</Text>
              </Pressable>
            </Link>
          ) : null}
        </View>
      </View>
    </View>
  );
}

function Footer() {
  const styles = useThemedStyles(makeStyles);
  return (
    <View style={styles.footer}>
      <View style={styles.footerInner}>
        <Text style={styles.footerText}>Retold from Valmiki’s Ramayana.</Text>
        <Link href="/privacy" style={styles.footerText}>
          Privacy
        </Link>
      </View>
    </View>
  );
}

const makeStyles = (colors: Palette) =>
  StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.page },
  bottom: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.surface,
    paddingTop: 8,
  },
  tab: { alignItems: 'center', justifyContent: 'center', gap: 2, minWidth: 72, minHeight: 48 },
  tabLabel: { fontSize: 12 },
  top: { borderBottomWidth: 1, borderBottomColor: colors.border, backgroundColor: colors.surface },
  topInner: {
    width: '100%',
    maxWidth: 1160,
    alignSelf: 'center',
    paddingHorizontal: 24,
    paddingVertical: 14,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  playBtn: { marginLeft: 8, paddingVertical: 10, paddingHorizontal: 18, borderRadius: 22, backgroundColor: colors.primary },
  footer: { borderTopWidth: 1, borderTopColor: colors.border, marginTop: 40 },
  footerInner: {
    width: '100%',
    maxWidth: 1160,
    alignSelf: 'center',
    paddingHorizontal: 24,
    paddingVertical: 20,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    justifyContent: 'space-between',
  },
  footerText: { fontSize: 13, color: colors.muted, fontFamily: fonts.ui },
});
