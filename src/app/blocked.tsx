import React from 'react';
import { View } from 'react-native';
import { Avatar } from '@/components/Avatar';
import { Button, Card, Row, Screen, TopBar, Txt } from '@/components/ui';
import { REMOTE, unblockRemote } from '@/lib/remote';
import { USERS } from '@/lib/data';
import { useT } from '@/lib/i18n';
import { useApp } from '@/lib/store';
import { useTheme } from '@/lib/theme';

/** Settings → Blocked users. Undo for the block flow (legal/report-reasons.md). */
export default function Blocked() {
  const { c } = useTheme();
  const t = useT();
  const blocked = useApp((s) => s.blocked);
  const authors = useApp((s) => s.authors);
  return (
    <Screen scroll header={<TopBar title={t('blockedUsers')} />}>
      {blocked.length === 0 ? <Txt color={c.ink2} center style={{ marginTop: 30 }}>{t('noBlocked')}</Txt> : null}
      {blocked.map((id) => {
        const u = authors[id] ?? USERS[id];
        return (
          <Card key={id}>
            <Row gap={12}>
              <View style={{ width: 44, height: 44, borderRadius: 22, overflow: 'hidden', backgroundColor: c.card2 }}>{u ? <Avatar cfg={u.av} crop="bust" size={44} /> : null}</View>
              <Txt w={700} size={16} style={{ flex: 1 }}>{u?.name ?? id}</Txt>
              <Button size="sm" kind="secondary" title={t('unblock')} onPress={async () => {
                if (REMOTE) { const res = await unblockRemote(id); if (!res.ok) { useApp.getState().showToast(t('saveErr')); return; } }
                useApp.getState().unblockUser(id);
              }} />
            </Row>
          </Card>
        );
      })}
    </Screen>
  );
}
