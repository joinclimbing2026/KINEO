import { router } from 'expo-router';
import React, { useState } from 'react';
import { View } from 'react-native';
import { Avatar } from '@/components/Avatar';
import { AvatarEditor } from '@/components/AvatarEditor';
import { Button, Screen, TopBar } from '@/components/ui';
import { useT } from '@/lib/i18n';
import { useApp } from '@/lib/store';
import { useTheme } from '@/lib/theme';

export default function EditAvatar() {
  const { c } = useTheme();
  const t = useT();
  const [av, setAv] = useState(useApp.getState().profile.avatar);
  return (
    <Screen scroll header={<TopBar title={t('editAvatar')} />} footer={<Button title={t('save')} onPress={() => { useApp.getState().setProfile({ avatar: av }); router.back(); }} />}>
      <View style={{ height: 230, borderRadius: 20, backgroundColor: c.card2, alignItems: 'center', justifyContent: 'center' }}><Avatar cfg={av} pose="happy" size={180} /></View>
      <AvatarEditor value={av} onChange={setAv} />
    </Screen>
  );
}
