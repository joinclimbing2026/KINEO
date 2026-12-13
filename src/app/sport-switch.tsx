import { router } from 'expo-router';
import React from 'react';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path } from 'react-native-svg';
import { FoxClimb } from '@/components/Fox';
import { Icon, IconButton, Row, Txt } from '@/components/ui';
import { SPORTS_SOON } from '@/lib/data';
import { useT, type Key } from '@/lib/i18n';
import { useApp } from '@/lib/store';
import { useTheme } from '@/lib/theme';

const ICONS: Record<string, (c: string) => React.ReactNode> = {
  run: (c) => <><Circle cx={15} cy={4.5} r={2} fill={c} /><Path d="M13 8 L9 12 L12 14 L10 20 M13 8 L16 12 L20 12 M12 14 L16 17 L15 21 M13 8 L9 8 L7 11" fill="none" stroke={c} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" /></>,
  gym: (c) => <Path d="M3 12 H21 M6 8 V16 M9 6 V18 M15 6 V18 M18 8 V16" fill="none" stroke={c} strokeWidth={2.2} strokeLinecap="round" />,
  bike: (c) => <><Circle cx={6} cy={16} r={3.5} fill="none" stroke={c} strokeWidth={2} /><Circle cx={18} cy={16} r={3.5} fill="none" stroke={c} strokeWidth={2} /><Path d="M6 16 L10 9 H15 L18 16 M10 9 L13 16 H6 M13 6 H16" fill="none" stroke={c} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" /></>,
  swim: (c) => <><Circle cx={17} cy={7} r={2} fill={c} /><Path d="M5 13 L10 9 L14 12 M2 17 Q5 15 8 17 T14 17 T20 17 M2 21 Q5 19 8 21 T14 21 T20 21" fill="none" stroke={c} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" /></>,
  yoga: (c) => <><Circle cx={12} cy={4.5} r={2} fill={c} /><Path d="M12 8 V13 M6 10.5 L12 9.5 L18 10.5 M7 19 Q12 13 17 19 M4 20 H20" fill="none" stroke={c} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" /></>,
};

/** Bottom sheet: current sport + "coming soon" waitlist (stored as a demand signal). */
export default function SportSwitch() {
  const { c } = useTheme();
  const t = useT();
  const insets = useSafeAreaInsets();
  const routes = useApp((s) => s.routes.length);
  const notify = useApp((s) => s.notifySports);
  return (
    <Pressable onPress={() => router.back()} style={{ flex: 1, backgroundColor: c.overlay, justifyContent: 'flex-end' }}>
      <Pressable onPress={(e) => e.stopPropagation()} style={{ backgroundColor: c.bg, borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20, paddingTop: 10, paddingBottom: insets.bottom + 20, gap: 10 }}>
        <View style={{ width: 40, height: 5, borderRadius: 3, backgroundColor: c.line, alignSelf: 'center' }} />
        <Row style={{ justifyContent: 'space-between' }}>
          <Txt w={800} size={21}>{t('switchSport')}</Txt>
          <IconButton label={t('close')} onPress={() => router.back()} style={{ width: 40, height: 40, backgroundColor: c.card2 }}>{Icon.close(c.ink)}</IconButton>
        </Row>
        <Txt w={700} size={13} color={c.ink2}>{t('mySports')}</Txt>
        <Pressable onPress={() => router.back()} style={{ flexDirection: 'row', alignItems: 'center', gap: 14, padding: 12, borderRadius: 16, borderWidth: 2, borderColor: c.pri, backgroundColor: c.card }}>
          <View style={{ width: 56, height: 56, borderRadius: 14, backgroundColor: c.card2, alignItems: 'center', justifyContent: 'center' }}><FoxClimb width={42} edge={c.card2} /></View>
          <View style={{ flex: 1 }}><Txt w={800} size={17}>{t('climb')}</Txt><Txt size={13} color={c.ink2}>{t('routesLogged', { n: routes })}</Txt></View>
          <View style={{ width: 26, height: 26, borderRadius: 13, backgroundColor: c.pri, alignItems: 'center', justifyContent: 'center' }}>{Icon.check('#FFF')}</View>
        </Pressable>
        <Txt w={700} size={13} color={c.ink2} style={{ marginTop: 6 }}>{t('soon')}</Txt>
        <View style={{ borderRadius: 16, borderWidth: 1, borderColor: c.line, backgroundColor: c.card, overflow: 'hidden' }}>
          {SPORTS_SOON.map((k, i) => {
            const on = !!notify[k];
            const name = t(`sp_${k}` as Key);
            return (
              <Row key={k} gap={12} style={{ padding: 10, paddingHorizontal: 12, borderTopWidth: i ? 1 : 0, borderTopColor: c.line }}>
                <View style={{ width: 42, height: 42, borderRadius: 12, backgroundColor: c.card2, alignItems: 'center', justifyContent: 'center' }}><Svg width={22} height={22} viewBox="0 0 24 24">{ICONS[k](c.ink2)}</Svg></View>
                <View style={{ flex: 1 }}><Txt w={700}>{name}</Txt><Txt size={12} color={c.ink2}>{t('notYet')}</Txt></View>
                <Pressable onPress={() => {
                  // TODO(backend): insert into sport_waitlist (user_id, sport).
                  useApp.setState({ notifySports: { ...notify, [k]: !on } });
                  if (!on) useApp.getState().showToast(t('notifyToast', { s: name }));
                }} style={{ height: 34, paddingHorizontal: 12, borderRadius: 999, borderWidth: 1, borderColor: on ? c.pri : c.line, backgroundColor: on ? c.pri : 'transparent', flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                  {Icon.bell(on ? '#FFF' : c.ink)}<Txt w={700} size={12} color={on ? '#FFF' : c.ink}>{t(on ? 'notified' : 'notify')}</Txt>
                </Pressable>
              </Row>
            );
          })}
        </View>
      </Pressable>
    </Pressable>
  );
}
