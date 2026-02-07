/*
  # CepKasa Database Schema

  1. New Tables
    - `profiles` - User profiles with name and role
      - `id` (uuid, references auth.users, primary key)
      - `name` (text, not null)
      - `role` (text, default 'user')
      - `dark_mode` (boolean, default false)
      - `stay_on_add` (boolean, default false)
      - `created_at` (timestamptz)
    - `categories` - Income/expense categories for business and personal sections
      - `id` (uuid, primary key)
      - `name` (text)
      - `emoji` (text)
      - `type` (text: income/expense)
      - `section` (text: business/personal)
      - `color` (text)
      - `sort_order` (int)
      - `is_default` (boolean)
      - `created_at` (timestamptz)
    - `transactions` - All income/expense records
      - `id` (uuid, primary key)
      - `user_id` (uuid, references auth.users)
      - `category_id` (uuid, references categories)
      - `amount` (decimal 12,2)
      - `type` (text: income/expense)
      - `section` (text: business/personal)
      - `description` (text)
      - `date` (date)
      - `created_at` (timestamptz)
    - `recurring_transactions` - Templates for recurring income/expenses
      - `id` (uuid, primary key)
      - `user_id` (uuid, references auth.users)
      - `category_id` (uuid, references categories)
      - `amount` (decimal 12,2)
      - `type` (text: income/expense)
      - `section` (text: business/personal)
      - `description` (text)
      - `frequency` (text: daily/weekly/monthly)
      - `day_of_month` (int)
      - `is_active` (boolean)
      - `last_applied` (date)
      - `created_at` (timestamptz)
    - `credit_cards` - Personal credit card tracking
      - `id` (uuid, primary key)
      - `user_id` (uuid, references auth.users)
      - `name` (text)
      - `card_limit` (decimal 12,2)
      - `closing_day` (int)
      - `payment_day` (int)
      - `created_at` (timestamptz)
    - `budgets` - Monthly budget limits per category
      - `id` (uuid, primary key)
      - `user_id` (uuid, references auth.users)
      - `category_id` (uuid, references categories)
      - `monthly_limit` (decimal 12,2)
      - `created_at` (timestamptz)
    - `savings_goals` - Savings goals for personal section
      - `id` (uuid, primary key)
      - `user_id` (uuid, references auth.users)
      - `name` (text)
      - `target_amount` (decimal 12,2)
      - `current_amount` (decimal 12,2)
      - `deadline` (date)
      - `created_at` (timestamptz)

  2. Security
    - RLS enabled on all tables
    - Both app users can read all data
    - Users can only write/modify their own data
    - Categories are shared and readable by all authenticated users

  3. Default Data
    - 23 default business categories (7 income, 16 expense)
    - 19 default personal categories (4 income, 15 expense)
*/

-- Profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid REFERENCES auth.users PRIMARY KEY,
  name text NOT NULL,
  role text DEFAULT 'user',
  dark_mode boolean DEFAULT false,
  stay_on_add boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view all profiles"
  ON profiles FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Categories table
CREATE TABLE IF NOT EXISTS categories (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  name text NOT NULL,
  emoji text NOT NULL,
  type text NOT NULL CHECK (type IN ('income', 'expense')),
  section text NOT NULL CHECK (section IN ('business', 'personal')),
  color text DEFAULT '#3b82f6',
  sort_order int DEFAULT 0,
  is_default boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE categories ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view categories"
  ON categories FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert categories"
  ON categories FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update categories"
  ON categories FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete non-default categories"
  ON categories FOR DELETE
  TO authenticated
  USING (is_default = false);

-- Transactions table
CREATE TABLE IF NOT EXISTS transactions (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES auth.users NOT NULL,
  category_id uuid REFERENCES categories NOT NULL,
  amount decimal(12,2) NOT NULL,
  type text NOT NULL CHECK (type IN ('income', 'expense')),
  section text NOT NULL CHECK (section IN ('business', 'personal')),
  description text DEFAULT '',
  date date NOT NULL DEFAULT CURRENT_DATE,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_transactions_user ON transactions(user_id);
CREATE INDEX IF NOT EXISTS idx_transactions_date ON transactions(date);
CREATE INDEX IF NOT EXISTS idx_transactions_section ON transactions(section);
CREATE INDEX IF NOT EXISTS idx_transactions_type ON transactions(type);
CREATE INDEX IF NOT EXISTS idx_transactions_category ON transactions(category_id);

ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view all transactions"
  ON transactions FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can insert own transactions"
  ON transactions FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own transactions"
  ON transactions FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own transactions"
  ON transactions FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Recurring transactions table
CREATE TABLE IF NOT EXISTS recurring_transactions (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES auth.users NOT NULL,
  category_id uuid REFERENCES categories NOT NULL,
  amount decimal(12,2) NOT NULL,
  type text NOT NULL CHECK (type IN ('income', 'expense')),
  section text NOT NULL CHECK (section IN ('business', 'personal')),
  description text DEFAULT '',
  frequency text NOT NULL CHECK (frequency IN ('daily', 'weekly', 'monthly')),
  day_of_month int DEFAULT 1,
  is_active boolean DEFAULT true,
  last_applied date,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE recurring_transactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view all recurring transactions"
  ON recurring_transactions FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can insert own recurring transactions"
  ON recurring_transactions FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own recurring transactions"
  ON recurring_transactions FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own recurring transactions"
  ON recurring_transactions FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Credit cards table
CREATE TABLE IF NOT EXISTS credit_cards (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES auth.users NOT NULL,
  name text NOT NULL,
  card_limit decimal(12,2) NOT NULL DEFAULT 0,
  closing_day int NOT NULL DEFAULT 1,
  payment_day int NOT NULL DEFAULT 1,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE credit_cards ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view all credit cards"
  ON credit_cards FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can insert own credit cards"
  ON credit_cards FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own credit cards"
  ON credit_cards FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own credit cards"
  ON credit_cards FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Budgets table
CREATE TABLE IF NOT EXISTS budgets (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES auth.users NOT NULL,
  category_id uuid REFERENCES categories NOT NULL,
  monthly_limit decimal(12,2) NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE budgets ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view all budgets"
  ON budgets FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can insert own budgets"
  ON budgets FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own budgets"
  ON budgets FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own budgets"
  ON budgets FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Savings goals table
CREATE TABLE IF NOT EXISTS savings_goals (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES auth.users NOT NULL,
  name text NOT NULL,
  target_amount decimal(12,2) NOT NULL DEFAULT 0,
  current_amount decimal(12,2) NOT NULL DEFAULT 0,
  deadline date,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE savings_goals ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view all savings goals"
  ON savings_goals FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can insert own savings goals"
  ON savings_goals FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own savings goals"
  ON savings_goals FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own savings goals"
  ON savings_goals FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Enable realtime for transactions
ALTER PUBLICATION supabase_realtime ADD TABLE transactions;

-- Insert default BUSINESS categories
INSERT INTO categories (name, emoji, type, section, color, sort_order, is_default) VALUES
('n11', '🛒', 'income', 'business', '#FF6B35', 1, true),
('Hepsiburada', '🟣', 'income', 'business', '#7C3AED', 2, true),
('Trendyol', '🟠', 'income', 'business', '#F97316', 3, true),
('Pazarama', '🔵', 'income', 'business', '#3B82F6', 4, true),
('PTTAVM', '📦', 'income', 'business', '#EAB308', 5, true),
('artkey.com.tr', '🌐', 'income', 'business', '#10B981', 6, true),
('Diger Gelir', '💰', 'income', 'business', '#6B7280', 7, true),
('KDV Odeme', '🏛️', 'expense', 'business', '#EF4444', 10, true),
('Gelir Vergisi', '📋', 'expense', 'business', '#DC2626', 11, true),
('Lisans Alimi (Index)', '🔑', 'expense', 'business', '#8B5CF6', 12, true),
('Lisans Alimi (Penta)', '🔑', 'expense', 'business', '#A855F7', 13, true),
('Lisans Alimi (Diger)', '🔑', 'expense', 'business', '#C084FC', 14, true),
('Pazaryeri Komisyon', '💸', 'expense', 'business', '#F59E0B', 15, true),
('Kargo/Teslimat', '🚚', 'expense', 'business', '#78716C', 16, true),
('Abonelik (BizimHesap)', '📊', 'expense', 'business', '#0EA5E9', 17, true),
('Abonelik (ikas)', '🏪', 'expense', 'business', '#06B6D4', 18, true),
('Abonelik (Diger)', '📎', 'expense', 'business', '#64748B', 19, true),
('Reklam/Pazarlama', '📣', 'expense', 'business', '#EC4899', 20, true),
('Muhasebeci', '👔', 'expense', 'business', '#6366F1', 21, true),
('Is Diger Gider', '📁', 'expense', 'business', '#9CA3AF', 22, true);

-- Insert default PERSONAL categories
INSERT INTO categories (name, emoji, type, section, color, sort_order, is_default) VALUES
('Maas', '💵', 'income', 'personal', '#10B981', 30, true),
('Ek Gelir', '💎', 'income', 'personal', '#8B5CF6', 31, true),
('Aile Destegi', '👨‍👩‍👦', 'income', 'personal', '#F472B6', 32, true),
('Diger Kisisel Gelir', '💰', 'income', 'personal', '#6B7280', 33, true),
('Market/Gida', '🛒', 'expense', 'personal', '#22C55E', 40, true),
('Kira', '🏠', 'expense', 'personal', '#3B82F6', 41, true),
('Faturalar (Elektrik/Su/Dogalgaz)', '💡', 'expense', 'personal', '#EAB308', 42, true),
('Internet/Telefon', '📱', 'expense', 'personal', '#6366F1', 43, true),
('Ulasim/Akaryakit', '🚗', 'expense', 'personal', '#F97316', 44, true),
('Saglik', '🏥', 'expense', 'personal', '#EF4444', 45, true),
('Giyim', '👕', 'expense', 'personal', '#EC4899', 46, true),
('Eglence/Yeme-Icme', '🍕', 'expense', 'personal', '#A855F7', 47, true),
('Egitim', '📚', 'expense', 'personal', '#0EA5E9', 48, true),
('Kredi Karti Odeme', '💳', 'expense', 'personal', '#DC2626', 49, true),
('Kredi/Borc Odeme', '🏦', 'expense', 'personal', '#991B1B', 50, true),
('Abonelik (Netflix/Spotify vs.)', '📺', 'expense', 'personal', '#7C3AED', 51, true),
('Kisisel Bakim', '💈', 'expense', 'personal', '#F472B6', 52, true),
('Hediye/Bagis', '🎁', 'expense', 'personal', '#F59E0B', 53, true),
('Diger Kisisel Gider', '📁', 'expense', 'personal', '#9CA3AF', 54, true);
