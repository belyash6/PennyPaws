import { createContext, useContext } from 'react';
import { StyleSheet } from 'react-native';

export const lightPalette = {
  background: '#FFFAF7', text: '#32142D', secondary: '#685D68',
  primary: '#C1225C', income: '#00878B', line: '#E6DDDC',
  subtle: '#F5EFED', white: '#FFFFFF', pink: '#F766A0',
  lilac: '#DFC2F4', grey: '#DDD7D1',
};

export const darkPalette: typeof lightPalette = {
  ...lightPalette,
  background: '#201C20', text: '#F6EFF2', secondary: '#C4B8BF',
  line: '#494047', subtle: '#312A30', income: '#72D9D3',
};

function createDesign(palette: typeof lightPalette) {
  const ui = StyleSheet.create({
    title: { fontSize: 28, fontWeight: '700', color: palette.text, letterSpacing: -0.8 },
    heading: { fontSize: 20, fontWeight: '700', color: palette.text, letterSpacing: -0.4 },
    body: { fontSize: 16, lineHeight: 23, color: palette.text },
    muted: { fontSize: 14, lineHeight: 21, color: palette.secondary },
    money: { fontVariant: ['tabular-nums'] },
    divider: { borderBottomWidth: 1, borderBottomColor: palette.line },
    row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  });
  return { palette, ui };
}

const designs = { light: createDesign(lightPalette), dark: createDesign(darkPalette) };
export const ModeContext = createContext<'light' | 'dark'>('light');

export function useDesign() {
  return designs[useContext(ModeContext)];
}

export function themedStyles<T>(create: (design: typeof designs.light) => T) {
  const styles = { light: create(designs.light), dark: create(designs.dark) };
  return function useStyles() {
    return styles[useContext(ModeContext)];
  };
}
