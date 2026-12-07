import { MonthPicker } from '@/components/penny/MonthPicker';
import { useState } from 'react';
import { Budget, monthKey } from '@/components/penny/Budget';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Button, IconButton, Screen, TransactionRow } from '@/components/penny/UI';
import { useTransactions } from '@/context/TransactionsContext';
import { money, useTransactionPresentation } from '@/components/penny/preview';
import { useDesign, themedStyles } from '@/constants/design';

function pennyMessage(spent: number, limit: number | undefined) {
  if (limit === undefined) return 'Ustaw limit na ten miesiąc, a pomogę Ci pilnować wydatków.';
  if (spent === 0) return 'W tym miesiącu nie masz jeszcze wydatków. Cały budżet jest do dyspozycji.';
  const remaining = limit - spent;
  if (remaining < 0) return 'Wydatki przekroczyły limit o ' + money(-remaining / 100) + '. Zerknij na ostatnie zakupy.';
  if (remaining === 0) return 'Cały budżet został wykorzystany. Kolejny wydatek przekroczy limit.';
  if (spent / limit >= 0.8) return 'Zbliżasz się do limitu. Na kolejne wydatki zostało ' + money(remaining / 100) + '.';
  return 'Mieścisz się w budżecie. Do wykorzystania masz jeszcze ' + money(remaining / 100) + '.';
}

export default function HomeScreen() {
  const { ui } = useDesign();
  const styles = useStyles();
  const { items } = useTransactionPresentation();
  const { budgets } = useTransactions();
  const current = monthKey(new Date());
  const [month, setMonth] = useState(current);
  const budgetMonth = month || current;
  const spent = items.reduce((sum, item) =>
    item.type === 'expense' && item.date.startsWith(budgetMonth) ? sum + item.amountCents : sum, 0);
  const monthItems = items.filter(item => item.date.startsWith(month));
  const recent = monthItems.slice(0, 3);
  return <Screen>
    <View style={ui.row}><Text style={ui.title}>PennyPaws</Text><IconButton name="settings-outline" label="Ustawienia" onPress={() => router.push('/settings')} /></View>
    <View style={ui.divider}>
      <MonthPicker month={month} setMonth={setMonth} />
    </View>
    {!month && <Text style={ui.muted}>Budżet za {new Date().toLocaleDateString('pl-PL', { month: 'long', year: 'numeric' })}</Text>}
    <Budget key={budgetMonth} month={budgetMonth} spent={spent} />
    <View style={styles.pennyRow}>
      <Image source={require('../../assets/images/penny.png')} style={styles.penny} resizeMode="contain" accessible={false} />
      <Text style={styles.message} accessibilityLiveRegion="polite">{pennyMessage(spent, budgets[budgetMonth])}</Text>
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
const useStyles = themedStyles(({ palette }) => StyleSheet.create({
  pennyRow: { flexDirection: 'row', alignItems: 'center', gap: 20, marginVertical: 16 },
  penny: { width: 100, height: 100 },
  message: { flex: 1, color: palette.text, fontSize: 16, lineHeight: 23, borderLeftWidth: 1, borderLeftColor: palette.line, paddingLeft: 20 },
  section: { marginTop: 12 },
  all: { minHeight: 48, justifyContent: 'center' },
  link: { color: palette.primary, fontWeight: '600', fontSize: 16 },
}));
