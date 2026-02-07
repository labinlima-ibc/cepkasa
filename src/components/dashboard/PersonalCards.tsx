import { useState, useEffect, useMemo } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { useApp } from '../../contexts/AppContext';
import { formatCurrency } from '../../lib/format';
import { CreditCard, Target } from 'lucide-react';
import { startOfMonth, endOfMonth, format } from 'date-fns';
import type { Budget, CreditCard as CreditCardType, SavingsGoal, Category } from '../../lib/types';

export default function PersonalCards() {
  const { user } = useAuth();
  const { transactions, currentMonth } = useApp();
  const [budgets, setBudgets] = useState<(Budget & { category: Category })[]>([]);
  const [creditCards, setCreditCards] = useState<CreditCardType[]>([]);
  const [savingsGoals, setSavingsGoals] = useState<SavingsGoal[]>([]);

  useEffect(() => {
    if (!user) return;
    const load = async () => {
      const [bRes, cRes, sRes] = await Promise.all([
        supabase.from('budgets').select('*, category:categories(*)').eq('user_id', user.id),
        supabase.from('credit_cards').select('*').eq('user_id', user.id),
        supabase.from('savings_goals').select('*').eq('user_id', user.id),
      ]);
      if (bRes.data) setBudgets(bRes.data as (Budget & { category: Category })[]);
      if (cRes.data) setCreditCards(cRes.data);
      if (sRes.data) setSavingsGoals(sRes.data);
    };
    load();
  }, [user]);

  const monthStart = format(startOfMonth(currentMonth), 'yyyy-MM-dd');
  const monthEnd = format(endOfMonth(currentMonth), 'yyyy-MM-dd');

  const budgetProgress = useMemo(() => {
    return budgets.map(b => {
      const spent = transactions
        .filter(t => t.section === 'personal' && t.type === 'expense' && t.category_id === b.category_id && t.date >= monthStart && t.date <= monthEnd)
        .reduce((s, t) => s + Number(t.amount), 0);
      const pct = b.monthly_limit > 0 ? (spent / b.monthly_limit) * 100 : 0;
      return { ...b, spent, pct };
    });
  }, [budgets, transactions, monthStart, monthEnd]);

  const cardSpending = useMemo(() => {
    return creditCards.map(card => {
      const spent = transactions
        .filter(t => t.section === 'personal' && t.type === 'expense' && t.date >= monthStart && t.date <= monthEnd)
        .reduce((s, t) => s + Number(t.amount), 0) / Math.max(creditCards.length, 1);
      return { ...card, spent, remaining: Number(card.card_limit) - spent };
    });
  }, [creditCards, transactions, monthStart, monthEnd]);

  return (
    <div className="space-y-3">
      {budgetProgress.length > 0 && (
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 shadow-sm border border-slate-100 dark:border-slate-700">
          <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-3">Butce Takibi</h3>
          <div className="space-y-3">
            {budgetProgress.map(b => (
              <div key={b.id}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs text-slate-600 dark:text-slate-300">
                    {b.category?.emoji} {b.category?.name}
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    {formatCurrency(b.spent)} / {formatCurrency(b.monthly_limit)}
                  </span>
                </div>
                <div className="h-2 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${
                      b.pct > 90 ? 'bg-red-500' : b.pct > 70 ? 'bg-amber-500' : 'bg-emerald-500'
                    }`}
                    style={{ width: `${Math.min(b.pct, 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {cardSpending.length > 0 && (
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 shadow-sm border border-slate-100 dark:border-slate-700">
          <div className="flex items-center gap-2 mb-3">
            <CreditCard className="w-4 h-4 text-blue-500" />
            <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200">Kredi Kartlari</h3>
          </div>
          <div className="space-y-2">
            {cardSpending.map(card => (
              <div key={card.id} className="bg-slate-50 dark:bg-slate-700 rounded-xl p-3">
                <p className="text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">{card.name}</p>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-500 dark:text-slate-400">Limit: {formatCurrency(Number(card.card_limit))}</span>
                  <span className={`font-semibold ${card.remaining >= 0 ? 'text-emerald-500' : 'text-red-500'}`}>
                    Kalan: {formatCurrency(card.remaining)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {savingsGoals.length > 0 && (
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 shadow-sm border border-slate-100 dark:border-slate-700">
          <div className="flex items-center gap-2 mb-3">
            <Target className="w-4 h-4 text-amber-500" />
            <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200">Birikim Hedefleri</h3>
          </div>
          <div className="space-y-3">
            {savingsGoals.map(goal => {
              const pct = Number(goal.target_amount) > 0 ? (Number(goal.current_amount) / Number(goal.target_amount)) * 100 : 0;
              return (
                <div key={goal.id}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-medium text-slate-700 dark:text-slate-200">{goal.name}</span>
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      {formatCurrency(Number(goal.current_amount))} / {formatCurrency(Number(goal.target_amount))}
                    </span>
                  </div>
                  <div className="h-2 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full bg-amber-500 transition-all"
                      style={{ width: `${Math.min(pct, 100)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
