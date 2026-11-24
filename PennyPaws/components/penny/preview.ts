import { useTransactions } from '@/context/TransactionsContext';

// Presentation fixtures only. Never inserted into TransactionsContext or storage.
export const preview = {
  month: 'Listopad 2026', remaining: 560, limit: 1800,
  income: 2800, expenses: 1240, balance: 1560,
  categories: [
    { name: 'Jedzenie', amount: 620, color: '#F766A0', fraction: 0.5 },
    { name: 'Transport', amount: 248, color: '#00A2A5', fraction: 0.2 },
    { name: 'Rozrywka', amount: 248, color: '#DFC2F4', fraction: 0.2 },
    { name: 'Inne', amount: 124, color: '#DDD7D1', fraction: 0.1 },
  ],
};

export function money(value: number, decimals = 2) {
  return `${value.toLocaleString('pl-PL', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })} zł`;
}

export function useTransactionPresentation() {
  const { transactions } = useTransactions();
  const items = [...transactions].sort((a, b) => b.date.localeCompare(a.date));
  const month = new Date().toLocaleDateString('pl-PL', { month: 'long', year: 'numeric' });
  return { items, month: month.charAt(0).toUpperCase() + month.slice(1) };
}

export function dateLabel(date: string) {
  return new Date(`${date}T12:00:00`).toLocaleDateString('pl-PL', { day: 'numeric', month: 'short', year: 'numeric' });
}
