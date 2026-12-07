import { useRef, useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, Icon, IconButton } from '@/components/penny/UI';
import { type Transaction, TransactionType, useTransactions } from '@/context/TransactionsContext';
import { useDesign, themedStyles } from '@/constants/design';

const categories = ['Jedzenie', 'Transport', 'Zakupy', 'Rachunki', 'Rozrywka', 'Zdrowie', 'Wynagrodzenie', 'Inne'];

export default function AddTransactionScreen() {
  const { ui } = useDesign();
  const styles = useStyles();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { transactions } = useTransactions();
  const original = transactions.find(item => String(item.id) === id);
  if (id !== undefined && !original) return <SafeAreaView style={styles.content}>
    <Text style={ui.heading}>Nie znaleziono transakcji.</Text>
    <Button label="Wróć do transakcji" onPress={() => router.replace('/transactions')} />
  </SafeAreaView>;
  return <TransactionForm key={id ?? 'new'} original={original} />;
}

function TransactionForm({ original }: { original?: Transaction }) {
  const { palette, ui } = useDesign();
  const styles = useStyles();
  const { addTransaction, updateTransaction } = useTransactions();
  const [type, setType] = useState<TransactionType>(original?.type ?? 'expense');
  const [amount, setAmount] = useState(() => original ? String(original.amountCents).padStart(3, '0').replace(/(\d{2})$/, ',$1') : '');
  const [category, setCategory] = useState(original?.category ?? 'Jedzenie');
  const [date, setDate] = useState(original?.date ?? new Date().toISOString().slice(0, 10));
  const [description, setDescription] = useState(original?.description ?? '');
  const [categoryOpen, setCategoryOpen] = useState(false);
  const [dateEditing, setDateEditing] = useState(false);
  const [error, setError] = useState('');
  const goBack = () => router.canGoBack() ? router.back() : router.replace('/');

  const busy = useRef(false);
  const [saving, setSaving] = useState(false);

  async function handleSave() {
    if (busy.current) return;
    const parts = /^(\d+)(?:[.,](\d{1,2}))?$/.exec(amount.trim());
    const amountCents = parts ? Number(parts[1] + (parts[2] ?? '').padEnd(2, '0')) : 0;
    if (!Number.isSafeInteger(amountCents) || amountCents <= 0) {
      setError('Podaj dodatnią kwotę z dokładnością do grosza.'); return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      setError('Wpisz datę w formacie RRRR-MM-DD.'); return;
    }
    const parsedDate = new Date(date + 'T12:00:00');
    if (Number.isNaN(parsedDate.getTime()) || parsedDate.toISOString().slice(0, 10) !== date) {
      setError('Sprawdź wpisaną datę.'); return;
    }
    busy.current = true;
    setSaving(true);
    setError('');
    try {
      const values = { amountCents, category, date, type, description: description.trim() };
      if (original) await updateTransaction({ ...values, id: original.id });
      else await addTransaction(values);
      goBack();
    } catch {
      setError('Nie udało się zapisać transakcji. Spróbuj ponownie.');
    } finally {
      busy.current = false;
      setSaving(false);
    }
  }
  const dateText = date === new Date().toISOString().slice(0, 10) ? 'Dzisiaj' : date;

  return <SafeAreaView style={styles.safe}>
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.header}><IconButton name="arrow-back" label="Wróć" onPress={goBack} /><Text style={ui.title}>{original ? 'Edytuj transakcję' : type === 'expense' ? 'Nowy wydatek' : 'Nowy przychód'}</Text></View>
        <View style={styles.types}>
          {(['expense', 'income'] as const).map(value => <Pressable key={value} accessibilityRole="tab" accessibilityState={{ selected: type === value }}
            style={[styles.type, type === value && styles.activeType]} onPress={() => { if (value === type) return; setType(value); setCategory(value === 'income' ? 'Wynagrodzenie' : 'Jedzenie'); }}>
            <Text style={[styles.typeText, type === value && styles.activeText]}>{value === 'expense' ? 'Wydatek' : 'Przychód'}</Text>
          </Pressable>)}
        </View>
        <View style={styles.amountSection}>
          <Text style={styles.label}>Kwota</Text>
          <View style={styles.amountRow}>
            <TextInput accessibilityLabel="Kwota" style={[styles.amount, ui.money]} value={amount} onChangeText={setAmount}
              placeholder="0,00" placeholderTextColor={palette.secondary} keyboardType="decimal-pad" selectionColor={palette.primary} />
            <Text style={styles.currency}>zł</Text>
          </View>
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel={'Kategoria: ' + category} onPress={() => setCategoryOpen(true)} style={styles.field}>
          <Text style={ui.body}>Kategoria</Text><View style={styles.fieldValue}><Text style={ui.body}>{category}</Text><Icon name="chevron-forward" size={19} /></View>
        </Pressable>
        <View style={styles.field}>
          <Text style={ui.body}>Data</Text>
          {dateEditing ? <TextInput autoFocus style={styles.dateInput} accessibilityLabel="Data, RRRR-MM-DD" value={date} onChangeText={setDate}
            onBlur={() => setDateEditing(false)} placeholder="RRRR-MM-DD" keyboardType="numbers-and-punctuation" autoCapitalize="none" /> :
            <Pressable accessibilityRole="button" accessibilityLabel="Edytuj datę" onPress={() => setDateEditing(true)} style={styles.fieldValue}>
              <Text style={ui.body}>{dateText}</Text><Icon name="calendar-outline" size={23} />
            </Pressable>}
        </View>
        <View style={styles.description}>
          <Text style={ui.muted}>Opis (opcjonalnie)</Text>
          <TextInput accessibilityLabel="Opis (opcjonalnie)" value={description} onChangeText={setDescription} style={styles.descriptionInput}
            placeholder="Za co była ta transakcja?" placeholderTextColor={palette.secondary} multiline selectionColor={palette.primary} />
        </View>
        {error ? <Text accessibilityRole="alert" accessibilityLiveRegion="polite" style={styles.error}>{error}</Text> : null}
        <View style={{ flex: 1, minHeight: 48 }} />
        <Button disabled={saving} label={saving ? 'Zapisywanie…' : original ? 'Zapisz zmiany' : type === 'expense' ? 'Zapisz wydatek' : 'Zapisz przychód'} onPress={handleSave} />
      </ScrollView>
    </KeyboardAvoidingView>
    <Modal visible={categoryOpen} transparent animationType="slide" onRequestClose={() => setCategoryOpen(false)}>
      <View style={styles.scrim}>
        <View style={styles.sheet} accessibilityViewIsModal>
          <View style={ui.row}><Text style={ui.heading}>Wybierz kategorię</Text><IconButton name="close" label="Zamknij kategorie" onPress={() => setCategoryOpen(false)} /></View>
          <ScrollView>
            {categories.map(item => <Pressable key={item} accessibilityRole="button" accessibilityState={{ selected: category === item }}
              style={styles.option} onPress={() => { setCategory(item); setCategoryOpen(false); }}>
              <Text style={[ui.body, category === item && styles.activeText]}>{item}</Text>
              {category === item && <Icon name="checkmark" color={palette.primary} />}
            </Pressable>)}
          </ScrollView>
        </View>
      </View>
    </Modal>
  </SafeAreaView>;
}
const useStyles = themedStyles(({ palette }) => StyleSheet.create({
  safe: { flex: 1, backgroundColor: palette.background }, flex: { flex: 1 },
  content: { flexGrow: 1, width: '100%', maxWidth: 560, alignSelf: 'center', paddingHorizontal: 24, paddingTop: 22, paddingBottom: 28 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 8, marginLeft: -12 },
  types: { flexDirection: 'row', marginTop: 30, borderBottomWidth: 1, borderBottomColor: palette.line },
  type: { flex: 1, minHeight: 54, alignItems: 'center', justifyContent: 'center', borderBottomWidth: 3, borderBottomColor: 'transparent' },
  activeType: { borderBottomColor: palette.primary },
  typeText: { fontSize: 16, color: palette.secondary }, activeText: { color: palette.primary, fontWeight: '700' },
  amountSection: { paddingTop: 30, paddingBottom: 30, borderBottomWidth: 1, borderBottomColor: palette.line },
  label: { color: palette.text, fontWeight: '600', fontSize: 16 },
  amountRow: { flexDirection: 'row', alignItems: 'center', marginTop: 8, gap: 8 },
  amount: { color: palette.text, fontWeight: '800', fontSize: 46, minWidth: 100, flexShrink: 1, paddingVertical: 8, letterSpacing: -1 },
  currency: { color: palette.text, fontSize: 32, fontWeight: '700' },
  field: { minHeight: 66, paddingVertical: 9, borderBottomWidth: 1, borderBottomColor: palette.line, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' },
  fieldValue: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 48 },
  dateInput: { color: palette.text, fontSize: 16, minHeight: 48, minWidth: 150, textAlign: 'right' },
  description: { borderBottomWidth: 1, borderBottomColor: palette.line, paddingTop: 18 },
  descriptionInput: { fontSize: 17, color: palette.text, minHeight: 52, paddingVertical: 12 },
  error: { color: palette.primary, marginTop: 14, fontSize: 14, lineHeight: 21 },
  scrim: { flex: 1, backgroundColor: '#32142D55', justifyContent: 'flex-end', alignItems: 'center' },
  sheet: { backgroundColor: palette.background, padding: 24, paddingBottom: 36, borderTopLeftRadius: 24, borderTopRightRadius: 24, width: '100%', maxWidth: 560, maxHeight: '80%' },
  option: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 54, borderBottomWidth: 1, borderBottomColor: palette.line },
}));
