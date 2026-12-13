// @ts-nocheck
/* eslint-disable */
// Ported from design/Avatar.dc.html — flat vector climber avatar.
import React, { memo } from 'react';
import Svg, { Circle, Ellipse, G, Path, Rect, Text as SvgText } from 'react-native-svg';

export type AvatarCfg = {
  skin: number; body: 'slim' | 'reg' | 'round' | string; hair: string; hairColor: string; eyes: string; eyeColor: string;
  top: string; topColor: string; bottom: string; bottomColor: string; shoes: string; chalk: string;
  hat: string; hatColor: string; glasses: string; extra: string;
};
export type AvatarPose = 'normal' | 'happy' | 'champ' | 'fall' | 'think' | 'empty' | 'climb';

const MAP: Record<string, any> = { svg: Svg, g: G, path: Path, ellipse: Ellipse, circle: Circle, rect: Rect, text: SvgText };
function h(tag: string, props: any, ...children: any[]): any {
  if (tag === 'animateTransform' || tag === 'animate') return null;
  const kids = children.flat().filter((k) => k !== null && k !== undefined && k !== false);
  return React.createElement(MAP[tag], props || {}, ...kids);
}

function draw(c: AvatarCfg, pose: string, crop: string, bg?: string): any {

      const mix = (hex, t, a) => { const n = parseInt(hex.slice(1), 16); const tn = parseInt(t.slice(1), 16); const ch = (s) => Math.round(((n >> s) & 255) * (1 - a) + ((tn >> s) & 255) * a); return '#' + ((1 << 24) | (ch(16) << 16) | (ch(8) << 8) | ch(0)).toString(16).slice(1); };
  const dk = (x, a) => mix(x, '#2A1A46', a == null ? 0.2 : a);
  const lt = (x, a) => mix(x, '#FFFFFF', a == null ? 0.35 : a);
  const INK = '#2A2346';
  const SK = ['#FFE3CC', '#F7C9A3', '#E3A97C', '#B87A52', '#7E5236'];
  const skin = SK[c.skin] || SK[1], skinD = dk(skin, 0.16);
  const hair = c.hairColor, hairD = dk(hair, 0.22);
  const P = (d, fill, x) => h('path', Object.assign({ d, fill }, x));
  const E = (cx, cy, rx, ry, fill, x) => h('ellipse', Object.assign({ cx, cy, rx, ry, fill }, x));
  const C = (cx, cy, r, fill, x) => h('circle', Object.assign({ cx, cy, r, fill }, x));
  const R = (x0, y, w, hh, rx, fill, x) => h('rect', Object.assign({ x: x0, y, width: w, height: hh, rx, fill }, x));
  const G = (a, ...ch) => h('g', a, ...ch);
  const ln = (d, col, w) => P(d, 'none', { stroke: col, strokeWidth: w, strokeLinecap: 'round', strokeLinejoin: 'round' });
  const star = (x, y, s, f) => P(`M${x},${y - s} Q${x + s * .22},${y - s * .22} ${x + s},${y} Q${x + s * .22},${y + s * .22} ${x},${y + s} Q${x - s * .22},${y + s * .22} ${x - s},${y} Q${x - s * .22},${y - s * .22} ${x},${y - s} Z`, f);
  const bw = { slim: 0.88, reg: 1, round: 1.16 }[c.body] || 1;
  const tw = 29 * bw, bx = 35 * bw;
  const ex = { happy: 'joy', champ: 'joy', fall: 'sad', think: 'up', empty: 'look' }[pose] || c.eyes;
  const out = [];
  if (bg && crop === 'bust') out.push(C(100, 76, 76, bg));
  if (pose === 'fall') out.push(C(52, 232, 9, 'rgba(42,35,70,.10)'), C(150, 234, 7, 'rgba(42,35,70,.10)'));
  if (crop === 'full' && pose !== 'climb') out.push(E(100, 234, 48 * bw, 6, 'rgba(42,35,70,.13)'));
  const body = [];
  if (c.extra === 'tail') body.push(ln('M128,204 Q170,206 162,168', hair, 13), C(162, 166, 8, lt(hair, 0.3)));
  // back hair + ears
  const back = [];
  if (c.hat === 'catears') back.push(P('M46,70 L48,18 L86,44 Z', hair), P('M55,58 L56,32 L74,45 Z', '#FFB3C4'), P('M154,70 L152,18 L114,44 Z', hair), P('M145,58 L144,32 L126,45 Z', '#FFB3C4'));
  if (c.hat === 'bearears') back.push(C(54, 46, 17, hair), C(54, 46, 8, '#FFB3C4'), C(146, 46, 17, hair), C(146, 46, 8, '#FFB3C4'));
  if (c.hair === 'bob') back.push(R(37, 52, 126, 106, 44, hair), R(37, 132, 126, 26, 13, hairD));
  if (c.hair === 'pony') back.push(E(162, 84, 15, 32, hair, { transform: 'rotate(26 162 84)' }), C(149, 60, 7, c.hatColor === hair ? '#FF6A3D' : '#FF6A3D'));
  if (c.hair === 'curly') back.push(C(44, 112, 19, hair), C(156, 112, 19, hair), C(50, 138, 14, hairD), C(150, 138, 14, hairD));
  if (c.hair === 'spiky') back.push(P('M46,88 L20,112 L44,114 L28,142 L58,124 Z', hair), P('M154,88 L180,112 L156,114 L172,142 L142,124 Z', hair));
  if (c.hair === 'bun') back.push(C(100, 32, 19, hair), C(94, 26, 5, lt(hair, 0.25)));
  // legs/pants/shoes
  const leg = c.bottom === 'pants' ? c.bottomColor : skin;
  const climb = pose === 'climb';
  const legR = climb ? { transform: 'translate(14 -18) rotate(-28 113 206)' } : {};
  body.push(R(77, 204, 19, 22, 8, leg), G(legR, R(104, 204, 19, 22, 8, leg), c.bottom === 'pants' ? R(104, 214, 19, 5, 2.5, dk(c.bottomColor, 0.18)) : null));
  if (c.bottom === 'pants') body.push(R(77, 214, 19, 5, 2.5, dk(c.bottomColor, 0.18)));
  body.push(R(100 - bx + 3, 190, 2 * bx - 6, c.bottom === 'shorts' ? 24 : 20, 9, c.bottomColor));
  [86, 114].forEach((x) => body.push(G(x === 114 ? legR : {}, E(x, 229, 16, 6.5, dk(c.shoes, 0.3)), E(x, 225, 14, 8, c.shoes), R(x - 8, 221, 12, 3.6, 1.8, '#FFFFFF', { opacity: 0.85 }))));
  // torso
  const topC = c.topColor, topD = dk(topC, 0.13);
  body.push(P(`M${100 - tw},150 Q${100 - tw},144 ${100 - tw + 7},144 L${100 + tw - 7},144 Q${100 + tw},144 ${100 + tw},150 L${100 + bx},196 Q${100 + bx},205 ${100 + bx - 9},205 L${100 - bx + 9},205 Q${100 - bx},205 ${100 - bx},196 Z`, topC));
  body.push(P(`M${100 + tw - 12},144 L${100 + tw - 7},144 Q${100 + tw},144 ${100 + tw},150 L${100 + bx},196 Q${100 + bx},205 ${100 + bx - 9},205 L${100 + bx - 18},205 Z`, topD));
  if (c.top === 'tank') body.push(E(100, 146, 15 * bw, 8, skin), R(100 - tw + 2, 144, 8, 10, 4, skin), R(100 + tw - 10, 144, 8, 10, 4, skin));
  if (c.top === 'tee') body.push(E(100, 146, 13, 5, dk(topC, 0.25)));
  if (c.top === 'hoodie') body.push(E(100, 148, 27 * bw, 9, dk(topC, 0.2)), R(83, 178, 34, 15, 7, topD), R(92, 152, 3.4, 15, 1.7, '#FFFFFF'), R(104.6, 152, 3.4, 15, 1.7, '#FFFFFF'));
  if (c.top === 'jacket') body.push(R(98.4, 148, 3.2, 57, 1.6, dk(topC, 0.28)), R(92, 160, 16, 4.4, 2.2, '#FFC83D'), R(92, 171, 16, 4.4, 2.2, '#FFC83D'), R(92, 182, 16, 4.4, 2.2, '#FFC83D'), P('M86,146 L100,160 L114,146 Z', dk(topC, 0.22)));
  if (c.extra === 'pin') body.push(C(116, 166, 6, '#FFC83D'), star(116, 166, 3.5, '#FF6A3D'));
  if (c.chalk && c.chalk !== 'none') { const x = 100 + bx - 4; body.push(R(x, 180, 18, 20, 7, c.chalk), R(x - 1.5, 176, 21, 7, 3.5, dk(c.chalk, 0.18)), C(x + 9, 175, 4.5, '#FFFFFF'), C(x + 4, 177, 2.5, '#FFFFFF')); }
  // arms
  const sl = c.top === 'tank' ? skin : topC;
  const anim = false;
  const SPL = '.45 0 .25 1;.45 0 .25 1;0 0 1 1';
  const swing = (vals, kt) => anim ? h('animateTransform', { attributeName: 'transform', type: 'rotate', values: vals, keyTimes: kt, dur: '2.4s', repeatCount: 'indefinite', calcMode: 'spline', keySplines: SPL }) : null;
  const arm = (x, a, sw) => G({ transform: `translate(${x} 152) rotate(${a})` }, G({}, R(-8.5, -4, 17, 32, 8.5, sl), c.top === 'tank' ? null : R(-8.5, 18, 17, 6, 3, dk(sl, 0.15)), C(0, 32, 9, skin), sw || null));
  const A = { normal: [16, -16], happy: [146, -146], champ: [164, -164], fall: [112, -48], think: [16, 150], empty: [56, -56], climb: [150, -118] }[pose] || [16, -16];
  const arms = [arm(100 - tw - 1, A[0], swing('0;16;0;0', '0;0.25;0.5;1')), arm(100 + tw + 1, A[1], swing('0;0;-16;0', '0;0.5;0.75;1'))];
  // head
  const head = [C(44, 108, 10, skin), C(44, 108, 5, skinD), C(156, 108, 10, skin), C(156, 108, 5, skinD), E(100, 96, 58, 54, skin), P('M58,132 Q100,162 142,132 Q130,150 100,150 Q70,150 58,132 Z', skinD, { opacity: 0.5 })];
  head.push(E(63, 126, 8, 4.5, '#FF8FA3', { opacity: 0.55 }), E(137, 126, 8, 4.5, '#FF8FA3', { opacity: 0.55 }), E(100, 121, 3.2, 2.2, skinD));
  const mouth = {
    joy: [P('M89,127 Q100,129 111,127 Q110,143 100,143 Q90,143 89,127 Z', '#7A2E45'), E(100, 139, 5.5, 2.8, '#FF8A9A')],
    sad: [ln('M92,137 Q100,129 108,137', INK, 3.6)],
    up: [E(106, 133, 3.4, 4, '#7A2E45')],
    look: [R(94, 132, 12, 3.4, 1.7, INK)]
  }[ex] || [ln('M93,131 Q100,137 107,131', INK, 3.6)];
  head.push(...mouth);
  const eye = (cx, m) => {
    if (ex === 'joy') return [ln(`M${cx - 10},114 Q${cx},100 ${cx + 10},114`, INK, 4.6)];
    if (ex === 'smile') return [ln(`M${cx - 10},107 Q${cx},118 ${cx + 10},107`, INK, 4.6)];
    const ix = ex === 'up' ? 2.5 : ex === 'look' ? -3.5 : 0, iy = ex === 'up' ? -3.5 : ex === 'sad' ? 2 : 0;
    const p = [E(cx, 110, 12.5, 13.5, '#FFFFFF'), E(cx + ix, 112 + iy, 9, 10.5, c.eyeColor), C(cx + ix, 113 + iy, 4.6, dk(c.eyeColor, 0.55)), C(cx + ix - 3.6, 107.5 + iy, 3.3, '#FFFFFF'), C(cx + ix + 3.2, 117 + iy, 1.7, '#FFFFFF')];
    if (ex === 'sleepy') p.push(P(`M${cx - 16},93 L${cx + 16},93 L${cx + 16},108 Q${cx},103 ${cx - 16},108 Z`, skin), ln(`M${cx - 12.5},107.5 Q${cx},102.5 ${cx + 12.5},107.5`, INK, 4.2));
    else if (ex === 'sharp') { const ly = m > 0 ? 106 : 100, ry = m > 0 ? 100 : 106; p.push(P(`M${cx - 16},90 L${cx + 16},90 L${cx + 16},${ry} L${cx - 16},${ly} Z`, skin), ln(`M${cx - 13},${ly + 0.5} L${cx + 13},${ry + 0.5}`, INK, 4.2)); }
    else p.push(ln(`M${cx - 12},101 Q${cx},93 ${cx + 12},101`, INK, 4.2), ln(`M${cx + m * 12},101 L${cx + m * 16},96.5`, INK, 3.2));
    if (ex === 'sad') p.push(P(`M${cx + m * 7},123 q4.5,7 0,11 q-4.5,-4 0,-11 z`, '#7FC4FF'));
    return p;
  };
  head.push(...eye(76, -1), ...eye(124, 1));
  // front hair
  const fr = [];
  const side = [P('M40,96 Q38,126 50,140 Q54,118 54,98 Z', hair), P('M160,96 Q162,126 150,140 Q146,118 146,98 Z', hair)];
  if (c.hair === 'spiky') fr.push(...side, P('M38,104 C34,56 66,30 100,30 C134,30 166,56 162,104 L152,88 L148,104 L136,80 L126,98 L114,78 L104,96 L94,76 L84,96 L74,80 L66,98 L56,86 L48,104 Z', hair), P('M84,36 L78,14 L98,30 Z', hair), P('M104,30 L120,10 L120,34 Z', hair), P('M114,78 L120,62 L126,98 Z', hairD));
  if (c.hair === 'bob') fr.push(P('M36,112 C34,54 66,30 100,30 C134,30 166,54 164,112 C156,100 150,86 146,72 C126,86 88,88 68,70 C60,86 48,100 36,112 Z', hair), P('M68,70 C88,88 126,86 146,72 C130,80 96,80 76,66 Z', hairD));
  if (c.hair === 'short') fr.push(P('M42,96 C40,52 70,34 100,34 C130,34 160,52 158,96 C152,82 148,72 140,66 C120,74 80,74 60,66 C52,74 46,84 42,96 Z', hair));
  if (c.hair === 'pony') fr.push(...side, P('M38,104 C36,54 68,30 102,30 C136,30 164,54 162,104 C156,90 150,78 140,70 C116,76 90,72 70,58 C60,74 46,90 38,104 Z', hair), P('M70,58 C90,72 116,76 140,70 C118,70 96,66 80,56 Z', hairD));
  if (c.hair === 'bun') fr.push(...side, P('M40,100 C38,54 68,36 100,36 C132,36 162,54 160,100 C152,84 146,74 136,68 C118,64 108,56 100,46 C92,56 82,64 64,68 C54,74 46,86 40,100 Z', hair));
  if (c.hair === 'curly') { fr.push(P('M44,96 C42,56 70,40 100,40 C130,40 158,56 156,96 C140,80 60,80 44,96 Z', hair)); [[46, 92], [50, 70], [64, 52], [82, 42], [100, 38], [118, 42], [136, 52], [150, 70], [154, 92]].forEach(([x, y], i) => fr.push(C(x, y, i % 2 ? 15 : 16, hair))); fr.push(C(72, 74, 10, hairD), C(112, 70, 9, hairD)); }
  // hats
  const hc = c.hatColor;
  if (c.hat === 'cap') fr.push(P('M42,84 C42,46 70,26 100,26 C130,26 158,46 158,84 Z', hc), E(112, 84, 62, 8, dk(hc, 0.22)), C(100, 27, 5, dk(hc, 0.2)), C(100, 58, 9, '#FFFFFF', { opacity: 0.9 }), star(100, 58, 5, hc));
  if (c.hat === 'beanie') fr.push(P('M40,86 C40,42 70,22 100,22 C130,22 160,42 160,86 Z', hc), R(36, 74, 128, 18, 9, dk(hc, 0.16)), C(100, 18, 11, lt(hc, 0.4)));
  if (c.hat === 'headband') fr.push(P('M40,82 Q100,62 160,82 L160,94 Q100,74 40,94 Z', hc), E(161, 90, 7, 6, dk(hc, 0.2)), P('M163,92 L180,108 L170,112 Z', hc));
  if (c.hat === 'leaf') fr.push(P('M100,34 Q112,6 144,12 Q132,42 100,34 Z', '#4CB86B'), ln('M103,32 Q120,22 139,15', '#2F8F4E', 2.6));
  if (c.glasses === 'round') fr.push(C(76, 110, 16, 'rgba(255,255,255,.16)', { stroke: INK, strokeWidth: 3.6 }), C(124, 110, 16, 'rgba(255,255,255,.16)', { stroke: INK, strokeWidth: 3.6 }), ln('M92,108 Q100,103 108,108', INK, 3.6));
  if (c.glasses === 'square') fr.push(R(59, 97, 34, 27, 8, 'rgba(255,255,255,.16)', { stroke: INK, strokeWidth: 3.6 }), R(107, 97, 34, 27, 8, 'rgba(255,255,255,.16)', { stroke: INK, strokeWidth: 3.6 }), ln('M93,107 L107,107', INK, 3.6));
  if (c.extra === 'scarf') fr.push(R(100 - tw - 3, 143, 2 * tw + 6, 15, 7.5, '#FF4D5E'), R(108, 150, 13, 26, 6, dk('#FF4D5E', 0.15), { transform: 'rotate(-8 114 150)' }));
  // pose extras
  const fx = [];
  if (pose === 'happy') fx.push(star(30, 62, 10, '#FFC83D'), star(172, 50, 7, '#FF7EB3'), star(178, 118, 6, '#4D8DFF'));
  if (pose === 'champ') fx.push(P('M77,30 L79,4 L92,17 L100,0 L108,17 L121,4 L123,30 Z', '#FFC83D'), R(77, 25, 46, 8, 3, '#E0A21A'), C(100, 12, 3, '#FF4D5E'), star(26, 70, 11, '#FFC83D'), star(176, 60, 9, '#FFC83D'), star(170, 132, 6, '#FF7EB3'));
  if (pose === 'fall') fx.push(P('M164,56 q7,11 0,16 q-7,-5 0,-16 z', '#7FC4FF'), P('M34,70 q5,8 0,12 q-5,-4 0,-12 z', '#7FC4FF'));
  if (pose === 'think') fx.push(C(154, 40, 4.5, '#C9BEF0'), C(167, 26, 6.5, '#C9BEF0'), C(184, 10, 9, '#C9BEF0'));
  if (pose === 'empty') fx.push(h('text', { x: 160, y: 58, fontSize: 36, fontWeight: 600, fill: '#9C6BFF', fontFamily: 'Nunito_700Bold' }, '?'));
  const armsFront = pose === 'happy' || pose === 'champ' || pose === 'think' || pose === 'climb';
  if (pose === 'climb') fx.push(C(40, 112, 3, '#FFFFFF', { opacity: 0.9 }), C(33, 120, 2, '#FFFFFF', { opacity: 0.8 }), C(172, 124, 2.5, '#FFFFFF', { opacity: 0.85 }));
  const bob = anim ? h('animateTransform', { attributeName: 'transform', type: 'translate', values: '0 0;0 -6;0 0;0 -6;0 0', keyTimes: '0;0.25;0.5;0.75;1', dur: '2.4s', repeatCount: 'indefinite', calcMode: 'spline', keySplines: '.45 0 .25 1;.45 0 .25 1;.45 0 .25 1;.45 0 .25 1' }) : null;
  const fig = G(pose === 'fall' ? { transform: 'rotate(-10 100 230)' } : {}, bob, ...body, ...(armsFront ? [] : arms), ...back, ...head, ...fr, ...(armsFront ? arms : []));
  out.push(fig, ...fx);
  const vb = crop === 'bust' ? '24 0 152 152' : '0 -4 200 244';
  return h('svg', { viewBox: vb, width: '100%', height: '100%' }, ...out);
  }

const DEF: AvatarCfg = { skin: 1, body: 'reg', hair: 'pony', hairColor: '#6B3E26', eyes: 'round', eyeColor: '#3B7BE0', top: 'hoodie', topColor: '#FFC83D', bottom: 'shorts', bottomColor: '#2E2A55', shoes: '#FF6A3D', chalk: '#3CC98A', hat: 'none', hatColor: '#FF4D5E', glasses: 'none', extra: 'none' };

export const Avatar = memo(function Avatar({ cfg, pose = 'normal', crop = 'full', bg, size = 100 }: { cfg?: Partial<AvatarCfg>; pose?: AvatarPose; crop?: 'full' | 'bust'; bg?: string; size?: number }) {
  const c = { ...DEF, ...(cfg || {}) } as AvatarCfg;
  const w = size, hgt = crop === 'bust' ? size : size * 1.22;
  return <Svg width={w} height={hgt} viewBox={crop === 'bust' ? '24 0 152 152' : '0 -4 200 244'}>{draw(c, pose, crop, bg).props.children}</Svg>;
});

export const AVATAR_OPTIONS = {
  skins: ['#FFE3CC', '#F7C9A3', '#E3A97C', '#B87A52', '#7E5236'],
  hairs: ['short', 'pony', 'bun', 'bob', 'curly', 'spiky'],
  hairColors: ['#2B2340', '#6B3E26', '#C2552E', '#E0A21A', '#9C6BFF', '#FF7EB3'],
  tops: ['hoodie', 'tee', 'tank', 'jacket'],
  topColors: ['#FFC83D', '#4D8DFF', '#3CC98A', '#FF4D5E', '#9C6BFF', '#FF8A3D', '#2A2346'],
  hats: ['none', 'headband', 'cap', 'beanie', 'leaf', 'catears', 'bearears'],
  bodies: ['slim', 'reg', 'round'],
};
