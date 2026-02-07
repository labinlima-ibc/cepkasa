export type Section = 'business' | 'personal';
export type TransactionType = 'income' | 'expense';
export type Frequency = 'daily' | 'weekly' | 'monthly';

export interface Profile {
  id: string;
  name: string;
  role: string;
  dark_mode: boolean;
  stay_on_add: boolean;
  created_at: string;
}

export interface Category {
  id: string;
  name: string;
  emoji: string;
  type: TransactionType;
  section: Section;
  color: string;
  sort_order: number;
  is_default: boolean;
  created_at: string;
}

export interface Transaction {
  id: string;
  user_id: string;
  category_id: string;
  amount: number;
  type: TransactionType;
  section: Section;
  description: string;
  date: string;
  created_at: string;
  category?: Category;
}

export interface RecurringTransaction {
  id: string;
  user_id: string;
  category_id: string;
  amount: number;
  type: TransactionType;
  section: Section;
  description: string;
  frequency: Frequency;
  day_of_month: number;
  is_active: boolean;
  last_applied: string | null;
  created_at: string;
  category?: Category;
}

export interface CreditCard {
  id: string;
  user_id: string;
  name: string;
  card_limit: number;
  closing_day: number;
  payment_day: number;
  created_at: string;
}

export interface Budget {
  id: string;
  user_id: string;
  category_id: string;
  monthly_limit: number;
  created_at: string;
  category?: Category;
}

export interface SavingsGoal {
  id: string;
  user_id: string;
  name: string;
  target_amount: number;
  current_amount: number;
  deadline: string | null;
  created_at: string;
}

export type TabId = 'dashboard' | 'add' | 'reports' | 'transactions' | 'settings';
