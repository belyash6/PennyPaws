import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Button, ExampleNote, IconButton, Month, Screen, TransactionRow } from '@/components/penny/UI';
import { money, preview, useTransactionPresentation } from '@/components/penny/preview';
import { palette, ui } from '@/constants/design';

export default function HomeScreen() {
  const { items, month } = useTransactionPresentation();
  const recent = items.slice(0, 3);
  return <Screen>
    <View style={ui.row}><Text style={ui.title}>PennyPaws</Text><IconButton name="settings-outline" label="Ustawienia — wkrótce" /></View>
    <View style={ui.divider}><Month label={month} /></View>
    <View style={styles.budget}>
      <Text style={ui.heading}>Zostało w budżecie</Text>
      <Text style={[styles.balance, ui.money]}>{money(preview.remaining)}</Text>
      <Text style={styles.limit}>z limitu {money(preview.limit, 0)}</Text>
      <ExampleNote text="Przykładowy budżet" />
    </View>
    <View style={styles.pennyRow}>
      <Image source={require('../../assets/images/penny.png')} style={styles.penny} resizeMode="contain" accessible={false} />
      <Text style={styles.message}>Masz jeszcze 560 zł. Wydawaj z głową!</Text>
    </View>
    <Button label="Dodaj transakcję" icon="add" onPress={() => router.push('/add-transaction')} />
    <View style={[ui.row, styles.section]}>
      <Text style={ui.heading}>Ostatnie</Text>
      <Pressable accessibilityRole="link" onPress={() => router.push('/transactions')} style={styles.all}><Text style={styles.link}>Wszystkie</Text></Pressable>
    </View>
    {recent.map(item => <TransactionRow key={item.id} item={item} date />)}
    {recent.length === 0 && <Text style={ui.muted}>Nie masz jeszcze transakcji. Dodaj pierwszą powyżej.</Text>}
  </Screen>;
}
const styles = StyleSheet.create({
  budget: { marginTop: 24 },
  balance: { color: palette.text, fontSize: 46, fontWeight: '800', letterSpacing: -1.8, marginTop: 6, flexShrink: 1 },
  limit: { color: palette.secondary, fontSize: 16, marginTop: 2, marginBottom: 6 },
  pennyRow: { flexDirection: 'row', alignItems: 'center', gap: 20, marginVertical: 16 },
  penny: { width: 100, height: 100 },
  message: { flex: 1, color: palette.text, fontSize: 16, lineHeight: 23, borderLeftWidth: 1, borderLeftColor: palette.line, paddingLeft: 20 },
  section: { marginTop: 12 },
  all: { minHeight: 48, justifyContent: 'center' },
  link: { color: palette.primary, fontWeight: '600', fontSize: 16 },
});
