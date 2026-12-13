import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React from 'react';
import {
  ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View,
  type PressableProps, type StyleProp, type TextInputProps, type TextStyle, type ViewStyle,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path, Rect } from 'react-native-svg';
import { CIRCUIT, type Gym, type Route, type Status } from '@/lib/data';
import { circuitName, useT } from '@/lib/i18n';
import { useApp } from '@/lib/store';
import { HOLD, fontFamily, radius, useTheme, type Weight } from '@/lib/theme';

/* ---------- Text ---------- */
export function Txt({ children, size = 15, w = 500, color, brand, style, numberOfLines, center, onPress }: {
  children?: React.ReactNode; size?: number; w?: Weight; color?: string; brand?: boolean; center?: boolean;
  style?: StyleProp<TextStyle>; numberOfLines?: number; onPress?: () => void;
}) {
  const { c } = useTheme();
  const lang = useApp((s) => s.settings.lang);
  return (
    <Text onPress={onPress} numberOfLines={numberOfLines} style={[{ fontFamily: fontFamily(w, lang, brand), fontSize: size, lineHeight: Math.round(size * (lang === 'th' && !brand ? 1.5 : 1.3)), color: color ?? c.ink, textAlign: center ? 'center' : undefined }, style]}>
      {children}
    </Text>
  );
}

/* ---------- Layout ---------- */
export function Screen({ children, scroll, footer, header, padded = true, style }: {
  children?: React.ReactNode; scroll?: boolean; footer?: React.ReactNode; header?: React.ReactNode; padded?: boolean; style?: StyleProp<ViewStyle>;
}) {
  const { c } = useTheme();
  const body = scroll
    ? <ScrollView contentContainerStyle={[{ padding: padded ? 20 : 0, gap: 14, paddingBottom: 28 }, style]} keyboardShouldPersistTaps="handled">{children}</ScrollView>
    : <View style={[{ flex: 1, padding: padded ? 20 : 0 }, style]}>{children}</View>;
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.bg }} edges={['top', 'bottom']}>
      {header}
      <View style={{ flex: 1 }}>{body}</View>
      {footer ? <View style={{ paddingHorizontal: 20, paddingTop: 10, paddingBottom: 8, gap: 10, backgroundColor: c.bg }}>{footer}</View> : null}
    </SafeAreaView>
  );
}

export function Row({ children, gap = 10, style, wrap }: { children?: React.ReactNode; gap?: number; style?: StyleProp<ViewStyle>; wrap?: boolean }) {
  return <View style={[{ flexDirection: 'row', alignItems: 'center', gap, flexWrap: wrap ? 'wrap' : 'nowrap' }, style]}>{children}</View>;
}

export function Card({ children, style, onPress }: { children?: React.ReactNode; style?: StyleProp<ViewStyle>; onPress?: () => void }) {
  const { c } = useTheme();
  const st: StyleProp<ViewStyle> = [{ backgroundColor: c.card, borderRadius: radius.card, borderWidth: 1, borderColor: c.line, padding: 16 }, style];
  return onPress ? <Pressable onPress={onPress} style={({ pressed }) => [st, pressed && { opacity: 0.85 }]}>{children}</Pressable> : <View style={st}>{children}</View>;
}

/* ---------- Buttons ---------- */
export function Button({ title, onPress, kind = 'primary', loading, disabled, style, icon, size = 'lg' }: {
  title: string; onPress?: () => void; kind?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'light' | 'dark';
  loading?: boolean; disabled?: boolean; style?: StyleProp<ViewStyle>; icon?: React.ReactNode; size?: 'lg' | 'md' | 'sm';
}) {
  const { c } = useTheme();
  const bg = { primary: c.pri, secondary: c.card2, ghost: 'transparent', danger: c.card, light: '#FFFFFF', dark: c.appleBg }[kind];
  const fg = { primary: '#FFFFFF', secondary: c.ink, ghost: c.ink2, danger: c.red, light: '#0B1B33', dark: c.appleFg }[kind];
  const h = { lg: 56, md: 46, sm: 38 }[size];
  return (
    <Pressable
      accessibilityRole="button"
      onPress={disabled || loading ? undefined : onPress}
      style={({ pressed }) => [{ height: h, borderRadius: size === 'sm' ? radius.pill : radius.button, backgroundColor: bg, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 8, paddingHorizontal: 16, opacity: disabled ? 0.45 : pressed ? 0.85 : 1, transform: [{ scale: pressed ? 0.98 : 1 }] }, kind === 'secondary' && { borderWidth: 1, borderColor: c.line }, style]}
    >
      {loading ? <ActivityIndicator color={fg} /> : icon}
      <Txt w={800} size={size === 'lg' ? 17 : size === 'md' ? 15 : 13} color={fg}>{title}</Txt>
    </Pressable>
  );
}

export function IconButton({ onPress, children, label, style }: { onPress?: () => void; children: React.ReactNode; label: string; style?: StyleProp<ViewStyle> }) {
  const { c } = useTheme();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} hitSlop={8}
      style={({ pressed }) => [{ width: 44, height: 44, borderRadius: 22, backgroundColor: c.card, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.7 : 1 }, style]}>
      {children}
    </Pressable>
  );
}

export const Icon = {
  back: (color: string) => <Svg width={20} height={20} viewBox="0 0 24 24"><Path d="M15 5 L8 12 L15 19" fill="none" stroke={color} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" /></Svg>,
  close: (color: string) => <Svg width={18} height={18} viewBox="0 0 24 24"><Path d="M6 6 L18 18 M18 6 L6 18" fill="none" stroke={color} strokeWidth={2.8} strokeLinecap="round" /></Svg>,
  check: (color: string, s = 14) => <Svg width={s} height={s} viewBox="0 0 24 24"><Path d="M5 12.5 L10 17 L19 7" fill="none" stroke={color} strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" /></Svg>,
  chevron: (color: string) => <Svg width={16} height={16} viewBox="0 0 24 24"><Path d="M9 6 L15 12 L9 18" fill="none" stroke={color} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" /></Svg>,
  chevronDown: (color: string) => <Svg width={12} height={12} viewBox="0 0 24 24"><Path d="M6 9 L12 15 L18 9" fill="none" stroke={color} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" /></Svg>,
  lock: (color: string, s = 14) => <Svg width={s} height={s} viewBox="0 0 24 24"><Rect x={5} y={10} width={14} height={11} rx={3} fill={color} /><Path d="M8 10 V7.5 C8 5.3 9.8 3.5 12 3.5 C14.2 3.5 16 5.3 16 7.5 V10" fill="none" stroke={color} strokeWidth={2.6} /></Svg>,
  search: (color: string) => <Svg width={18} height={18} viewBox="0 0 24 24"><Path d="M10.5 4 a6.5 6.5 0 1 0 0.01 0 Z M15.5 15.5 L20 20" fill="none" stroke={color} strokeWidth={2.4} strokeLinecap="round" /></Svg>,
  bubble: (color: string) => <Svg width={18} height={18} viewBox="0 0 24 24"><Path d="M4 6 Q4 4 6 4 H18 Q20 4 20 6 V14 Q20 16 18 16 H10.5 L6 20 V16 Q4 16 4 14 Z" fill="none" stroke={color} strokeWidth={1.8} strokeLinejoin="round" /></Svg>,
  send: (color: string) => <Svg width={18} height={18} viewBox="0 0 24 24"><Path d="M12 19 V5 M6 11 L12 5 L18 11" fill="none" stroke={color} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" /></Svg>,
  share: (color: string) => <Svg width={16} height={16} viewBox="0 0 24 24"><Path d="M12 15 V4 M7 9 L12 4 L17 9 M5 15 V19 H19 V15" fill="none" stroke={color} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" /></Svg>,
  bell: (color: string) => <Svg width={13} height={13} viewBox="0 0 24 24"><Path d="M6 16 V11 C6 7.7 8.7 5 12 5 C15.3 5 18 7.7 18 11 V16 L20 18 H4 Z M10 20 H14" fill={color} /></Svg>,
};

/* ---------- Chips / options ---------- */
export function Chip({ label, on, onPress, icon }: { label: string; on?: boolean; onPress?: () => void; icon?: React.ReactNode }) {
  const { c } = useTheme();
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ selected: !!on }} onPress={onPress}
      style={({ pressed }) => ({ height: 40, paddingHorizontal: 14, borderRadius: radius.pill, borderWidth: 1, borderColor: on ? c.pri : c.line, backgroundColor: on ? c.pri : c.card, flexDirection: 'row', alignItems: 'center', gap: 5, opacity: pressed ? 0.8 : 1 })}>
      {icon}
      <Txt w={600} size={14} color={on ? '#FFFFFF' : c.ink}>{label}</Txt>
    </Pressable>
  );
}

export function Segmented<T extends string>({ value, options, onChange }: { value: T; options: { k: T; label: string; icon?: React.ReactNode }[]; onChange: (k: T) => void }) {
  const { c } = useTheme();
  return (
    <View style={{ flexDirection: 'row', padding: 4, borderRadius: radius.pill, backgroundColor: c.card2 }}>
      {options.map((o) => {
        const on = o.k === value;
        return (
          <Pressable key={o.k} accessibilityRole="tab" accessibilityState={{ selected: on }} onPress={() => onChange(o.k)}
            style={{ flex: 1, height: 40, borderRadius: radius.pill, backgroundColor: on ? c.ink : 'transparent', alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 4 }}>
            {o.icon}
            <Txt w={700} size={14} color={on ? c.bg : c.ink}>{o.label}</Txt>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Radio({ on }: { on: boolean }) {
  const { c } = useTheme();
  return (
    <View style={{ width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: on ? c.pri : c.ink2, alignItems: 'center', justifyContent: 'center' }}>
      {on ? <View style={{ width: 11, height: 11, borderRadius: 6, backgroundColor: c.pri }} /> : null}
    </View>
  );
}

export function OptionCard({ title, desc, on, onPress, right }: { title: string; desc?: string; on: boolean; onPress: () => void; right?: React.ReactNode }) {
  const { c } = useTheme();
  return (
    <Pressable accessibilityRole="radio" accessibilityState={{ checked: on }} onPress={onPress}
      style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 12, borderWidth: 2, borderColor: on ? c.pri : c.line, backgroundColor: c.card, opacity: pressed ? 0.85 : 1 })}>
      <View style={{ flex: 1 }}>
        <Txt w={700} size={16}>{title}</Txt>
        {desc ? <Txt size={13} color={c.ink2}>{desc}</Txt> : null}
      </View>
      {right ?? <Radio on={on} />}
    </Pressable>
  );
}

export function Checkbox({ on, onPress, children }: { on: boolean; onPress: () => void; children: React.ReactNode }) {
  const { c } = useTheme();
  return (
    <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: on }} onPress={onPress} style={{ flexDirection: 'row', gap: 12, alignItems: 'flex-start' }}>
      <View style={{ width: 24, height: 24, borderRadius: 7, borderWidth: 2, borderColor: on ? c.pri : c.ink2, backgroundColor: on ? c.pri : 'transparent', alignItems: 'center', justifyContent: 'center', marginTop: 2 }}>
        {on ? Icon.check('#FFFFFF') : null}
      </View>
      <View style={{ flex: 1 }}>{children}</View>
    </Pressable>
  );
}

export function Toggle({ on, onPress }: { on: boolean; onPress: () => void }) {
  const { c } = useTheme();
  return (
    <Pressable accessibilityRole="switch" accessibilityState={{ checked: on }} onPress={onPress}
      style={{ width: 54, height: 32, borderRadius: 16, backgroundColor: on ? c.sun : c.card2, padding: 3, justifyContent: 'center' }}>
      <View style={{ width: 26, height: 26, borderRadius: 13, backgroundColor: '#FFFFFF', transform: [{ translateX: on ? 22 : 0 }] }} />
    </Pressable>
  );
}

export function Field(props: TextInputProps & { right?: React.ReactNode; left?: React.ReactNode }) {
  const { c } = useTheme();
  const lang = useApp((s) => s.settings.lang);
  const { right, left, style, ...rest } = props;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', minHeight: 56, borderRadius: radius.input, backgroundColor: c.card, borderWidth: 1, borderColor: c.line, paddingHorizontal: 14, gap: 10, overflow: 'hidden' }}>
      {left}
      <TextInput placeholderTextColor={c.ink2} style={[{ flex: 1, minWidth: 0, width: '100%', color: c.ink, fontFamily: fontFamily(600, lang), fontSize: 17, paddingVertical: 12 }, style]} {...rest} />
      {right}
    </View>
  );
}

export function Label({ children, hint }: { children: React.ReactNode; hint?: string }) {
  const { c } = useTheme();
  return (
    <Row gap={8} style={{ marginTop: 6, alignItems: 'baseline' }}>
      <Txt w={700} size={16}>{children}</Txt>
      {hint ? <Txt size={13} color={c.ink2} style={{ flex: 1 }}>{hint}</Txt> : null}
    </Row>
  );
}

export function ErrorText({ children }: { children?: string | null }) {
  const { c } = useTheme();
  if (!children) return null;
  return <Txt w={600} size={14} color={c.red} center>{children}</Txt>;
}

/* ---------- Onboarding header ---------- */
export function StepHeader({ step, total = 6, onSkip, skipLabel }: { step: number; total?: number; onSkip?: () => void; skipLabel?: string }) {
  const { c } = useTheme();
  return (
    <Row gap={12} style={{ paddingHorizontal: 20, paddingTop: 8, paddingBottom: 4 }}>
      <IconButton label="back" onPress={() => router.back()}>{Icon.back(c.ink)}</IconButton>
      <View style={{ flex: 1, flexDirection: 'row', gap: 6 }}>
        {Array.from({ length: total }, (_, i) => <View key={i} style={{ flex: 1, height: 8, borderRadius: 4, backgroundColor: i < step ? c.pri : c.card2 }} />)}
      </View>
      {onSkip ? <Pressable onPress={onSkip} hitSlop={8}><Txt w={600} color={c.ink2}>{skipLabel}</Txt></Pressable> : <Txt w={600} size={14} color={c.ink2}>{step}/{total}</Txt>}
    </Row>
  );
}

export function TopBar({ title, onClose, right, close }: { title?: string; onClose?: () => void; right?: React.ReactNode; close?: boolean }) {
  const { c } = useTheme();
  return (
    <Row gap={12} style={{ paddingHorizontal: 20, paddingTop: 8, paddingBottom: 8 }}>
      <IconButton label={close ? 'close' : 'back'} onPress={onClose ?? (() => router.back())}>{close ? Icon.close(c.ink) : Icon.back(c.ink)}</IconButton>
      <Txt w={800} size={20} style={{ flex: 1 }} numberOfLines={1}>{title}</Txt>
      {right}
    </Row>
  );
}

/* ---------- Badges ---------- */
export function ProPill({ size = 11 }: { size?: number }) {
  return (
    <View style={{ height: size + 9, paddingHorizontal: size - 4, borderRadius: 999, backgroundColor: '#FFC431', justifyContent: 'center' }}>
      <Txt brand w={900} size={size} color="#083A77" style={{ lineHeight: size + 2, letterSpacing: 0.5 }}>PRO</Txt>
    </View>
  );
}

export function StatusPill({ status }: { status: Status }) {
  const { c } = useTheme();
  const t = useT();
  const bg = { sent: c.stSent, flash: c.stFlash, project: c.stProject }[status];
  return <View style={{ paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, backgroundColor: bg }}><Txt w={600} size={13} color={c.stInk}>{t(`st_${status}` as const)}</Txt></View>;
}

/** Fills a box with one colour, a 50/50 split (half circuit tags) or a rainbow (Special). */
export function TagFill({ colors, style, children }: { colors: string[]; style?: StyleProp<ViewStyle>; children?: React.ReactNode }) {
  if (colors.length === 1) return <View style={[{ backgroundColor: colors[0], overflow: 'hidden' }, style]}>{children}</View>;
  if (colors.length === 2) {
    return (
      <LinearGradient colors={[colors[0], colors[0], colors[1], colors[1]]} locations={[0, 0.5, 0.5, 1]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={[{ overflow: 'hidden' }, style]}>
        {children}
      </LinearGradient>
    );
  }
  return <LinearGradient colors={colors as [string, string, ...string[]]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[{ overflow: 'hidden' }, style]}>{children}</LinearGradient>;
}

/** Grade label + colours for a route in its gym's grading system. */
export function gradeInfo(r: Route, gym: Gym, lang: 'th' | 'en') {
  if (gym.grading === 'circuit') {
    const tag = CIRCUIT[r.grade] ?? CIRCUIT[0];
    return { label: tag.special ? '★' : tag.project ? 'P' : tag.v, pill: circuitName(lang, tag.i), colors: tag.colors, ink: tag.ink };
  }
  if (gym.grading === 'color') {
    const name = lang === 'th' ? ({ yellow: 'เหลือง', green: 'เขียว', blue: 'ฟ้า', red: 'แดง', purple: 'ม่วง', pink: 'ชมพู', orange: 'ส้ม', black: 'ดำ', white: 'ขาว' } as Record<string, string>)[r.hold] : r.hold[0].toUpperCase() + r.hold.slice(1);
    return { label: name, pill: name, colors: [HOLD[r.hold] ?? '#FFC83D'], ink: r.hold === 'black' ? '#FFFFFF' : '#2A2346' };
  }
  return { label: 'V' + r.grade, pill: 'V' + r.grade, colors: [HOLD[r.hold] ?? '#FFC83D'], ink: r.hold === 'black' ? '#FFFFFF' : '#2A2346' };
}

export function GradeBadge({ route, gym, size = 44 }: { route: Route; gym: Gym; size?: number }) {
  const lang = useApp((s) => s.settings.lang);
  const g = gradeInfo(route, gym, lang);
  return (
    <TagFill colors={g.colors} style={{ width: size, height: size, borderRadius: 10, alignItems: 'center', justifyContent: 'center' }}>
      <Txt brand w={800} size={size > 48 ? 20 : 15} color={g.ink} numberOfLines={1}>{gym.grading === 'color' ? '' : g.label}</Txt>
    </TagFill>
  );
}

/* ---------- Toast ---------- */
export function Toast() {
  const toast = useApp((s) => s.toast);
  const insets = useSafeAreaInsets();
  if (!toast) return null;
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'flex-start', paddingTop: insets.top + 10 }]}>
      <View style={{ paddingHorizontal: 18, paddingVertical: 12, borderRadius: 999, backgroundColor: '#0B1B33', maxWidth: 340, borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)' }}>
        <Txt w={600} size={14} color="#FFFFFF" center>{toast}</Txt>
      </View>
    </View>
  );
}

export function Pad({ h = 10 }: { h?: number }) { return <View style={{ height: h }} />; }
export type { PressableProps };
