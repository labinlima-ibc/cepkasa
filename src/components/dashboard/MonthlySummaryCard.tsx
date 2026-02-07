import { useState, useMemo } from 'react';
import { useApp } from '../../contexts/AppContext';
import { formatCurrency, getMonthName } from '../../lib/format';
import { X, BarChart3 } from 'lucide-react';
import { subMonths, startOfMonth, endOfMonth, format } from 'date-fns';

const DISMISS_KEY = 'cepkasa-monthly-summary-dismissed';

export default function MonthlySummaryCard() {
  const { transactions, currentMonth } = useApp();

  const prevMonth = subMonths(currentMonth, 1);
  const dismissKey = `${DISMISS_KEY}-${format(prevMonth, 'yyyy-MM')}`;
  const [dismissed, setDismissed] = useState(() => localStorage.getItem(dismissKey) === 'true');

  const summary = useMemo(() => {
    const start = format(startOfMonth(prevMonth), 'yyyy-MM-dd');
    const end = format(endOfMonth(prevMonth), 'yyyy-MM-dd');
    const txs = transactions.filter(t => t.date >= start && t.date <= end);
    if (txs.length === 0) return null;

    const bizIncome = txs.filter(t => t.section === 'business' && t.type === 'income').reduce((s, t) => s + Number(t.amount), 0);
    const bizExpense = txs.filter(t => t.section === 'business' && t.type === 'expense').reduce((s, t) => s + Number(t.amount), 0);
    const perIncome = txs.filter(t => t.section === 'personal' && t.type === 'income').reduce((s, t) => s + Number(t.amount), 0);
    const perExpense = txs.filter(t => t.section === 'personal' && t.type === 'expense').reduce((s, t) => s + Number(t.amount), 0);

    return {
      month: `${getMonthName(prevMonth.getMonth())} ${prevMonth.getFullYear()}`,
      bizIncome, bizExpense, bizProfit: bizIncome - bizExpense,
      perIncome, perExpense, perNet: perIncome - perExpense,
      totalNet: (bizIncome - bizExpense) + (perIncome - perExpense),
    };
  }, [transactions, prevMonth]);

  if (!summary || dismissed) return null;

  const dismiss = () => {
    localStorage.setItem(dismissKey, 'true');
    setDismissed(true);
  };

  return (
    <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-2xl p-4 text-white shadow-lg shadow-blue-500/20 relative">
      <button onClick={dismiss} className="absolute top-3 right-3 text-white/60 hover:text-white">
        <X className="w-4 h-4" />
      </button>
      <div className="flex items-center gap-2 mb-3">
        <BarChart3 className="w-4 h-4" />
        <span className="text-sm font-semibold">{summary.month} Ozeti</span>
      </div>
      <div className="space-y-1.5 text-xs">
        <div className="flex justify-between">
          <span className="text-white/70">Is:</span>
          <span>Gelir {formatCurrency(summary.bizIncome)} | Gider {formatCurrency(summary.bizExpense)} | Kar {formatCurrency(summary.bizProfit)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-white/70">Hayat:</span>
          <span>Gelir {formatCurrency(summary.perIncome)} | Gider {formatCurrency(summary.perExpense)} | Net {formatCurrency(summary.perNet)}</span>
        </div>
        <div className="border-t border-white/20 pt-1.5 flex justify-between font-semibold">
          <span>Toplam Net:</span>
          <span>{summary.totalNet >= 0 ? '+' : ''}{formatCurrency(summary.totalNet)}</span>
        </div>
      </div>
    </div>
  );
}
