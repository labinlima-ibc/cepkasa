/*
  # Update RLS: Shared Business, Private Personal

  This migration updates Row Level Security policies so that:
  - Business data is SHARED between all authenticated users (both partners see and manage the same business data)
  - Personal data is PRIVATE to each user (each person only sees their own personal data)

  1. Modified Tables
    - `transactions` - Business: all users can view/edit/delete. Personal: only owner.
    - `recurring_transactions` - Same logic as transactions.
    - `budgets` - Business category budgets shared, personal category budgets private.
    - `credit_cards` - Personal only, restricted to owner.
    - `savings_goals` - Personal only, restricted to owner.

  2. Security Changes
    - SELECT policies updated to filter by section + ownership
    - UPDATE/DELETE policies updated for business (shared) vs personal (own only)
    - INSERT policies unchanged (always requires auth.uid() = user_id)

  3. Important Notes
    - Business transactions can be edited/deleted by any authenticated user
    - Personal transactions can only be seen/edited/deleted by the owner
    - Credit cards and savings goals are always personal (owner-only access)
    - Budgets inherit their section from their linked category
*/

-- ============================================
-- TRANSACTIONS: business=shared, personal=own
-- ============================================

DROP POLICY IF EXISTS "Authenticated users can view all transactions" ON transactions;
CREATE POLICY "Users can view business and own personal transactions"
  ON transactions FOR SELECT
  TO authenticated
  USING (section = 'business' OR auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own transactions" ON transactions;
CREATE POLICY "Users can update business and own personal transactions"
  ON transactions FOR UPDATE
  TO authenticated
  USING (section = 'business' OR auth.uid() = user_id)
  WITH CHECK (section = 'business' OR auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete own transactions" ON transactions;
CREATE POLICY "Users can delete business and own personal transactions"
  ON transactions FOR DELETE
  TO authenticated
  USING (section = 'business' OR auth.uid() = user_id);

-- ============================================
-- RECURRING TRANSACTIONS: business=shared, personal=own
-- ============================================

DROP POLICY IF EXISTS "Authenticated users can view all recurring transactions" ON recurring_transactions;
CREATE POLICY "Users can view business and own personal recurring transactions"
  ON recurring_transactions FOR SELECT
  TO authenticated
  USING (section = 'business' OR auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own recurring transactions" ON recurring_transactions;
CREATE POLICY "Users can update business and own personal recurring transactions"
  ON recurring_transactions FOR UPDATE
  TO authenticated
  USING (section = 'business' OR auth.uid() = user_id)
  WITH CHECK (section = 'business' OR auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete own recurring transactions" ON recurring_transactions;
CREATE POLICY "Users can delete business and own personal recurring transactions"
  ON recurring_transactions FOR DELETE
  TO authenticated
  USING (section = 'business' OR auth.uid() = user_id);

-- ============================================
-- BUDGETS: business category=shared, personal category=own
-- ============================================

DROP POLICY IF EXISTS "Authenticated users can view all budgets" ON budgets;
CREATE POLICY "Users can view business and own personal budgets"
  ON budgets FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM categories
      WHERE categories.id = budgets.category_id
      AND categories.section = 'business'
    )
    OR auth.uid() = user_id
  );

DROP POLICY IF EXISTS "Users can update own budgets" ON budgets;
CREATE POLICY "Users can update business and own personal budgets"
  ON budgets FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM categories
      WHERE categories.id = budgets.category_id
      AND categories.section = 'business'
    )
    OR auth.uid() = user_id
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM categories
      WHERE categories.id = budgets.category_id
      AND categories.section = 'business'
    )
    OR auth.uid() = user_id
  );

DROP POLICY IF EXISTS "Users can delete own budgets" ON budgets;
CREATE POLICY "Users can delete business and own personal budgets"
  ON budgets FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM categories
      WHERE categories.id = budgets.category_id
      AND categories.section = 'business'
    )
    OR auth.uid() = user_id
  );

-- ============================================
-- CREDIT CARDS: personal only (owner access)
-- ============================================

DROP POLICY IF EXISTS "Authenticated users can view all credit cards" ON credit_cards;
CREATE POLICY "Users can view own credit cards"
  ON credit_cards FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- ============================================
-- SAVINGS GOALS: personal only (owner access)
-- ============================================

DROP POLICY IF EXISTS "Authenticated users can view all savings goals" ON savings_goals;
CREATE POLICY "Users can view own savings goals"
  ON savings_goals FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);