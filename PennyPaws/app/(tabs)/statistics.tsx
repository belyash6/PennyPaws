import { useState } from 'react';
import { useTransactions } from '@/context/TransactionsContext';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, G } from 'react-native-svg';
import { ExampleNote, IconButton, Screen } from '@/components/penny/UI';
import { money, preview } from '@/components/penny/preview';
import { palette, ui } from '@/constants/design';

export default function StatisticsScreen() {
  const { transactions } = useTransactions();
  const [month, setMonth] = useState(() => {
    const today = new Date();
    return new Date(today.getFullYear(), today.getMonth(), 1);
  });
  function moveMonth(offset: number) {
    setMonth(current => new Date(current.getFullYear(), current.getMonth() + offset, 1));
  }
  const monthKey = month.getFullYear() + '-' + String(month.getMonth() + 1).padStart(2, '0');
  let incomeCents = 0;
  let expenseCents = 0;
  for (const item of transactions) {
    if (item.date.slice(0, 7) !== monthKey) continue;
    if (item.type === 'income') incomeCents += item.amountCents;
    else expenseCents += item.amountCents;
  }
  const balanceCents = incomeCents - expenseCents;
  const circumference = 2 * Math.PI * 58;
  return <Screen>
    <Text style={ui.title}>Statystyki</Text>
    <View style={[ui.row, ui.divider, styles.month]}>
      <IconButton name="chevron-back" label="Poprzedni miesiąc" onPress={() => moveMonth(-1)} />
      <Text style={ui.body}>{month.toLocaleDateString('pl-PL', { month: 'long', year: 'numeric' })}</Text>
      <IconButton name="chevron-forward" label="Następny miesiąc" onPress={() => moveMonth(1)} />
    </View>
    {[
      { label: 'Przychody', value: money(incomeCents / 100), positive: true },
      { label: 'Wydatki', value: money(expenseCents / 100), positive: false },
      { label: 'Saldo miesiąca', value: (balanceCents > 0 ? '+' : '') + money(balanceCents / 100), positive: balanceCents > 0 },
    ].map(row => <View key={row.label} style={[ui.row, ui.divider, styles.summary]}>
      <Text style={ui.body}>{row.label}</Text>
      <Text style={[styles.value, ui.money, row.positive && { color: palette.income }]}>{row.value}</Text>
    </View>)}
    <ExampleNote text="Przykładowy wykres wydatków" />
    <View style={styles.chartSection}>
      <View accessible accessibilityLabel="Przykładowe wydatki: Jedzenie 50%, Transport 20%, Rozrywka 20%, Inne 10%">
        <Svg width={154} height={154} viewBox="0 0 154 154">
          <G transform="rotate(-90 77 77)">
          {preview.categories.map((category, index) => {
            const start = preview.categories.slice(0, index).reduce((sum, item) => sum + item.fraction, 0) * circumference;
            return <Circle key={category.name} cx={77} cy={77} r={58} fill="none" stroke={category.color} strokeWidth={36}
              strokeDasharray={[category.fraction * circumference, circumference]} strokeDashoffset={-start} />;
          })}
          </G>
        </Svg>
      </View>
      <View style={styles.legend}>
        {preview.categories.map(category => <View key={category.name} style={styles.legendRow}>
          <View style={[styles.dot, { backgroundColor: category.color }]} />
          <Text style={styles.category}>{category.name}</Text>
          <Text style={[ui.muted, ui.money]}>{money(category.amount, 0)}</Text>
        </View>)}
      </View>
    </View>
    <View style={[ui.row, styles.budget]}>
      <View><Text style={ui.body}>Przykładowy limit miesięczny</Text><Text style={[styles.limit, ui.money]}>{money(preview.limit, 0)}</Text></View>
      <Text style={styles.change} accessibilityLabel="Zmień limit — wkrótce">Zmień</Text>
    </View>
  </Screen>;
}
const styles = StyleSheet.create({
  month: { marginTop: 8, marginBottom: 10 },
  summary: { paddingVertical: 18, flexWrap: 'wrap' },
  value: { fontSize: 18, fontWeight: '700', color: palette.text },
  chartSection: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: 22, paddingVertical: 42 },
  legend: { flexGrow: 1, minWidth: 160, gap: 12 },
  legendRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  dot: { width: 13, height: 13, borderRadius: 5 },
  category: { flex: 1, color: palette.text, fontSize: 14, fontWeight: '600' },
  budget: { borderTopWidth: 1, borderTopColor: palette.line, paddingTop: 24 },
  limit: { fontSize: 22, color: palette.text, fontWeight: '700', marginTop: 3 },
  change: { color: palette.primary, fontSize: 16, fontWeight: '600', paddingVertical: 14 },
});
