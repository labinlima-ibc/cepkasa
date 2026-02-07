import { formatCurrencyShort } from '../../lib/format';
import { TrendingUp, Hash } from 'lucide-react';
import type { Category } from '../../lib/types';

interface Props {
  topCategory?: { category: Category; total: number };
  count: number;
}

export default function QuickInsights({ topCategory, count }: Props) {
  return (
    <div className="space-y-2">
      {topCategory && (
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-3 shadow-sm border border-slate-100 dark:border-slate-700 flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-amber-50 dark:bg-amber-900/30 flex items-center justify-center">
            <TrendingUp className="w-4 h-4 text-amber-500" />
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            En cok harcama: {topCategory.category.emoji}{' '}
            <span className="font-semibold text-slate-700 dark:text-slate-200">{topCategory.category.name}</span>{' '}
            ({formatCurrencyShort(topCategory.total)})
          </p>
        </div>
      )}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-3 shadow-sm border border-slate-100 dark:border-slate-700 flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center">
          <Hash className="w-4 h-4 text-blue-500" />
        </div>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Bu ay <span className="font-semibold text-slate-700 dark:text-slate-200">{count}</span> islem girdin
        </p>
      </div>
    </div>
  );
}
