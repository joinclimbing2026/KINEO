import React, { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

const SHAPES: [string, [number, number], string, [number, number]][] = [
  ['M4 20 C2 12 8 4 18 4 C28 3 37 8 36 16 C35 23 28 27 19 26 C11 26 5 25 4 20 Z', [19, 14], 'M9 11 C11 8 15 7 18 7', [29, 18]],
  ['M3 17 C4 11 11 7 21 7 C31 7 38 11 37 17 C36 22 30 24 21 24 C12 24 3 23 3 17 Z', [21, 15], 'M8 13 C12 10 18 10 24 10', [9, 19]],
  ['M6 23 C3 16 9 6 19 4 C28 3 35 9 34 16 C33 22 27 27 18 27 C12 27 7 26 6 23 Z', [20, 15], 'M11 10 C13 7 17 6 21 6', [26, 22]],
];

export function Hold({ i, color, size = 34 }: { i: number; color: string; size?: number }) {
  const [d, bolt, hl, pocket] = SHAPES[i % 3];
  return (
    <Svg width={size} height={size * 0.76} viewBox="0 0 40 30">
      <Path d={d} fill={color} />
      <Path d={hl} fill="none" stroke="rgba(255,255,255,0.45)" strokeWidth={2.4} strokeLinecap="round" />
      <Circle cx={pocket[0]} cy={pocket[1]} r={2.2} fill="rgba(0,0,0,0.18)" />
      <Circle cx={bolt[0]} cy={bolt[1]} r={4.2} fill="rgba(0,0,0,0.22)" />
      <Circle cx={bolt[0]} cy={bolt[1]} r={1.9} fill="rgba(0,0,0,0.55)" />
    </Svg>
  );
}

/** Three climbing holds that hop and cycle colours — loader for the climbing intro only. */
export function HoldLoader({ onBlue }: { onBlue?: boolean }) {
  const colors = onBlue ? ['#3FC1B6', '#7BC55A', '#F2A43A', '#E8574F', '#FFC431'] : ['#3FC1B6', '#7BC55A', '#F2A43A', '#E8574F', '#3D6FD6'];
  const [tick, setTick] = useState(0);
  const hops = useRef([0, 1, 2].map(() => new Animated.Value(0))).current;
  useEffect(() => {
    let stop = false;
    let loops: Animated.CompositeAnimation[] = [];
    let id: ReturnType<typeof setInterval> | undefined;
    AccessibilityInfo.isReduceMotionEnabled().then((reduce) => {
      if (stop || reduce) return;
      id = setInterval(() => setTick((x) => x + 1), 480);
      loops = hops.map((v, i) => Animated.loop(Animated.sequence([
        Animated.delay(i * 150),
        Animated.timing(v, { toValue: 1, duration: 360, easing: Easing.bezier(0.45, 0, 0.25, 1), useNativeDriver: true }),
        Animated.timing(v, { toValue: 0, duration: 360, easing: Easing.bezier(0.45, 0, 0.25, 1), useNativeDriver: true }),
        Animated.delay(480 - i * 150),
      ])));
      loops.forEach((l) => l.start());
    });
    return () => { stop = true; loops.forEach((l) => l.stop()); if (id) clearInterval(id); };
  }, [hops]);
  return (
    <View accessibilityRole="progressbar" style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-end' }}>
      {hops.map((v, i) => (
        <Animated.View key={i} style={{ transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, -8] }) }, { rotate: v.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '-6deg'] }) }] }}>
          <Hold i={i} color={colors[(tick + i * 2) % colors.length]} />
        </Animated.View>
      ))}
    </View>
  );
}

/** Repeating wall of faint holds (tile height 320) for the climbing intro background. */
export function WallPattern() {
  const items: React.ReactNode[] = [];
  const spots: [number, number, number, number][] = [[40, 30, 16, 0.13], [300, 60, 12, 0.13], [180, 110, 20, 0.26], [70, 170, 11, 0.13], [340, 200, 18, 0.13], [230, 250, 13, 0.26], [120, 290, 15, 0.13]];
  for (let k = 0; k < 5; k++) {
    spots.forEach(([x, y, r, o], j) => {
      const yy = y + k * 320 - 20;
      items.push(<Path key={`${k}-${j}`} d={`M${x - r} ${yy + r * 0.5} L${x - r * 0.4} ${yy - r} L${x + r * 0.7} ${yy - r * 0.8} L${x + r} ${yy + r * 0.4} L${x + r * 0.1} ${yy + r} Z`} fill={`rgba(255,255,255,${o})`} />);
    });
  }
  return <Svg width="100%" height={1600} viewBox="0 0 390 1600" preserveAspectRatio="xMidYMin slice">{items}</Svg>;
}
