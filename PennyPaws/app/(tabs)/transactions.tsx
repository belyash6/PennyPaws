import { router } from 'expo-router';
import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { AddButton, Button, Icon, IconButton, Screen, TransactionRow } from '@/components/penny/UI';
import { dateLabel, money, useTransactionPresentation } from '@/components/penny/preview';
import { Transaction, useTransactions } from '@/context/TransactionsContext';
import { palette, ui } from '@/constants/design';

function monthName(value: string) {
  return new Date(value + '-01T12:00:00').toLocaleDateString('pl-PL', { month: 'long', year: 'numeric' });
}

function Option({ label, active, choose }: { label: string; active: boolean; choose: () => void }) {
  return <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ selected: active }}
    style={styles.option} onPress={choose}>
    <Text style={ui.body}>{label}</Text>
    {active && <Icon name="checkmark" color={palette.primary} />}
  </Pressable>;
}

export default function TransactionsScreen() {
  const { items } = useTransactionPresentation();
  const { deleteTransaction } = useTransactions();
  const [selected, setSelected] = useState<Transaction | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  function closeDialog() {
    if (deleting) return;
    setDeleteError('');
    setSelected(null);
  }
  async function confirmDelete() {
    if (!selected || deleting) return;
    setDeleting(true);
    setDeleteError('');
    try {
      await deleteTransaction(selected.id);
      setSelected(null);
    } catch {
      setDeleteError('Nie udało się usunąć transakcji. Spróbuj ponownie.');
    } finally {
      setDeleting(false);
    }
  }
  const [query, setQuery] = useState('');
  const [month, setMonth] = useState('');
  const [category, setCategory] = useState('');
  const [type, setType] = useState<Transaction['type'] | ''>('');
  const [oldestFirst, setOldestFirst] = useState(false);
  const [panel, setPanel] = useState<'month' | 'filters' | null>(null);
  const months = [...new Set(items.map(item => item.date.slice(0, 7)))].sort().reverse();
  const categories = [...new Set(items.map(item => item.category))].sort((a, b) => a.localeCompare(b, 'pl'));
  const search = query.trim().toLocaleLowerCase('pl');
  const visible = items.filter(item =>
    (!month || item.date.startsWith(month)) && (!category || item.category === category) &&
    (!type || item.type === type) &&
    [item.description, item.category].some(value => value.toLocaleLowerCase('pl').includes(search))
  );
  if (oldestFirst) visible.reverse();
  function reset() {
    setQuery('');
    setMonth('');
    setCategory('');
    setType('');
    setOldestFirst(false);
  }
  const filterCount = Number(Boolean(category)) + Number(Boolean(type));
  const groups = visible.reduce<Record<string, Transaction[]>>((result, item) => {
    (result[item.date] ??= []).push(item);
    return result;
  }, {});
  return <>
    <Screen contentStyle={{ paddingBottom: 20 }}>
      <Text style={ui.title}>Transakcje</Text>
      <View style={styles.search}>
        <Icon name="search-outline" size={22} />
        <TextInput accessibilityLabel="Szukaj transakcji" placeholder="Szukaj transakcji" value={query}
          onChangeText={setQuery} style={[ui.body, { flex: 1 }]} returnKeyType="search" />
        {!!query && <IconButton name="close" label="Wyczyść wyszukiwanie" onPress={() => setQuery('')} />}
      </View>
      <View style={[ui.row, ui.divider, styles.toolbar]}>
        <Pressable accessibilityRole="button" accessibilityLabel={month ? monthName(month) : 'Wszystkie miesiące'} style={styles.filter} onPress={() => setPanel('month')}>
          <Text style={ui.body}>{month ? monthName(month) : 'Wszystkie miesiące'}</Text><Icon name="chevron-down" size={18} />
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="Filtry" style={styles.filter} onPress={() => setPanel('filters')}>
          <Icon name="filter-outline" size={21} /><Text style={ui.body}>{filterCount ? 'Filtry (' + filterCount + ')' : 'Filtry'}</Text>
        </Pressable>
      </View>
      {visible.length === 0 && items.length > 0 && <View style={{ paddingVertical: 24 }}>
        <Text style={ui.heading}>Brak wyników</Text>
        <Option label="Wyczyść wyszukiwanie i filtry" active={false} choose={reset} />
      </View>}
      {Object.entries(groups).map(([date, transactions]) => <View key={date} style={styles.group}>
        <Text style={styles.date}>{dateLabel(date)}</Text>
        {transactions.map(item => (
          <TransactionRow key={item.id} item={item} onPress={() => setSelected(item)} />
        ))}
      </View>)}
      {items.length === 0 && <View style={{ paddingVertical: 32 }}>
        <Text style={ui.heading}>Brak transakcji</Text>
        <Text style={ui.muted}>Dodaj pierwszą transakcję przyciskiem +.</Text>
      </View>}
      <View style={{ flex: 1, minHeight: 28 }} />
      <AddButton />
    </Screen>
    <Modal visible={panel !== null} transparent animationType="fade" onRequestClose={() => setPanel(null)}>
      <View style={styles.scrim}><View style={[styles.dialog, { maxHeight: '85%' }]} accessibilityViewIsModal>
        <View style={ui.row}><Text style={ui.heading}>{panel === 'month' ? 'Miesiąc' : 'Filtry'}</Text>
          <IconButton name="close" label="Zamknij" onPress={() => setPanel(null)} /></View>
        <ScrollView>
          {panel === 'month' ? ['', ...months].map(value => <Option key={value}
            label={value ? monthName(value) : 'Wszystkie miesiące'} active={month === value}
            choose={() => { setMonth(value); setPanel(null); }} />) : <>
            <Text style={styles.section}>Typ transakcji</Text>
            {(['', 'expense', 'income'] as const).map(value => <Option key={value}
              label={{ '': 'Wszystkie typy', expense: 'Wydatki', income: 'Przychody' }[value]}
              active={type === value} choose={() => setType(value)} />)}
            <Text style={styles.section}>Kategoria</Text>
            {['', ...categories].map(value => <Option key={value} label={value || 'Wszystkie kategorie'}
              active={category === value} choose={() => setCategory(value)} />)}
            <Text style={styles.section}>Kolejność</Text>
            <Option label="Od najnowszych" active={!oldestFirst} choose={() => setOldestFirst(false)} />
            <Option label="Od najstarszych" active={oldestFirst} choose={() => setOldestFirst(true)} />
          </>}
        </ScrollView>
        {panel === 'filters' && <Button label="Pokaż wyniki" onPress={() => setPanel(null)} />}
      </View></View>
    </Modal>
    <Modal visible={!!selected} transparent animationType="fade" onRequestClose={closeDialog}>
      <View style={styles.scrim}>
        <View style={styles.dialog} accessibilityViewIsModal>
          <View style={ui.row}><Text style={ui.heading}>Transakcja</Text><IconButton name="close" label="Zamknij" onPress={closeDialog} /></View>
          <Text style={ui.body}>{selected?.description || selected?.category}</Text>
          <Text style={[ui.muted, styles.detail]}>{selected?.date} · {money((selected?.amountCents ?? 0) / 100)}</Text>
          <Button label="Edytuj transakcję" disabled={deleting} onPress={() => {
            if (!selected) return;
            closeDialog();
            router.push({ pathname: '/add-transaction', params: { id: selected.id } });
          }} />
          {deleteError ? <Text accessibilityRole="alert">{deleteError}</Text> : null}
          <View style={{ marginTop: 12 }}><Button disabled={deleting} label={deleting ? 'Usuwanie…' : 'Usuń transakcję'} onPress={confirmDelete} /></View>
          <Pressable style={styles.cancel} accessibilityRole="button" onPress={closeDialog}><Text style={ui.body}>Zachowaj</Text></Pressable>
        </View>
      </View>
    </Modal>
  </>;
}
const styles = StyleSheet.create({
  option: { minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  section: { ...ui.heading, marginTop: 16 },
  search: { backgroundColor: palette.subtle, borderRadius: 24, minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, marginTop: 26, marginBottom: 10 },
  toolbar: { marginBottom: 14, flexWrap: 'wrap', gap: 4, paddingBottom: 8 },
  filter: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 8 },
  group: { marginTop: 16 },
  date: { fontSize: 14, fontWeight: '500', color: palette.secondary, marginBottom: 4 },
  scrim: { flex: 1, backgroundColor: '#32142D55', alignItems: 'center', justifyContent: 'center', padding: 24 },
  dialog: { backgroundColor: palette.background, borderRadius: 20, padding: 24, width: '100%', maxWidth: 420 },
  detail: { marginTop: 8, marginBottom: 24 },
  cancel: { minHeight: 48, marginTop: 12, alignItems: 'center', justifyContent: 'center' },
});
