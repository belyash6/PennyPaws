import { useState } from 'react';
import { Platform, Switch, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { Button, IconButton, Screen } from '@/components/penny/UI';
import { useDesign } from '@/constants/design';
import { useTransactions } from '@/context/TransactionsContext';
import { requestBudgetAlerts, supportsBudgetAlerts } from '@/context/budgetAlerts';

const options = [
  ['budgetAlerts', 'Przekroczenie limitu'],
  ['nearLimit', 'Zbliżasz się do limitu (80%)'],
  ['reminder', 'Przypomnienie o wpisaniu wydatków'],
  ['summary', 'Podsumowanie miesiąca'],
] as const;

export default function SettingsScreen() {
  const { ui } = useDesign();
  const { preferences, setPreference } = useTransactions();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const minutes = preferences.reminderMinutes ?? 1200;
  const [draft, setDraft] = useState<string | null>(null);
  const time = String(Math.floor(minutes / 60)).padStart(2, '0') + ':' + String(minutes % 60).padStart(2, '0');
  async function saveTime() {
    if (!draft || !/^([01]\d|2[0-3]):[0-5]\d$/.test(draft)) {
      setError('Wpisz godzinę w formacie GG:MM.');
      return;
    }
    setBusy(true);
    try {
      const [hours, mins] = draft.split(':').map(Number);
      await setPreference('reminderMinutes', hours * 60 + mins);
      setDraft(null);
      setError('');
    } catch { setError('Nie udało się zapisać godziny.'); }
    finally { setBusy(false); }
  }
  async function change(name: typeof options[number][0], enabled: boolean) {
    setBusy(true);
    setError('');
    try {
      if (enabled && !(await requestBudgetAlerts())) {
        setError('Aby otrzymywać ostrzeżenia, zezwól na powiadomienia w ustawieniach telefonu.');
        return;
      }
      await setPreference(name, Number(enabled));
    } catch {
      setError('Nie udało się zmienić ustawienia. Spróbuj ponownie.');
    } finally {
      setBusy(false);
    }
  }
  return <Screen>
    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
      <IconButton name="arrow-back" label="Wróć" onPress={() => router.canGoBack() ? router.back() : router.replace('/')} />
      <Text style={ui.title}>Ustawienia</Text>
    </View>
    <View style={[ui.row, { minHeight: 56 }]}>
      <Text style={ui.body}>Tryb ciemny</Text>
      <Switch accessibilityLabel="Tryb ciemny" value={preferences.darkMode === 1} disabled={busy}
        onValueChange={async enabled => {
          setBusy(true);
          setError('');
          try { await setPreference('darkMode', Number(enabled)); }
          catch { setError('Nie udało się zapisać wyglądu.'); }
          finally { setBusy(false); }
        }} />
    </View>
    <Text style={[ui.heading, { marginTop: 24 }]}>Powiadomienia Penny</Text>
    {options.map(([name, label]) => <View key={name} style={[ui.row, { minHeight: 56, gap: 12 }]}>
      <Text style={[ui.body, { flex: 1 }]}>{label}</Text>
      <Switch accessibilityLabel={label} value={preferences[name] === 1}
        onValueChange={enabled => change(name, enabled)} disabled={busy || !supportsBudgetAlerts} />
    </View>)}
    {preferences.reminder === 1 && <>
      <Text style={ui.muted}>Godzina przypomnienia</Text>
      <TextInput accessibilityLabel="Godzina przypomnienia" style={[ui.body, { minHeight: 48 }]}
        value={draft ?? time} onChangeText={setDraft} placeholder="20:00" maxLength={5} editable={!busy} />
      {draft !== null && <Button label="Zapisz godzinę" onPress={saveTime} disabled={busy} />}
    </>}
    {Platform.OS === 'web' && <Text style={ui.muted}>Powiadomienia są dostępne w aplikacji na telefonie.</Text>}
    {!!error && <Text accessibilityRole="alert" style={ui.body}>{error}</Text>}
  </Screen>;
}
