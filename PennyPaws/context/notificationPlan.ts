import type { Transaction } from './TransactionsContext';

export type AlertOption = 'budgetAlerts' | 'nearLimit' | 'reminder' | 'summary';
export type AlertPreferences = Partial<Record<AlertOption | 'reminderMinutes', number>>;
type Planned = { id: string; date: Date; title: string; body: string };

export function localDay(date: Date) {
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');
}

export function notificationPlan(rows: Transaction[], prefs: AlertPreferences, now: Date): Planned[] {
  const plan: Planned[] = [];
  if (prefs.reminder) {
    const days = new Set(rows.filter(row => row.type === 'expense').map(row => row.date));
    const minutes = prefs.reminderMinutes ?? 1200;
    for (let i = 0; i < 45; i++) {
      const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i, 0, minutes);
      const day = localDay(date);
      if (date > now && !days.has(day)) plan.push({ id: 'penny-reminder-' + day, date,
        title: 'Przypomnienie Penny', body: 'Były dziś jakieś zakupy? Możesz dopisać je do PennyPaws.' });
    }
  }
  if (prefs.summary) {
    // Include the previous month until today's morning delivery on the first.
    for (const shift of [-1, 0]) {
      const date = new Date(now.getFullYear(), now.getMonth() + shift + 1, 1, 9);
      if (date <= now) continue;
      const start = new Date(now.getFullYear(), now.getMonth() + shift, 1);
      const month = localDay(start).slice(0, 7);
      const entries = rows.filter(row => row.date.startsWith(month));
      if (!entries.length) continue;
      const categories = new Map<string, number>();
      let spent = 0;
      for (const row of entries) {
        if (row.type !== 'expense') continue;
        spent += row.amountCents;
        categories.set(row.category, (categories.get(row.category) ?? 0) + row.amountCents);
      }
      const top = [...categories].sort((a, b) => b[1] - a[1])[0];
      const money = (cents: number) => (cents / 100).toLocaleString('pl-PL', { style: 'currency', currency: 'PLN' });
      plan.push({ id: 'penny-summary-' + month, date,
        title: 'Podsumowanie · ' + start.toLocaleDateString('pl-PL', { month: 'long', year: 'numeric' }),
        body: 'Wydatki: ' + money(spent) + '.' + (top ? ' Najwięcej: ' + top[0] + ' (' + money(top[1]) + ').' : '') });
    }
  }
  return plan;
}
