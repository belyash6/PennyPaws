import { MonthPicker } from '@/components/penny/MonthPicker';
import { useState } from 'react';
import { Budget, monthKey } from '@/components/penny/Budget';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Button, IconButton, Screen, TransactionRow } from '@/components/penny/UI';
import { useTransactionPresentation } from '@/components/penny/preview';
import { palette, ui } from '@/constants/design';

export default function HomeScreen() {
  const { items } = useTransactionPresentation();
  const current = monthKey(new Date());
  const [month, setMonth] = useState(current);
  const budgetMonth = month || current;
  const spent = items.reduce((sum, item) =>
    item.type === 'expense' && item.date.startsWith(budgetMonth) ? sum + item.amountCents : sum, 0);
  const monthItems = items.filter(item => item.date.startsWith(month));
  const recent = monthItems.slice(0, 3);
  return <Screen>
    <View style={ui.row}><Text style={ui.title}>PennyPaws</Text><IconButton name="settings-outline" label="Ustawienia — wkrótce" /></View>
    <View style={ui.divider}>
      <MonthPicker month={month} setMonth={setMonth} />
    </View>
    {!month && <Text style={ui.muted}>Budżet za {new Date().toLocaleDateString('pl-PL', { month: 'long', year: 'numeric' })}</Text>}
    <Budget key={budgetMonth} month={budgetMonth} spent={spent} />
    <View style={styles.pennyRow}>
      <Image source={require('../../assets/images/penny.png')} style={styles.penny} resizeMode="contain" accessible={false} />
      <Text style={styles.message}>Zapisuj wydatki, żeby śledzić swój budżet.</Text>
    </View>
    <Button label="Dodaj transakcję" icon="add" onPress={() => router.push('/add-transaction')} />
    <View style={[ui.row, styles.section]}>
      <Text style={ui.heading}>Ostatnie</Text>
      <Pressable accessibilityRole="link" onPress={() => router.push('/transactions')} style={styles.all}><Text style={styles.link}>Wszystkie</Text></Pressable>
    </View>
    {recent.map(item => <TransactionRow key={item.id} item={item} date />)}
    {recent.length === 0 && <Text style={ui.muted}>{month ? 'Brak transakcji w tym miesiącu.' : 'Brak transakcji.'}</Text>}
  </Screen>;
}
const styles = StyleSheet.create({
  pennyRow: { flexDirection: 'row', alignItems: 'center', gap: 20, marginVertical: 16 },
  penny: { width: 100, height: 100 },
  message: { flex: 1, color: palette.text, fontSize: 16, lineHeight: 23, borderLeftWidth: 1, borderLeftColor: palette.line, paddingLeft: 20 },
  section: { marginTop: 12 },
  all: { minHeight: 48, justifyContent: 'center' },
  link: { color: palette.primary, fontWeight: '600', fontSize: 16 },
});
