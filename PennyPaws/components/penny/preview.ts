import { useTransactions } from '@/context/TransactionsContext';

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
