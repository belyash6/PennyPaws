import { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { AddButton, Button, Icon, IconButton, Month, Screen, TransactionRow } from '@/components/penny/UI';
import { dateLabel, money, useTransactionPresentation } from '@/components/penny/preview';
import { Transaction, useTransactions } from '@/context/TransactionsContext';
import { palette, ui } from '@/constants/design';

export default function TransactionsScreen() {
  const { items, month } = useTransactionPresentation();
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
  const groups = items.reduce<Record<string, Transaction[]>>((result, item) => {
    (result[item.date] ??= []).push(item);
    return result;
  }, {});
  return <>
    <Screen contentStyle={{ paddingBottom: 20 }}>
      <Text style={ui.title}>Transakcje</Text>
      <View style={styles.search} accessibilityLabel="Szukaj transakcji — wkrótce">
        <Icon name="search-outline" size={22} /><Text style={ui.muted}>Szukaj transakcji</Text>
      </View>
      <View style={[ui.row, ui.divider, styles.toolbar]}>
        <Month label={month} />
        <View style={styles.filter} accessibilityLabel="Filtry — wkrótce"><Icon name="filter-outline" size={21} /><Text style={ui.body}>Filtry</Text></View>
      </View>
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
    <Modal visible={!!selected} transparent animationType="fade" onRequestClose={closeDialog}>
      <View style={styles.scrim}>
        <View style={styles.dialog} accessibilityViewIsModal>
          <View style={ui.row}><Text style={ui.heading}>Usunąć transakcję?</Text><IconButton name="close" label="Zamknij" onPress={closeDialog} /></View>
          <Text style={ui.body}>{selected?.description || selected?.category}</Text>
          <Text style={[ui.muted, styles.detail]}>{selected?.date} · {money((selected?.amountCents ?? 0) / 100)}</Text>
          {deleteError ? <Text accessibilityRole="alert">{deleteError}</Text> : null}
          <Button disabled={deleting} label={deleting ? 'Usuwanie…' : 'Usuń transakcję'} onPress={confirmDelete} />
          <Pressable style={styles.cancel} accessibilityRole="button" onPress={closeDialog}><Text style={ui.body}>Zachowaj</Text></Pressable>
        </View>
      </View>
    </Modal>
  </>;
}
const styles = StyleSheet.create({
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
