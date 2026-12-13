import React, { useEffect, useRef } from 'react';
import { AccessibilityInfo, Animated, Easing, Text, View, type TextStyle, type ViewStyle } from 'react-native';
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';
import { FP } from './foxPaths';
import { Brand } from '@/lib/theme';

const { blue: BLUE, sun: YEL, navy: NAVY, earth: EARTH, iconBg: ICON } = Brand;
const W = '#FFFFFF';
type Ell = readonly [number, number, number, number];

/** Gentle looping motion; respects the OS "reduce motion" setting. */
function useLoop(on: boolean, duration: number) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    let loop: Animated.CompositeAnimation | null = null;
    let cancelled = false;
    AccessibilityInfo.isReduceMotionEnabled().then((reduce) => {
      if (cancelled || !on || reduce) return;
      loop = Animated.loop(Animated.sequence([
        Animated.timing(v, { toValue: 1, duration: duration / 2, easing: Easing.bezier(0.45, 0, 0.25, 1), useNativeDriver: true }),
        Animated.timing(v, { toValue: 0, duration: duration / 2, easing: Easing.bezier(0.45, 0, 0.25, 1), useNativeDriver: true }),
      ]));
      loop.start();
    });
    return () => { cancelled = true; loop?.stop(); };
  }, [on, duration, v]);
  return v;
}

/** Eyes + nose. Eyes are taller than wide; the nose is wider than tall. */
function Face({ list, happy }: { list: readonly Ell[]; happy?: boolean }) {
  return (
    <>
      {list.map(([cx, cy, rx, ry], i) => {
        if (rx > ry) return <Ellipse key={i} cx={cx} cy={cy} rx={rx} ry={ry} fill={NAVY} />;
        if (happy) return <Path key={i} d={`M${cx - rx * 1.25} ${cy + ry * 0.25} Q${cx} ${cy - ry * 1.2} ${cx + rx * 1.25} ${cy + ry * 0.25}`} stroke={NAVY} strokeWidth={Math.max(2, rx * 0.85)} strokeLinecap="round" fill="none" />;
        return (
          <G key={i}>
            <Ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={NAVY} />
            <Circle cx={cx + rx * 0.3} cy={cy - ry * 0.4} r={Math.max(1.1, rx * 0.32)} fill={W} />
          </G>
        );
      })}
    </>
  );
}

const pts = (a: number[][]) => 'M' + a.map((p) => p.join(' ')).join(' L') + ' Z';
const ICON_OUTER = pts([[30, 22], [53, 46], [71, 46], [94, 22], [105, 78], [90, 98], [62, 107], [34, 98], [19, 78]]);
const ICON_INNER = pts([[32.5, 30], [50.5, 49], [73.5, 49], [91.5, 30], [100.5, 76], [81, 66.5], [62, 80], [43, 66.5], [23.5, 76]]);
const ICON_EAR_L = pts([[35.5, 36], [33.5, 51], [44, 46]]);
const ICON_EAR_R = pts([[88.5, 36], [90.5, 51], [80, 46]]);

/** Mascot app icon: white-outlined fox face on a blue rounded square (or circle). */
export function FoxIcon({ size = 44, round = false }: { size?: number; round?: boolean }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 124 124">
      <Rect x={0} y={0} width={124} height={124} rx={round ? 62 : 28} fill={ICON} />
      <G transform="translate(0 2)">
        <Path d={ICON_OUTER} fill={W} stroke={W} strokeWidth={3} strokeLinejoin="round" />
        <Path d={ICON_INNER} fill={ICON} stroke={ICON} strokeWidth={2} strokeLinejoin="round" />
        <Path d={ICON_EAR_L} fill={W} stroke={W} strokeWidth={1.5} strokeLinejoin="round" />
        <Path d={ICON_EAR_R} fill={W} stroke={W} strokeWidth={1.5} strokeLinejoin="round" />
        <Face list={[[46.8, 76.8, 3.1, 4.6], [77.2, 76.8, 3.1, 4.6], [62, 85.6, 3.9, 3]]} />
      </G>
    </Svg>
  );
}

/** Peeking fox head with paws on an edge (empty states, banners). */
export function FoxPeek({ width = 160, happy = false, anim = false }: { width?: number; happy?: boolean; anim?: boolean }) {
  const height = width * (172 / 222);
  const t = useLoop(anim, 2200);
  return (
    <Animated.View style={{ width, height, transform: [{ translateY: t.interpolate({ inputRange: [0, 1], outputRange: [0, -4] }) }] }}>
      <Svg width={width} height={height} viewBox="8 12 222 172">
        <Path d={FP.fw} fill={W} />
        <Path d={FP.fb} fill={BLUE} fillRule="evenodd" />
        <Face list={FP.fn} happy={happy} />
      </Svg>
    </Animated.View>
  );
}

/** Sitting fox body. `edge` draws a sticker outline (needed on blue backgrounds). */
function Body({ wave, happy, edge }: { wave: boolean; happy?: boolean; edge?: string }) {
  return (
    <>
      {edge ? <Path d={FP.bb + FP.ba} fill={edge} stroke={edge} strokeWidth={7} strokeLinejoin="round" /> : null}
      <Path d={FP.bw} fill={W} />
      <Path d={FP.bb} fill={BLUE} fillRule="evenodd" />
      <Path d={FP.by} fill={YEL} />
      <Path d={FP.ba} fill={BLUE} />
      <Face list={FP.bn} happy={happy} />
      {wave ? <Path d={FP.bf} fill={BLUE} /> : null}
    </>
  );
}

/** Main mascot (sitting / waving). */
export function Fox({ width = 220, pose = 'wave', happy = false, anim = false, edge, style }: { width?: number; pose?: 'sit' | 'wave'; happy?: boolean; anim?: boolean; edge?: string; style?: ViewStyle }) {
  const height = width * (204 / 262);
  const t = useLoop(anim, pose === 'wave' ? 1400 : 1600);
  const motion = pose === 'wave'
    ? { transform: [{ rotate: t.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '-3deg'] }) }] }
    : { transform: [{ translateY: t.interpolate({ inputRange: [0, 1], outputRange: [0, -6] }) }] };
  return (
    <Animated.View style={[{ width, height }, motion, style]}>
      <Svg width={width} height={height} viewBox="8 2 262 204">
        <Body wave={pose === 'wave'} happy={happy} edge={edge} />
      </Svg>
    </Animated.View>
  );
}

/** Climbing pose: the fox reaching for holds. `edge` = sticker outline colour (default white). */
export function FoxClimb({ width = 240, edge = W, anim = false }: { width?: number; edge?: string; anim?: boolean }) {
  const height = width * (240 / 272);
  const t = useLoop(anim, 1600);
  const hold = (x: number, y: number, r: number, c: string, rot: number) => (
    <Path d={`M${x - r} ${y + r * 0.45} Q${x - r * 0.9} ${y - r * 0.8} ${x - r * 0.1} ${y - r} Q${x + r} ${y - r * 0.9} ${x + r} ${y + r * 0.1} Q${x + r * 0.7} ${y + r} ${x} ${y + r * 0.9} Q${x - r * 0.9} ${y + r} ${x - r} ${y + r * 0.45} Z`} fill={c} transform={`rotate(${rot} ${x} ${y})`} />
  );
  return (
    <Animated.View style={{ width, height, transform: [{ translateY: t.interpolate({ inputRange: [0, 1], outputRange: [0, -8] }) }] }}>
      <Svg width={width} height={height} viewBox="0 0 272 240">
        <G opacity={0.9}>
          {hold(222, 112, 13, YEL, 10)}{hold(40, 40, 11, EARTH, -15)}{hold(250, 40, 10, BLUE, 25)}
          {hold(20, 120, 9, YEL, 40)}{hold(150, 222, 12, EARTH, 0)}{hold(248, 200, 9, YEL, -20)}
        </G>
        <Body wave={false} edge={edge} />
      </Svg>
    </Animated.View>
  );
}

/** "kineo" wordmark — Nunito Black, Earth Brown dot on the i (brand book). */
export function Wordmark({ size = 46, color = BLUE, style }: { size?: number; color?: string; style?: TextStyle }) {
  const base: TextStyle = { fontFamily: 'Nunito_900Black', fontSize: size, lineHeight: size * 1.12, letterSpacing: -size * 0.035, color };
  return (
    <View accessible accessibilityRole="header" accessibilityLabel="Kineo" style={{ flexDirection: 'row', alignItems: 'flex-end' }}>
      <Text style={[base, style]}>k</Text>
      <View>
        <Text style={[base, style]}>ı</Text>
        <View style={{ position: 'absolute', left: '50%', top: size * 0.14, width: size * 0.25, height: size * 0.21, marginLeft: -size * 0.125, borderRadius: size, backgroundColor: EARTH }} />
      </View>
      <Text style={[base, style]}>neo</Text>
    </View>
  );
}

/** Small yellow 4-point star (AI badge, sparkles). */
export function Sparkle({ size = 16, color = YEL }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="-10 -10 20 20">
      <Path d="M0,-10 Q2,-2 10,0 Q2,2 0,10 Q-2,2 -10,0 Q-2,-2 0,-10Z" fill={color} />
    </Svg>
  );
}

export function Glow({ size, color }: { size: number; color: string }) {
  return <View pointerEvents="none" style={{ position: 'absolute', width: size, height: size, borderRadius: size / 2, backgroundColor: color, opacity: 0.6, transform: [{ scale: 1 }] }} />;
}
