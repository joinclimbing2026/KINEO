import { router } from 'expo-router';
import React from 'react';
import { Pressable, View } from 'react-native';
import { Avatar } from '@/components/Avatar';
import { AvatarEditor, randomAvatar } from '@/components/AvatarEditor';
import { Button, Row, Screen, StepHeader, Txt } from '@/components/ui';
import { useT } from '@/lib/i18n';
import { useApp } from '@/lib/store';
import { useTheme } from '@/lib/theme';

export default function AvatarStep() {
  const { c } = useTheme();
  const t = useT();
  const av = useApp((s) => s.profile.avatar);
  const setProfile = useApp((s) => s.setProfile);
  return (
    <Screen scroll header={<StepHeader step={2} onSkip={() => { setProfile({ avatar: randomAvatar(av) }); router.push('/onboarding/lifestyle'); }} skipLabel={t('skip')} />}
      footer={<Button title={t('avUse')} onPress={() => router.push('/onboarding/lifestyle')} />}>
      <View style={{ height: 250, borderRadius: 20, backgroundColor: c.card2, alignItems: 'center', justifyContent: 'center' }}>
        <Avatar cfg={av} pose="happy" size={190} />
        <Pressable onPress={() => setProfile({ avatar: randomAvatar(av) })} style={{ position: 'absolute', top: 12, right: 12, flexDirection: 'row', gap: 6, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 999, backgroundColor: '#FFC431' }}>
          <Txt w={800} size={13} color="#083A77">⟳ {t('avRandom')}</Txt>
        </Pressable>
      </View>
      <Row><Txt w={800} size={22}>{t('avT')}</Txt></Row>
      <AvatarEditor value={av} onChange={(a) => setProfile({ avatar: a })} />
    </Screen>
  );
}
