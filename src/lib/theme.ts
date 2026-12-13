import { useColorScheme } from 'react-native';
import { useApp } from './store';

/** Kineo brand book v1 palette. */
export const Brand = {
  blue: '#2265C2',   // Kineo Blue — primary
  sun: '#FFC431',    // Spark Yellow — secondary
  navy: '#083A77',   // Deep Navy — accent
  earth: '#8B5E3C',  // Earth Brown — support (wordmark dot, small accents)
  white: '#FFFFFF',
  iconBg: '#1555A8', // app-icon / fox-pattern blue
} as const;
export const palette = { blue: Brand.blue, yellow: Brand.sun, navy: Brand.navy, earth: Brand.earth, white: Brand.white, red: '#D64545' };

export type Colors = {
  bg: string; card: string; card2: string; ink: string; ink2: string; line: string;
  pri: string; brand: string; link: string; sun: string; red: string; nav: string;
  stripe: string; glow: string; overlay: string;
  stFlash: string; stSent: string; stProject: string; stInk: string;
  appleBg: string; appleFg: string;
};

const light: Colors = {
  bg: '#F6F9FD', card: '#FFFFFF', card2: '#EAF1FA', ink: '#0B1B33', ink2: '#5A6B85', line: '#DCE5F2',
  pri: '#2265C2', brand: '#2265C2', link: '#2265C2', sun: '#FFC431', red: '#D64545', nav: '#083A77',
  stripe: '#DCE5F2', glow: 'rgba(34,101,194,0.06)', overlay: 'rgba(8,20,40,0.55)',
  stFlash: '#FFE08A', stSent: '#CFE3FA', stProject: '#E8EEF6', stInk: '#0B1B33',
  appleBg: '#0E1018', appleFg: '#FFFFFF',
};

const dark: Colors = {
  bg: '#071428', card: '#0E2140', card2: '#15305A', ink: '#F1F6FD', ink2: '#9FB3CF', line: '#1D3963',
  pri: '#2A7AD1', brand: '#FFFFFF', link: '#8EC3FF', sun: '#FFC431', red: '#E06666', nav: '#083A77',
  stripe: '#15305A', glow: 'rgba(255,196,49,0.06)', overlay: 'rgba(2,8,18,0.66)',
  stFlash: '#FFE08A', stSent: '#CFE3FA', stProject: '#B9C6D8', stInk: '#0B1B33',
  appleBg: '#FFFFFF', appleFg: '#0E1018',
};

/** Dark is the default theme. 'system' follows the OS. */
export function useTheme(): { c: Colors; dark: boolean } {
  const mode = useApp((s) => s.settings.theme);
  const sys = useColorScheme();
  const isDark = mode === 'dark' || (mode === 'system' && sys !== 'light');
  return { c: isDark ? dark : light, dark: isDark };
}

export const radius = { card: 16, input: 12, button: 14, pill: 999, sheet: 20 };
export const ease = [0.2, 0.8, 0.2, 1] as const;

/* ---------- Typography ----------
 * React Native cannot fall back per glyph, so pick the family by language:
 * Brand font is Nunito (rounded). Thai UI -> Mitr (rounded Thai companion; has Latin too),
 * one step lighter than the requested weight because Mitr runs heavy. English UI -> Nunito.
 * Brand/number text can force Nunito with `brand`.
 */
export type Weight = 400 | 500 | 600 | 700 | 800 | 900;
const NUNITO: Record<Weight, string> = {
  400: 'Nunito_400Regular', 500: 'Nunito_600SemiBold', 600: 'Nunito_600SemiBold',
  700: 'Nunito_700Bold', 800: 'Nunito_800ExtraBold', 900: 'Nunito_900Black',
};
const MITR: Record<Weight, string> = {
  400: 'Mitr_300Light', 500: 'Mitr_400Regular', 600: 'Mitr_500Medium',
  700: 'Mitr_500Medium', 800: 'Mitr_600SemiBold', 900: 'Mitr_600SemiBold',
};
export function fontFamily(weight: Weight, lang: 'th' | 'en', brand = false) {
  return brand || lang === 'en' ? NUNITO[weight] : MITR[weight];
}

/* ---------- Domain colours ---------- */
export const HOLD: Record<string, string> = {
  yellow: '#FFC83D', green: '#3CC98A', blue: '#4D8DFF', red: '#FF4D5E', purple: '#9C6BFF',
  pink: '#FF7EB3', orange: '#FF8A3D', black: '#2A2346', white: '#F4EEE6',
};
export const HOLD_KEYS = Object.keys(HOLD);
