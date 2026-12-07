import { useState } from 'react';
import { Pressable, Text, TextInput, View, StyleSheet } from 'react-native';
import { useTransactions } from '@/context/TransactionsContext';
import { useDesign, themedStyles } from '@/constants/design';
import { Button } from './UI';
import { money } from './preview';

export function monthKey(date: Date) {
  return date.getFullYear() + '-' + String(date.getMonth() + 1).padStart(2, '0');
}

export function Budget({ month, spent }: { month: string; spent: number }) {
  const { ui } = useDesign();
  const styles = useStyles();
  const { budgets, saveBudget } = useTransactions();
  const limit = budgets[month];
  const [draft, setDraft] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function save() {
    if (saving || draft === null) return;
    const parts = /^(\d+)(?:[.,](\d{1,2}))?$/.exec(draft.trim());
    const cents = parts ? Number(parts[1] + (parts[2] ?? '').padEnd(2, '0')) : 0;
    if (!Number.isSafeInteger(cents) || cents <= 0) {
      setError('Podaj dodatni limit z dokładnością do grosza.');
      return;
    }
    setSaving(true);
    try {
      await saveBudget(month, cents);
      setDraft(null);
    } catch {
      setError('Nie udało się zapisać limitu. Spróbuj ponownie.');
    } finally {
      setSaving(false);
    }
  }

  return <View style={styles.section}>
    <View style={[ui.row, { flexWrap: 'wrap' }]}>
      <Text style={ui.heading}>Budżet miesięczny</Text>
      {limit !== undefined && draft === null && <Pressable accessibilityRole="button" style={styles.action}
        onPress={() => {
          setError('');
          setDraft(String(limit).padStart(3, '0').replace(/(\d{2})$/, ',$1'));
        }}>
        <Text style={ui.muted}>Zmień limit</Text>
      </Pressable>}
    </View>
    {limit !== undefined && <>
      <Text style={[ui.money, styles.amount]}>{money((limit - spent) / 100)}</Text>
      <Text style={ui.body} accessibilityLiveRegion="polite">{spent > limit ? 'Ponad limit' : 'Pozostało w budżecie'}</Text>
      <Text style={ui.muted}>Wydano {money(spent / 100)} z {money(limit / 100)} ({(spent * 100 / limit).toLocaleString('pl-PL', { maximumFractionDigits: 1 })}%)</Text>
    </>}
    {limit === undefined && draft === null && <Button label="Ustaw limit" onPress={() => {
      setError('');
      setDraft('');
    }} />}
    {draft !== null && <>
      <TextInput autoFocus accessibilityLabel="Limit w złotych" placeholder="Limit w złotych"
        style={styles.input} keyboardType="decimal-pad" value={draft} onChangeText={setDraft} editable={!saving} />
      {!!error && <Text accessibilityRole="alert" style={ui.body}>{error}</Text>}
      <Pressable accessibilityRole="button" style={styles.action} onPress={save} disabled={saving}>
        <Text style={ui.body}>Zapisz limit</Text>
      </Pressable>
      <Button label="Anuluj" onPress={() => setDraft(null)} disabled={saving} />
    </>}
  </View>;
}

const useStyles = themedStyles(({ palette, ui }) => StyleSheet.create({
  action: { minHeight: 48, alignItems: 'center', justifyContent: 'center' },
  section: { marginTop: 20, gap: 8 },
  amount: { fontSize: 32, color: palette.text, fontWeight: '700' },
  input: { ...ui.body, minHeight: 48, borderBottomWidth: 1, borderColor: palette.line },
}));
