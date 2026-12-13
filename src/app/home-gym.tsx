import React from 'react';
import { GymPicker } from '@/components/GymPicker';
import { TopBar } from '@/components/ui';
import { useT } from '@/lib/i18n';
import { useTheme } from '@/lib/theme';
import { SafeAreaView } from 'react-native-safe-area-context';
import { View } from 'react-native';

export default function HomeGym() {
  const t = useT();
  const { c } = useTheme();
  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: c.bg }}>
      <TopBar title={t('homeGym')} />
      <View style={{ flex: 1 }}><GymPicker mode="settings" /></View>
    </SafeAreaView>
  );
}
