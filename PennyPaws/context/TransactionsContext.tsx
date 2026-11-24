import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { ActivityIndicator, Button, Text, View } from 'react-native';
import { openDatabaseAsync, type SQLiteDatabase } from 'expo-sqlite';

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
  transactions: Transaction[];
  addTransaction: (transaction: Omit<Transaction, 'id'>) => Promise<void>;
  updateTransaction: (transaction: Transaction) => Promise<void>;
  deleteTransaction: (id: number) => Promise<void>;
};

const TransactionsContext = createContext<TransactionsContextType | undefined>(undefined);

export function TransactionsProvider({ children }: { children: ReactNode }) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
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
        const rows = await connection.getAllAsync<Transaction>('SELECT * FROM transactions ORDER BY date DESC, id DESC');
        if (active) {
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

  if (!database) return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 }}>
    {failed ? <><Text>Nie udało się wczytać transakcji.</Text><Button title="Spróbuj ponownie" onPress={() => {
      setFailed(false);
      setAttempt(value => value + 1);
    }} /></> : <><ActivityIndicator /><Text>Wczytywanie transakcji…</Text></>}
  </View>;

  const db = database;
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

  return <TransactionsContext.Provider value={{ transactions, addTransaction, updateTransaction, deleteTransaction }}>
    {children}
  </TransactionsContext.Provider>;
}

export function useTransactions() {
  const context = useContext(TransactionsContext);
  if (!context) throw new Error('Brak TransactionsProvider.');
  return context;
}
