import { StyleSheet } from 'react-native';

// PennyPaws — approved V2. One shared palette for every screen.
export const palette = {
  background: '#FFFAF7', text: '#32142D', secondary: '#685D68',
  primary: '#C1225C', income: '#00878B', line: '#E6DDDC',
  subtle: '#F5EFED', white: '#FFFFFF', pink: '#F766A0',
  lilac: '#DFC2F4', grey: '#DDD7D1',
};

export const ui = StyleSheet.create({
  title: { fontSize: 28, fontWeight: '700', color: palette.text, letterSpacing: -0.8 },
  heading: { fontSize: 20, fontWeight: '700', color: palette.text, letterSpacing: -0.4 },
  body: { fontSize: 16, lineHeight: 23, color: palette.text },
  muted: { fontSize: 14, lineHeight: 21, color: palette.secondary },
  money: { fontVariant: ['tabular-nums'] },
  divider: { borderBottomWidth: 1, borderBottomColor: palette.line },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
});
