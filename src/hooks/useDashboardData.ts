import { useMemo } from 'react';
import { useApp } from '../contexts/AppContext';
import { startOfMonth, endOfMonth, format, subMonths } from 'date-fns';
import type { Category } from '../lib/types';

export function useDashboardData() {
  const { transactions, categories, section, currentMonth } = useApp();

  return useMemo(() => {
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(currentMonth);
    const prevMonthStart = startOfMonth(subMonths(currentMonth, 1));
    const prevMonthEnd = endOfMonth(subMonths(currentMonth, 1));

    const monthStr = format(monthStart, 'yyyy-MM-dd');
    const monthEndStr = format(monthEnd, 'yyyy-MM-dd');
    const prevStart = format(prevMonthStart, 'yyyy-MM-dd');
    const prevEnd = format(prevMonthEnd, 'yyyy-MM-dd');

    const currentTx = transactions.filter(
      t => t.section === section && t.date >= monthStr && t.date <= monthEndStr
    );

    const prevTx = transactions.filter(
      t => t.section === section && t.date >= prevStart && t.date <= prevEnd
    );

    const totalIncome = currentTx.filter(t => t.type === 'income').reduce((s, t) => s + Number(t.amount), 0);
    const totalExpense = currentTx.filter(t => t.type === 'expense').reduce((s, t) => s + Number(t.amount), 0);
    const balance = totalIncome - totalExpense;

    const prevIncome = prevTx.filter(t => t.type === 'income').reduce((s, t) => s + Number(t.amount), 0);
    const prevExpense = prevTx.filter(t => t.type === 'expense').reduce((s, t) => s + Number(t.amount), 0);
    const prevBalance = prevIncome - prevExpense;
    const balanceChange = balance - prevBalance;
    const balanceChangePct = prevBalance !== 0 ? ((balanceChange / Math.abs(prevBalance)) * 100) : 0;

    const daysInMonth = monthEnd.getDate();
    const dailyData: { day: number; income: number; expense: number }[] = [];
    for (let d = 1; d <= daysInMonth; d++) {
      const dayStr = format(new Date(currentMonth.getFullYear(), currentMonth.getMonth(), d), 'yyyy-MM-dd');
      const dayTx = currentTx.filter(t => t.date === dayStr);
      dailyData.push({
        day: d,
        income: dayTx.filter(t => t.type === 'income').reduce((s, t) => s + Number(t.amount), 0),
        expense: dayTx.filter(t => t.type === 'expense').reduce((s, t) => s + Number(t.amount), 0),
      });
    }

    const categoryTotals = new Map<string, { category: Category; total: number; count: number }>();
    currentTx.forEach(t => {
      const cat = t.category || categories.find(c => c.id === t.category_id);
      if (!cat) return;
      const existing = categoryTotals.get(cat.id);
      if (existing) {
        existing.total += Number(t.amount);
        existing.count += 1;
      } else {
        categoryTotals.set(cat.id, { category: cat, total: Number(t.amount), count: 1 });
      }
    });

    const topExpenseCategories = Array.from(categoryTotals.values())
      .filter(c => c.category.type === 'expense')
      .sort((a, b) => b.total - a.total)
      .slice(0, 5);

    const topIncomeCategories = Array.from(categoryTotals.values())
      .filter(c => c.category.type === 'income')
      .sort((a, b) => b.total - a.total)
      .slice(0, 5);

    const recentTransactions = currentTx.slice(0, 5);

    const kdvCollected = currentTx
      .filter(t => t.type === 'income')
      .reduce((s, t) => s + Number(t.amount) * 0.2, 0);
    const kdvPaid = currentTx
      .filter(t => t.category?.name?.includes('KDV'))
      .reduce((s, t) => s + Number(t.amount), 0);

    const profitMargin = totalIncome > 0 ? ((balance / totalIncome) * 100) : 0;

    return {
      totalIncome, totalExpense, balance,
      prevIncome, prevExpense, prevBalance,
      balanceChange, balanceChangePct,
      dailyData,
      topExpenseCategories, topIncomeCategories,
      recentTransactions,
      transactionCount: currentTx.length,
      kdvCollected, kdvPaid,
      profitMargin,
    };
  }, [transactions, categories, section, currentMonth]);
}
