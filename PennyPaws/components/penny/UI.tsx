import { ComponentProps, ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, ViewStyle } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useDesign, themedStyles } from '@/constants/design';
import { Transaction } from '@/context/TransactionsContext';
import { dateLabel, money } from './preview';

export type IconName = ComponentProps<typeof Ionicons>['name'];

export function Icon({ name, size = 23, color }: { name: IconName; size?: number; color?: ComponentProps<typeof Ionicons>['color'] | null }) {
  const { palette } = useDesign();
  return <Ionicons name={name} size={size} color={color ?? palette.text} />;
}

export function Screen({ children, bottom = false, contentStyle }: { children: ReactNode; bottom?: boolean; contentStyle?: ViewStyle }) {
  const styles = useStyles();
  return <SafeAreaView edges={bottom ? ['top', 'left', 'right', 'bottom'] : ['top', 'left', 'right']} style={styles.safe}>
    <ScrollView style={styles.scroll} contentContainerStyle={[styles.content, contentStyle]} keyboardShouldPersistTaps="handled">
      {children}
    </ScrollView>
  </SafeAreaView>;
}

export function IconButton({ name, label, onPress }: { name: IconName; label: string; onPress?: () => void }) {
  const styles = useStyles();
  return <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled: !onPress }}
    disabled={!onPress} onPress={onPress} style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}>
    <Icon name={name} />
  </Pressable>;
}

export function Month({ label }: { label: string }) {
  const { ui } = useDesign();
  const styles = useStyles();
  return <View style={styles.month} accessibilityLabel={`${label}, wybór miesiąca niedostępny`}>
    <Text style={ui.body}>{label}</Text><Icon name="chevron-down" size={18} />
  </View>;
}

export function ExampleNote({ text = 'Dane przykładowe' }: { text?: string }) {
  const styles = useStyles();
  return <Text style={styles.example}>{text}</Text>;
}

export function Button({ label, onPress, icon, disabled }: { label: string; onPress: () => void; icon?: IconName; disabled?: boolean }) {
  const { palette } = useDesign();
  const styles = useStyles();
  return <Pressable accessibilityRole="button" disabled={disabled} onPress={onPress} style={({ pressed }) => [styles.button, pressed && styles.pressed]}>
    {icon ? <Icon name={icon} color={palette.white} size={24} /> : null}
    <Text style={styles.buttonText}>{label}</Text>
  </Pressable>;
}

export function AddButton() {
  const { palette } = useDesign();
  const styles = useStyles();
  return <Pressable accessibilityRole="button" accessibilityLabel="Dodaj transakcję" onPress={() => router.push('/add-transaction')}
    style={({ pressed }) => [styles.fab, pressed && styles.pressed]}>
    <Icon name="add" size={34} color={palette.white} />
  </Pressable>;
}

export function TransactionRow({ item, date = false, onPress }: {
  item: Transaction; date?: boolean; onPress?: () => void;
}) {
  const { palette, ui } = useDesign();
  const styles = useStyles();
  return <Pressable disabled={!onPress} onPress={onPress} accessibilityRole={onPress ? 'button' : undefined}
    accessibilityLabel={`${item.description || item.category}, ${item.category}, ${item.type === 'income' ? 'przychód' : 'wydatek'} ${money(item.amountCents / 100)}, ${item.date}`}
    style={({ pressed }) => [styles.transaction, pressed && styles.pressed]}>
    <View style={styles.transactionText}>
      <Text style={styles.transactionTitle}>{item.description || item.category}</Text>
      <Text style={ui.muted}>{date ? `${dateLabel(item.date)} · ` : ''}{item.category}</Text>
    </View>
    <Text style={[styles.amount, ui.money, item.type === 'income' && { color: palette.income }]}>
      {item.type === 'income' ? '+' : '−'}{money(item.amountCents / 100)}
    </Text>
  </Pressable>;
}

const useStyles = themedStyles(({ palette }) => StyleSheet.create({
  safe: { flex: 1, backgroundColor: palette.background },
  scroll: { flex: 1 },
  content: { flexGrow: 1, width: '100%', maxWidth: 560, alignSelf: 'center', paddingHorizontal: 24, paddingTop: 22, paddingBottom: 24 },
  month: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 48 },
  example: { color: palette.secondary, fontSize: 12, lineHeight: 18, marginBottom: 6 },
  iconButton: { minWidth: 48, minHeight: 48, justifyContent: 'center', alignItems: 'center' },
  pressed: { opacity: 0.65 },
  button: { backgroundColor: palette.primary, minHeight: 52, borderRadius: 12, paddingHorizontal: 16, paddingVertical: 12, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 8 },
  buttonText: { color: palette.white, fontSize: 18, fontWeight: '700' },
  fab: { alignSelf: 'flex-end', marginTop: 24, width: 58, height: 58, borderRadius: 29, backgroundColor: palette.primary, alignItems: 'center', justifyContent: 'center' },
  transaction: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: palette.line, flexWrap: 'wrap' },
  transactionText: { flex: 1, minWidth: 120 },
  transactionTitle: { color: palette.text, fontWeight: '700', fontSize: 16, lineHeight: 22 },
  amount: { color: palette.text, fontWeight: '700', fontSize: 16 },
}));
