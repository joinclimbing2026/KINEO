import { router } from 'expo-router';
import React, { useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FoxIcon } from '@/components/Fox';
import { LockOverlay } from '@/components/LockCard';
import { Icon, IconButton, ProPill, Row, Txt } from '@/components/ui';
import { askKineo } from '@/lib/ai';
import { useT } from '@/lib/i18n';
import { useApp } from '@/lib/store';
import { fontFamily, useTheme } from '@/lib/theme';

type Msg = { from: 'me' | 'bot'; t: string };

export default function AskKineo() {
  const { c } = useTheme();
  const t = useT();
  const isPro = useApp((s) => s.isPro);
  const name = useApp((s) => s.profile.nickname);
  const health = useApp((s) => s.profile.health === 'yes');
  const [msgs, setMsgs] = useState<Msg[]>([{ from: 'bot', t: t('aiGreet', { n: name || 'climber' }) }]);
  const [draft, setDraft] = useState('');
  const [typing, setTyping] = useState(false);
  const scroll = useRef<any>(null);
  const ask = async (q: string) => {
    const text = q.trim();
    if (!text || typing) return;
    const next = [...msgs, { from: 'me' as const, t: text }];
    setMsgs(next); setDraft(''); setTyping(true);
    let a: string;
    try { a = await askKineo(t.lang, text, next, health); } catch { a = t('aiError'); }
    setTyping(false);
    setMsgs((m) => [...m, { from: 'bot', t: a }]);
    setTimeout(() => scroll.current?.scrollToEnd({ animated: true }), 50);
  };
  const sugg = [t('aiQ1'), t('aiQ2'), t('aiQ3')];
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.bg }} edges={['top', 'bottom']}>
      <Row gap={12} style={{ paddingHorizontal: 20, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: c.line }}>
        <IconButton label={t('close')} onPress={() => router.back()}>{Icon.close(c.ink)}</IconButton>
        <View style={{ width: 44, height: 44, borderRadius: 22, overflow: 'hidden', borderWidth: 1.5, borderColor: 'rgba(255,196,49,0.7)' }}><FoxIcon size={41} round /></View>
        <View style={{ flex: 1 }}>
          <Row gap={8}><Txt w={700} size={18}>{t('askKineo')}</Txt><ProPill /></Row>
          <Txt size={13} color={c.ink2}>{t('aiSub')}</Txt>
        </View>
      </Row>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={{ flex: 1 }}>
          <ScrollView ref={scroll} contentContainerStyle={{ padding: 16, gap: 12 }} scrollEnabled={isPro}>
            {msgs.map((m, i) => (
              <View key={i} style={{ alignSelf: m.from === 'me' ? 'flex-end' : 'flex-start', maxWidth: '86%', flexDirection: 'row', gap: 8, alignItems: 'flex-end' }}>
                {m.from === 'bot' ? <View style={{ width: 30, height: 30, borderRadius: 15, overflow: 'hidden' }}><FoxIcon size={30} round /></View> : null}
                <View style={{ padding: 12, borderRadius: 16, backgroundColor: m.from === 'me' ? c.pri : c.card, borderWidth: m.from === 'me' ? 0 : 1, borderColor: c.line, flexShrink: 1 }}>
                  <Txt size={15} color={m.from === 'me' ? '#FFF' : c.ink}>{m.t}</Txt>
                </View>
              </View>
            ))}
            {typing ? <Txt size={13} color={c.ink2}>Kineo …</Txt> : null}
          </ScrollView>
          {msgs.length < 3 ? (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0 }} contentContainerStyle={{ gap: 8, paddingHorizontal: 16, paddingBottom: 8 }}>
              {sugg.map((q) => <Pressable key={q} onPress={() => ask(q)} style={{ height: 38, paddingHorizontal: 14, borderRadius: 999, borderWidth: 1, borderColor: c.line, backgroundColor: c.card, justifyContent: 'center' }}><Txt size={14}>{q}</Txt></Pressable>)}
            </ScrollView>
          ) : null}
          <View style={{ paddingHorizontal: 16, paddingBottom: 8, gap: 6 }}>
            <Row gap={8}>
              <TextInput value={draft} onChangeText={setDraft} onSubmitEditing={() => ask(draft)} placeholder={t('aiPh')} placeholderTextColor={c.ink2} editable={isPro}
                style={{ flex: 1, height: 50, borderRadius: 25, borderWidth: 1, borderColor: c.line, backgroundColor: c.card, paddingHorizontal: 18, color: c.ink, fontFamily: fontFamily(500, t.lang) }} />
              <Pressable onPress={() => ask(draft)} style={{ width: 50, height: 50, borderRadius: 25, backgroundColor: c.pri, alignItems: 'center', justifyContent: 'center', opacity: draft.trim() ? 1 : 0.45 }}>{Icon.send('#FFF')}</Pressable>
            </Row>
            <Txt size={11} color={c.ink2} center>{t('aiDisc')}</Txt>
          </View>
          {!isPro ? <LockOverlay fox top={120} title={t('aiLockT')} sub={t('aiLockS')} laterLabel={t('later')} onLater={() => router.back()} /> : null}
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
