import { TrendingUp, TrendingDown, Wallet } from 'lucide-react';
import { formatCurrency } from '../../lib/format';

interface Props {
  income: number;
  expense: number;
  balance: number;
}

export default function SummaryCards({ income, expense, balance }: Props) {
  return (
    <div className="grid grid-cols-3 gap-3">
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-3 shadow-sm border border-slate-100 dark:border-slate-700">
        <div className="flex items-center gap-1.5 mb-1">
          <div className="w-6 h-6 rounded-lg bg-emerald-50 dark:bg-emerald-900/30 flex items-center justify-center">
            <TrendingUp className="w-3.5 h-3.5 text-emerald-500" />
          </div>
          <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Gelir</span>
        </div>
        <p className="text-sm font-bold text-emerald-500 truncate">{formatCurrency(income)}</p>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-2xl p-3 shadow-sm border border-slate-100 dark:border-slate-700">
        <div className="flex items-center gap-1.5 mb-1">
          <div className="w-6 h-6 rounded-lg bg-red-50 dark:bg-red-900/30 flex items-center justify-center">
            <TrendingDown className="w-3.5 h-3.5 text-red-500" />
          </div>
          <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Gider</span>
        </div>
        <p className="text-sm font-bold text-red-500 truncate">{formatCurrency(expense)}</p>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-2xl p-3 shadow-sm border border-slate-100 dark:border-slate-700">
        <div className="flex items-center gap-1.5 mb-1">
          <div className={`w-6 h-6 rounded-lg flex items-center justify-center ${
            balance >= 0 ? 'bg-blue-50 dark:bg-blue-900/30' : 'bg-red-50 dark:bg-red-900/30'
          }`}>
            <Wallet className={`w-3.5 h-3.5 ${balance >= 0 ? 'text-blue-500' : 'text-red-500'}`} />
          </div>
          <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Bakiye</span>
        </div>
        <p className={`text-sm font-bold truncate ${balance >= 0 ? 'text-blue-500' : 'text-red-500'}`}>
          {formatCurrency(balance)}
        </p>
      </div>
    </div>
  );
}
