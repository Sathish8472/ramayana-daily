import { CormorantGaramond_600SemiBold } from '@expo-google-fonts/cormorant-garamond/600SemiBold';
import { CormorantGaramond_700Bold } from '@expo-google-fonts/cormorant-garamond/700Bold';
import { Inter_400Regular } from '@expo-google-fonts/inter/400Regular';
import { Inter_500Medium } from '@expo-google-fonts/inter/500Medium';
import { Inter_600SemiBold } from '@expo-google-fonts/inter/600SemiBold';
import { Literata_400Regular } from '@expo-google-fonts/literata/400Regular';
import { Literata_400Regular_Italic } from '@expo-google-fonts/literata/400Regular_Italic';
import { NotoSerifDevanagari_500Medium } from '@expo-google-fonts/noto-serif-devanagari/500Medium';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import * as SystemUI from 'expo-system-ui';
import { useEffect } from 'react';

import { AppProvider, useApp } from '@/state/AppState';
import { palettes, ThemeContext, useColors } from '@/theme';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    CormorantGaramond_600SemiBold,
    CormorantGaramond_700Bold,
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Literata_400Regular,
    Literata_400Regular_Italic,
    NotoSerifDevanagari_500Medium,
  });

  return (
    <AppProvider>
      <Themed>
        <Gate ready={fontsLoaded || !!fontError} />
      </Themed>
    </AppProvider>
  );
}

/** Day look ("Rama blue") or night look ("Evening lamp"), as the reader chose. */
function Themed({ children }: { children: React.ReactNode }) {
  const { settings } = useApp();
  const name = settings.theme ?? 'light';
  const colors = palettes[name];
  useEffect(() => {
    SystemUI.setBackgroundColorAsync(colors.page);
  }, [colors.page]);
  return (
    <ThemeContext.Provider value={colors}>
      <StatusBar style={name === 'dark' ? 'light' : 'dark'} />
      {children}
    </ThemeContext.Provider>
  );
}

function Gate({ ready }: { ready: boolean }) {
  const colors = useColors();
  const { loaded } = useApp();
  const show = ready && loaded;
  useEffect(() => {
    if (show) SplashScreen.hideAsync();
  }, [show]);
  if (!show) return null;
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.page }, animation: 'fade' }}>
      <Stack.Screen name="paywall" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
    </Stack>
  );
}
