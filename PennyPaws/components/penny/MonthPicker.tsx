import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Icon, IconButton } from './UI';
import { useTransactions } from '@/context/TransactionsContext';
import { useDesign, themedStyles } from '@/constants/design';
import { monthKey } from './Budget';

function monthName(value: string) {
  return new Date(value + '-01T12:00:00').toLocaleDateString('pl-PL', { month: 'long', year: 'numeric' });
}

export function Option({ label, active, choose }: { label: string; active: boolean; choose: () => void }) {
  const { palette, ui } = useDesign();
  const styles = useStyles();
  return <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ selected: active }}
    style={styles.option} onPress={choose}>
    <Text style={ui.body}>{label}</Text>
    {active && <Icon name="checkmark" color={palette.primary} />}
  </Pressable>;
}

export function MonthPicker({ month, setMonth }: { month: string; setMonth: (value: string) => void }) {
  const { ui } = useDesign();
  const styles = useStyles();
  const [open, setOpen] = useState(false);
  const { transactions, budgets } = useTransactions();
  const months = [...new Set([monthKey(new Date()), ...Object.keys(budgets), ...transactions.map(item => item.date.slice(0, 7))])].sort().reverse();
  return <>
        <Pressable accessibilityRole="button" accessibilityLabel={month ? monthName(month) : 'Wszystkie miesiące'} style={styles.filter} onPress={() => setOpen(true)}>
          <Text style={ui.body}>{month ? monthName(month) : 'Wszystkie miesiące'}</Text><Icon name="chevron-down" size={18} />
        </Pressable>
    <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
      <View style={styles.scrim}><View style={[styles.dialog, { maxHeight: '85%' }]} accessibilityViewIsModal>
        <View style={ui.row}><Text style={ui.heading}>Miesiąc</Text>
          <IconButton name="close" label="Zamknij" onPress={() => setOpen(false)} /></View>
        <ScrollView>
          {['', ...months].map(value => <Option key={value}
            label={value ? monthName(value) : 'Wszystkie miesiące'} active={month === value}
            choose={() => { setMonth(value); setOpen(false); }} />)}
        </ScrollView>
      </View></View>
    </Modal>
  </>;
}

const useStyles = themedStyles(({ palette }) => StyleSheet.create({
  option: { minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  filter: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 8 },
  scrim: { flex: 1, backgroundColor: '#32142D55', alignItems: 'center', justifyContent: 'center', padding: 24 },
  dialog: { backgroundColor: palette.background, borderRadius: 20, padding: 24, width: '100%', maxWidth: 420 },
}));
