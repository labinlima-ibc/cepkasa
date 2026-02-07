import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import { supabase } from '../lib/supabase';
import type { Section, TabId, Category, Transaction } from '../lib/types';

interface AppState {
  section: Section;
  setSection: (s: Section) => void;
  activeTab: TabId;
  setActiveTab: (t: TabId) => void;
  categories: Category[];
  transactions: Transaction[];
  loadingData: boolean;
  refreshData: () => Promise<void>;
  currentMonth: Date;
  setCurrentMonth: (d: Date) => void;
}

const AppContext = createContext<AppState | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [section, setSection] = useState<Section>('business');
  const [activeTab, setActiveTab] = useState<TabId>('dashboard');
  const [categories, setCategories] = useState<Category[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const fetchCategories = useCallback(async () => {
    const { data } = await supabase
      .from('categories')
      .select('*')
      .order('sort_order', { ascending: true });
    if (data) setCategories(data);
  }, []);

  const fetchTransactions = useCallback(async () => {
    const { data } = await supabase
      .from('transactions')
      .select('*, category:categories(*)')
      .order('date', { ascending: false })
      .order('created_at', { ascending: false });
    if (data) setTransactions(data as Transaction[]);
  }, []);

  const refreshData = useCallback(async () => {
    setLoadingData(true);
    await Promise.all([fetchCategories(), fetchTransactions()]);
    setLoadingData(false);
  }, [fetchCategories, fetchTransactions]);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  useEffect(() => {
    const channel = supabase
      .channel('transactions-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'transactions' }, () => {
        fetchTransactions();
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [fetchTransactions]);

  return (
    <AppContext.Provider value={{
      section, setSection,
      activeTab, setActiveTab,
      categories, transactions,
      loadingData, refreshData,
      currentMonth, setCurrentMonth,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
