import React from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { AVATAR_OPTIONS, type AvatarCfg } from '@/components/Avatar';
import { Label, Txt } from '@/components/ui';
import { useT } from '@/lib/i18n';
import { useTheme } from '@/lib/theme';

const pick = <T,>(a: readonly T[]) => a[Math.floor(Math.random() * a.length)];
export function randomAvatar(base: AvatarCfg): AvatarCfg {
  const O = AVATAR_OPTIONS;
  return { ...base, skin: Math.floor(Math.random() * 5), hair: pick(O.hairs), hairColor: pick(O.hairColors), top: pick(O.tops), topColor: pick(O.topColors), hat: pick(O.hats), body: pick(O.bodies) };
}

export function AvatarEditor({ value, onChange }: { value: AvatarCfg; onChange: (a: AvatarCfg) => void }) {
  const { c } = useTheme();
  const t = useT();
  const swatches = (key: keyof AvatarCfg, list: readonly string[], isColor = true) => (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10, paddingVertical: 4 }}>
      {list.map((v, i) => {
        const val = key === 'skin' ? i : v;
        const on = value[key] === val;
        return (
          <Pressable key={v} accessibilityRole="button" accessibilityState={{ selected: on }} onPress={() => onChange({ ...value, [key]: val })}
            style={{ minWidth: 44, height: 44, borderRadius: 22, paddingHorizontal: isColor ? 0 : 14, backgroundColor: isColor ? v : on ? c.pri : c.card, borderWidth: on ? 3 : 1, borderColor: on ? c.pri : c.line, alignItems: 'center', justifyContent: 'center' }}>
            {isColor ? null : <Txt w={600} size={13} color={on ? '#FFF' : c.ink}>{v}</Txt>}
          </Pressable>
        );
      })}
    </ScrollView>
  );
  return (
    <View style={{ gap: 6 }}>
      <Label>{t('avSkin')}</Label>{swatches('skin', AVATAR_OPTIONS.skins)}
      <Label>{t('avHair')}</Label>{swatches('hair', AVATAR_OPTIONS.hairs, false)}
      <Label>{t('avHairColor')}</Label>{swatches('hairColor', AVATAR_OPTIONS.hairColors)}
      <Label>{t('avTop')}</Label>{swatches('top', AVATAR_OPTIONS.tops, false)}
      <Label>{t('avTopColor')}</Label>{swatches('topColor', AVATAR_OPTIONS.topColors)}
      <Label>{t('avHat')}</Label>{swatches('hat', AVATAR_OPTIONS.hats, false)}
    </View>
  );
}

