import React, { useState } from 'react';
import { Alert, Modal, Platform, Pressable, View } from 'react-native';
import { Row, Txt } from './ui';
import { REMOTE, blockRemote, reportRoute } from '@/lib/remote';
import { useT, type Key } from '@/lib/i18n';
import { useApp } from '@/lib/store';
import { useTheme } from '@/lib/theme';

const REASONS = ['spam', 'harassment', 'inappropriate', 'false_info', 'other'] as const;

/** "…" menu on someone else's post: Report / Block (Apple 1.2). Reasons per legal/report-reasons.md. */
export function PostMenu({ postId, userId, userName }: { postId: string; userId: string; userName: string }) {
  const { c } = useTheme();
  const t = useT();
  const [step, setStep] = useState<'closed' | 'menu' | 'reasons'>('closed');
  const close = () => setStep('closed');

  const report = async (reason: (typeof REASONS)[number]) => {
    close();
    if (REMOTE) {
      const res = await reportRoute(postId, reason);
      if (!res.ok && !/duplicate|unique/i.test(res.error ?? '')) { useApp.getState().showToast(t('reportErr')); return; }
    }
    useApp.getState().markReported(postId);
    useApp.getState().showToast(t('reportThanks'));
  };
  const block = () => {
    close();
    const doIt = async () => {
      if (REMOTE) { const res = await blockRemote(userId); if (!res.ok) { useApp.getState().showToast(t('blockErr')); return; } }
      useApp.getState().blockUser(userId); useApp.getState().showToast(t('blockedToast'));
    };
    if (Platform.OS === 'web') return void doIt();
    Alert.alert(t('blockT', { n: userName }), t('blockS'), [{ text: t('cancel'), style: 'cancel' }, { text: t('block'), style: 'destructive', onPress: doIt }]);
  };

  const item = (label: string, onPress: () => void, color?: string) => (
    <Pressable accessibilityRole="button" onPress={onPress} style={{ minHeight: 52, justifyContent: 'center', paddingHorizontal: 20 }}>
      <Txt w={600} size={16} color={color}>{label}</Txt>
    </Pressable>
  );
  return (
    <>
      <Pressable accessibilityRole="button" accessibilityLabel={t('more')} hitSlop={10} onPress={() => setStep('menu')} style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}>
        <Row gap={3}>{[0, 1, 2].map((i) => <View key={i} style={{ width: 4, height: 4, borderRadius: 2, backgroundColor: c.ink2 }} />)}</Row>
      </Pressable>
      <Modal visible={step !== 'closed'} transparent animationType="fade" onRequestClose={close}>
        <Pressable onPress={close} style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' }}>
          <Pressable onPress={() => {}} style={{ backgroundColor: c.card, borderTopLeftRadius: 20, borderTopRightRadius: 20, paddingTop: 12, paddingBottom: 28 }}>
            <View style={{ alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: c.line, marginBottom: 8 }} />
            {step === 'menu' ? (
              <>
                {item(t('report'), () => setStep('reasons'))}
                {item(t('block'), block, c.red)}
                {item(t('cancel'), close, c.ink2)}
              </>
            ) : (
              <>
                <View style={{ paddingHorizontal: 20, paddingBottom: 6 }}><Txt w={800} size={18}>{t('reportT')}</Txt><Txt size={13} color={c.ink2}>{t('reportS')}</Txt></View>
                {REASONS.map((r) => <React.Fragment key={r}>{item(t(`rp_${r}` as Key), () => report(r))}</React.Fragment>)}
                {item(t('cancel'), close, c.ink2)}
              </>
            )}
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}
