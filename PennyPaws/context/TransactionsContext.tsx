import { localDay, type AlertPreferences } from './notificationPlan';
import { showBudgetAlert, syncScheduledAlerts, supportsBudgetAlerts } from './budgetAlerts';
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { ActivityIndicator, AppState, Button, Text, View } from 'react-native';
import { openDatabaseAsync, type SQLiteDatabase } from 'expo-sqlite';

type Preferences = AlertPreferences & { darkMode?: number };

export type TransactionType = 'income' | 'expense';
export type Transaction = {
  id: number;
  amountCents: number;
  category: string;
  date: string;
  type: TransactionType;
  description: string;
};

type TransactionsContextType = {
  preferences: Preferences;
  setPreference: (name: keyof Preferences, value: number) => Promise<void>;
  budgets: Partial<Record<string, number>>;
  saveBudget: (month: string, cents: number) => Promise<void>;
  transactions: Transaction[];
  addTransaction: (transaction: Omit<Transaction, 'id'>) => Promise<void>;
  updateTransaction: (transaction: Transaction) => Promise<void>;
  deleteTransaction: (id: number) => Promise<void>;
};

const TransactionsContext = createContext<TransactionsContextType | undefined>(undefined);

export function TransactionsProvider({ children }: { children: ReactNode }) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [budgets, setBudgets] = useState<Partial<Record<string, number>>>({});
  const [preferences, setPreferences] = useState<Preferences>({});
  const queue = useRef(Promise.resolve());
  const [refresh, setRefresh] = useState(0);
  useEffect(() => {
    const listener = AppState.addEventListener('change', state => {
      if (state === 'active') setRefresh(previous => previous + 1);
    });
    return () => listener.remove();
  }, []);
  const lastBudget = useRef<{ month: string; over: boolean; near: boolean } | null>(null);
  const [database, setDatabase] = useState<SQLiteDatabase>();
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    let connection: SQLiteDatabase | undefined;
    async function load() {
      try {
        connection = await openDatabaseAsync('pennypaws.db');
        await connection.execAsync(`CREATE TABLE IF NOT EXISTS transactions (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          type TEXT NOT NULL CHECK(type IN ('income', 'expense')),
          amountCents INTEGER NOT NULL CHECK(typeof(amountCents) = 'integer' AND amountCents > 0),
          category TEXT NOT NULL, date TEXT NOT NULL, description TEXT NOT NULL
        )`);
        await connection.execAsync(`CREATE TABLE IF NOT EXISTS monthly_budgets (
          month TEXT PRIMARY KEY NOT NULL,
          limitCents INTEGER NOT NULL CHECK(typeof(limitCents) = 'integer' AND limitCents > 0)
        )`);
        await connection.execAsync('CREATE TABLE IF NOT EXISTS preferences (name TEXT PRIMARY KEY, value INTEGER NOT NULL)');
        const settings = await connection.getAllAsync<{ name: string; value: number }>(
          "SELECT name, value FROM preferences WHERE name IN ('budgetAlerts','nearLimit','reminder','summary','reminderMinutes','darkMode')"
        );
        const limits = await connection.getAllAsync<{ month: string; limitCents: number }>(
          'SELECT month, limitCents FROM monthly_budgets'
        );
        const rows = await connection.getAllAsync<Transaction>('SELECT * FROM transactions ORDER BY date DESC, id DESC');
        if (active) {
          setPreferences(Object.fromEntries(settings.map(row => [row.name, row.value])));
          setBudgets(Object.fromEntries(limits.map(row => [row.month, row.limitCents])));
          setTransactions(rows);
          setDatabase(connection);
        }
      } catch {
        if (active) setFailed(true);
      }
    }
    const loading = load();
    return () => {
      active = false;
      void loading.then(() => connection?.closeAsync()).catch(() => {});
    };
  }, [attempt]);

  useEffect(() => {
    if (!database || !supportsBudgetAlerts) {
      lastBudget.current = null;
      return;
    }
    const today = new Date();
    const month = localDay(today).slice(0, 7);
    const limit = budgets[month];
    const spent = transactions.reduce((sum, item) =>
      item.type === 'expense' && item.date.startsWith(month) ? sum + item.amountCents : sum, 0);
    const over = limit !== undefined && spent > limit;
    const previous = lastBudget.current;
    const near = limit !== undefined && spent / limit >= 0.8;
    lastBudget.current = { month, over, near };
    if (preferences.budgetAlerts && previous?.month === month && !previous.over && over) {
      void showBudgetAlert().catch(error => console.warn('Nie udało się wyświetlić powiadomienia Penny.', error));
    }
    if (preferences.nearLimit && previous?.month === month && !previous.near && near && !over) {
      const key = 'nearSent-' + month;
      const remaining = ((limit! - spent) / 100).toLocaleString('pl-PL', { style: 'currency', currency: 'PLN' });
      void database.runAsync('INSERT OR IGNORE INTO preferences (name, value) VALUES (?, 1)', key)
        .then(result => result.changes ? showBudgetAlert('Zbliżasz się do limitu. Pozostało ' + remaining + '.') : undefined)
        .catch(error => console.warn('Nie udało się wysłać ostrzeżenia Penny.', error));
    }
  }, [database, transactions, budgets, preferences, refresh]);

  useEffect(() => {
    if (!database || !supportsBudgetAlerts) return;
    let stale = false;
    queue.current = queue.current.then(async () => {
      if (!stale) await syncScheduledAlerts(transactions, preferences);
    }).catch(error => console.warn('Nie udało się ustawić powiadomień Penny.', error));
    return () => { stale = true; };
  }, [database, transactions, preferences, refresh]);

  if (!database) return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 }}>
    {failed ? <><Text>Nie udało się wczytać transakcji.</Text><Button title="Spróbuj ponownie" onPress={() => {
      setFailed(false);
      setAttempt(value => value + 1);
    }} /></> : <><ActivityIndicator /><Text>Wczytywanie transakcji…</Text></>}
  </View>;

  const db = database;
  async function setPreference(name: keyof Preferences, value: number) {
    await db.runAsync('INSERT OR REPLACE INTO preferences (name, value) VALUES (?, ?)', name, value);
    setPreferences(previous => ({ ...previous, [name]: value }));
  }

  async function saveBudget(month: string, cents: number) {
    await db.runAsync(
      'INSERT INTO monthly_budgets (month, limitCents) VALUES (?, ?) ON CONFLICT(month) DO UPDATE SET limitCents = excluded.limitCents',
      month, cents
    );
    setBudgets(previous => ({ ...previous, [month]: cents }));
  }

  async function addTransaction(transaction: Omit<Transaction, 'id'>) {
    const { type, amountCents, category, date, description } = transaction;
    const result = await db.runAsync(
      'INSERT INTO transactions (type, amountCents, category, date, description) VALUES (?, ?, ?, ?, ?)',
      type, amountCents, category, date, description
    );
    setTransactions(previous => [{ ...transaction, id: result.lastInsertRowId }, ...previous]);
  }

  async function updateTransaction(transaction: Transaction) {
    const { id, type, amountCents, category, date, description } = transaction;
    const result = await db.runAsync(
      'UPDATE transactions SET type = ?, amountCents = ?, category = ?, date = ?, description = ? WHERE id = ?',
      type, amountCents, category, date, description, id
    );
    if (result.changes !== 1) throw new Error('Nie znaleziono transakcji.');
    setTransactions(previous => previous.map(item => item.id === id ? transaction : item));
  }

  async function deleteTransaction(id: number) {
    await db.runAsync('DELETE FROM transactions WHERE id = ?', id);
    setTransactions(previous => previous.filter(transaction => transaction.id !== id));
  }

  return <TransactionsContext.Provider value={{ preferences, setPreference, budgets, saveBudget, transactions, addTransaction, updateTransaction, deleteTransaction }}>
    {children}
  </TransactionsContext.Provider>;
}

export function useTransactions() {
  const context = useContext(TransactionsContext);
  if (!context) throw new Error('Brak TransactionsProvider.');
  return context;
}
