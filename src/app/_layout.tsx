import { Mitr_300Light, Mitr_400Regular, Mitr_500Medium, Mitr_600SemiBold } from '@expo-google-fonts/mitr';
import { Nunito_400Regular, Nunito_600SemiBold, Nunito_700Bold, Nunito_800ExtraBold, Nunito_900Black } from '@expo-google-fonts/nunito';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Toast } from '@/components/ui';
import { useApp } from '@/lib/store';
import { watchSession } from '@/lib/sync';
import { CONFIG_ERROR } from '@/lib/supabase';
import { Txt } from '@/components/ui';
import { useT } from '@/lib/i18n';
import { useTheme } from '@/lib/theme';

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Nunito_400Regular, Nunito_600SemiBold, Nunito_700Bold, Nunito_800ExtraBold, Nunito_900Black,
    Mitr_300Light, Mitr_400Regular, Mitr_500Medium, Mitr_600SemiBold,
  });
  const hydrated = useApp((s) => s.hydrated);
  const { c, dark } = useTheme();
  const t = useT();
  React.useEffect(() => watchSession(), []);
  if (!fontsLoaded || !hydrated) return <View style={{ flex: 1, backgroundColor: c.bg }} />;
  if (CONFIG_ERROR) {
    // Release build without Supabase env: refuse to run (never fall back to demo data / demo OTP).
    return <View style={{ flex: 1, backgroundColor: c.bg, alignItems: 'center', justifyContent: 'center', padding: 32, gap: 8 }}><Txt w={800} size={22} center>{t('cfgErrT')}</Txt><Txt color={c.ink2} center>{t('cfgErrS')}</Txt></View>;
  }
  return (
    <SafeAreaProvider>
      <View style={{ flex: 1, backgroundColor: c.bg }}>
        <StatusBar style={dark ? 'light' : 'dark'} />
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.bg }, animation: 'slide_from_right' }}>
          <Stack.Screen name="index" options={{ animation: 'fade' }} />
          <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
          <Stack.Screen name="onboarding/intro" options={{ animation: 'fade' }} />
          <Stack.Screen name="log" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
          <Stack.Screen name="pro" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
          <Stack.Screen name="ai" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
          <Stack.Screen name="celebrate" options={{ presentation: 'transparentModal', animation: 'fade' }} />
          <Stack.Screen name="sport-switch" options={{ presentation: 'transparentModal', animation: 'fade' }} />
        </Stack>
        <Toast />
      </View>
    </SafeAreaProvider>
  );
}
