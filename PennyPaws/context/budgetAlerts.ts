import { notificationPlan, type AlertPreferences } from './notificationPlan';
import type { Transaction } from './TransactionsContext';
import { Platform } from 'react-native';

export const supportsBudgetAlerts = Platform.OS === 'ios' || Platform.OS === 'android';
const channelId = 'monthly-budget';

export async function requestBudgetAlerts() {
  const notifications = await import('expo-notifications');
  if (Platform.OS === 'android') {
    await notifications.setNotificationChannelAsync(channelId, {
      name: 'Budżet miesięczny', importance: notifications.AndroidImportance.HIGH,
    });
  }
  return (await notifications.requestPermissionsAsync()).granted;
}

async function notificationClient() {
  const notifications = await import('expo-notifications');
  notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false,
    }),
  });
  return notifications;
}

export async function syncScheduledAlerts(rows: Transaction[], prefs: AlertPreferences) {
  const api = await notificationClient();
  const planned = notificationPlan(rows, prefs, new Date());
  const pending = await api.getAllScheduledNotificationsAsync();
  const wanted = new Set(planned.map(item => item.id));
  for (const item of pending) {
    if (/^penny-(reminder|summary)-/.test(item.identifier) && !wanted.has(item.identifier)) {
      await api.cancelScheduledNotificationAsync(item.identifier);
    }
  }
  for (const item of planned) {
    const signature = JSON.stringify([item.date.getTime(), item.body]);
    if (pending.some(old => old.identifier === item.id && old.content.data?.signature === signature)) continue;
    await api.scheduleNotificationAsync({ identifier: item.id,
      content: { title: item.title, body: item.body, data: { signature } },
      trigger: { type: api.SchedulableTriggerInputTypes.DATE, date: item.date, channelId } });
  }
}

export async function showBudgetAlert(body = 'Wydatki przekroczyły limit na ten miesiąc. Sprawdź swój budżet.') {
  const notifications = await notificationClient();
  if (!(await notifications.getPermissionsAsync()).granted) return;
  await notifications.scheduleNotificationAsync({
    content: { title: 'PennyPaws', body },
    trigger: Platform.OS === 'android' ? { channelId } : null,
  });
}
