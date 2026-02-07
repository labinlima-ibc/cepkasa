import { formatCurrency, formatFullDate } from '../../lib/format';
import { useApp } from '../../contexts/AppContext';
import type { Transaction } from '../../lib/types';

interface Props {
  transactions: Transaction[];
  onViewAll: () => void;
}

export default function RecentTransactions({ transactions, onViewAll }: Props) {
  const { setActiveTab } = useApp();

  if (transactions.length === 0) return null;

  return (
    <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden">
      <div className="flex items-center justify-between px-4 pt-4 pb-2">
        <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200">Son Islemler</h3>
        <button
          onClick={() => { onViewAll(); setActiveTab('transactions'); }}
          className="text-xs font-medium text-blue-500 hover:text-blue-600"
        >
          Tumunu Gor
        </button>
      </div>
      <div className="divide-y divide-slate-50 dark:divide-slate-700">
        {transactions.map(tx => (
          <div key={tx.id} className="flex items-center px-4 py-3 gap-3">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center text-base flex-shrink-0"
              style={{ backgroundColor: (tx.category?.color || '#6b7280') + '15' }}
            >
              {tx.category?.emoji || '📁'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-slate-700 dark:text-slate-200 truncate">
                {tx.category?.name || 'Kategori'}
              </p>
              {tx.description && (
                <p className="text-xs text-slate-400 dark:text-slate-500 truncate">{tx.description}</p>
              )}
            </div>
            <div className="text-right flex-shrink-0">
              <p className={`text-sm font-semibold ${tx.type === 'income' ? 'text-emerald-500' : 'text-red-500'}`}>
                {tx.type === 'income' ? '+' : '-'}{formatCurrency(Number(tx.amount))}
              </p>
              <p className="text-[10px] text-slate-400 dark:text-slate-500">
                {formatFullDate(new Date(tx.date + 'T00:00:00'))}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
