import { StyleSheet } from 'react-native';

// ---- Colour theme (Maroon only). To add more themes, add more entries to THEMES.
export const DEFAULT_THEME = 'maroon';
export const THEMES = {
  maroon: {
    label: 'Maroon',
    orange: '#C0264B',      // main colour: top bars, buttons, selected chips
    orangeDark: '#9F1239',  // darker shade: gradient button, accents
    bg: '#FFF5F7',          // screen background
    card: '#FFFFFF',        // card background
    border: '#F4D3DB',      // card borders
    brown: '#6B0F2B',       // headings / dark text
    text: '#4A1A28',        // normal text
    muted: '#A07080',       // small grey text
    chip: '#FBE3E8',        // unselected chips
    soft: '#FFEEF1',        // input box background
    soft2: '#F9D5DD',       // icon circles, light tints
    hint: '#C09AA5',        // placeholder text
    menu: '#F28BA3',        // side menu background
    gradient: ['#E11D48', '#FBBF24', '#7F1D1D'], // intro and language screen background
  },
};

// Semantic colours (same in every theme): SOS, success, info, warning
const FIXED = { red: '#DC2626', green: '#10B981', blue: '#3B82F6', amber: '#F59E0B', gold: '#FBBF24' };

export const colors = { ...FIXED };
export let themeName = DEFAULT_THEME;
let version = 0;

export function applyTheme(name) {
  const t = THEMES[name] ? name : DEFAULT_THEME; // unknown/old saved theme falls back to maroon
  Object.assign(colors, FIXED, THEMES[t]);
  themeName = t;
  version += 1;
  return t;
}
applyTheme(DEFAULT_THEME);

// StyleSheet that is rebuilt whenever the theme changes
export const makeStyles = (factory) => {
  let v = -1;
  let cache = {};
  return new Proxy({}, {
    get: (_, k) => {
      if (v !== version) { cache = StyleSheet.create(factory()); v = version; }
      return cache[k];
    },
  });
};

export const shadow = { shadowColor: '#000', shadowOpacity: 0.12, shadowRadius: 8, shadowOffset: { width: 0, height: 3 }, elevation: 3 };