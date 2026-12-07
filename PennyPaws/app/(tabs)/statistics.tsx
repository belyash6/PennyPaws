import { Budget, monthKey } from '@/components/penny/Budget';
import { useState } from 'react';
import { useTransactions } from '@/context/TransactionsContext';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, G } from 'react-native-svg';
import { IconButton, Screen } from '@/components/penny/UI';
import { money } from '@/components/penny/preview';
import { useDesign, themedStyles } from '@/constants/design';

const categoryColors: Record<string, string> = {
  Jedzenie: '#F766A0', Transport: '#00A2A5', Rozrywka: '#B899D3', Zakupy: '#D99945',
  Rachunki: '#729BD0', Zdrowie: '#76AC73', Wynagrodzenie: '#B77A77', Inne: '#A39B96',
};

export default function StatisticsScreen() {
  const { palette, ui } = useDesign();
  const styles = useStyles();
  const { transactions } = useTransactions();
  const [month, setMonth] = useState(() => {
    const today = new Date();
    return new Date(today.getFullYear(), today.getMonth(), 1);
  });
  function moveMonth(offset: number) {
    setMonth(current => new Date(current.getFullYear(), current.getMonth() + offset, 1));
  }
  const selectedMonth = monthKey(month);
  const totals = new Map<string, number>();
  let incomeCents = 0;
  let expenseCents = 0;
  for (const item of transactions) {
    if (item.date.slice(0, 7) !== selectedMonth) continue;
    if (item.type === 'income') incomeCents += item.amountCents;
    else {
      expenseCents += item.amountCents;
      totals.set(item.category, (totals.get(item.category) ?? 0) + item.amountCents);
    }
  }
  const balanceCents = incomeCents - expenseCents;
  const circumference = 2 * Math.PI * 58;
  let offset = 0;
  const categories = [];
  for (const [name, cents] of [...totals].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'pl'))) {
    const fraction = cents / expenseCents;
    const start = offset;
    offset += fraction * circumference;
    categories.push({ name, cents, fraction, start, color: categoryColors[name] ?? categoryColors.Inne });
  }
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
    <Text style={[ui.heading, { marginTop: 24 }]}>Wydatki według kategorii</Text>
    {categories.length === 0 ? <Text style={ui.muted}>Brak wydatków w tym miesiącu.</Text> :
    <View style={styles.chartSection}>
      <View>
        <Svg width={154} height={154} viewBox="0 0 154 154">
          <G transform="rotate(-90 77 77)">
          {categories.map(category => <Circle key={category.name} cx={77} cy={77} r={58} fill="none" stroke={category.color} strokeWidth={36}
              strokeDasharray={[category.fraction * circumference, circumference]} strokeDashoffset={-category.start} />)}
          </G>
        </Svg>
      </View>
      <View style={styles.legend}>
        {categories.map(category => <View key={category.name} style={styles.legendRow}>
          <View style={[styles.dot, { backgroundColor: category.color }]} />
          <Text style={styles.category}>{category.name} · {category.fraction.toLocaleString('pl-PL', { style: 'percent', maximumFractionDigits: 1 })}</Text>
          <Text style={[ui.muted, ui.money]}>{money(category.cents / 100)}</Text>
        </View>)}
      </View>
    </View>}
    <Budget key={selectedMonth} month={selectedMonth} spent={expenseCents} />
  </Screen>;
}
const useStyles = themedStyles(({ palette }) => StyleSheet.create({
  month: { marginTop: 8, marginBottom: 10 },
  summary: { paddingVertical: 18, flexWrap: 'wrap' },
  value: { fontSize: 18, fontWeight: '700', color: palette.text },
  chartSection: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: 22, paddingVertical: 42 },
  legend: { flexGrow: 1, minWidth: 160, gap: 12 },
  legendRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  dot: { width: 13, height: 13, borderRadius: 5 },
  category: { flex: 1, color: palette.text, fontSize: 14, fontWeight: '600' },
}));
