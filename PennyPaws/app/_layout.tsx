import { useFonts } from 'expo-font';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect } from 'react';
import 'react-native-reanimated';
import { TransactionsProvider, useTransactions } from '@/context/TransactionsContext';
import { ModeContext, lightPalette, darkPalette } from '@/constants/design';

export { ErrorBoundary } from 'expo-router';
export const unstable_settings = { initialRouteName: '(tabs)' };
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, error] = useFonts({ ...Ionicons.font, SpaceMono: require('../assets/fonts/SpaceMono-Regular.ttf') });
  useEffect(() => { if (error) throw error; }, [error]);
  useEffect(() => { if (loaded) SplashScreen.hideAsync(); }, [loaded]);
  if (!loaded) return null;
  return <TransactionsProvider><Navigation /></TransactionsProvider>;
}

function Navigation() {
  const { preferences } = useTransactions();
  const dark = preferences.darkMode === 1;
  const palette = dark ? darkPalette : lightPalette;
  const theme = dark ? DarkTheme : DefaultTheme;
  return <ModeContext.Provider value={dark ? 'dark' : 'light'}>
    <ThemeProvider value={{ ...theme, colors: { ...theme.colors, background: palette.background, card: palette.background, text: palette.text, primary: palette.primary, border: palette.line } }}>
      <StatusBar style={dark ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: palette.background } }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="add-transaction" />
        <Stack.Screen name="modal" options={{ presentation: 'modal' }} />
      </Stack>
    </ThemeProvider>
  </ModeContext.Provider>;
}
