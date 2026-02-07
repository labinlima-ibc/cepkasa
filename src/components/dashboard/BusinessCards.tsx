import { formatCurrency } from '../../lib/format';
import { useApp } from '../../contexts/AppContext';
import { Store, Receipt, TrendingUp } from 'lucide-react';
import type { Category } from '../../lib/types';

interface DashData {
  totalIncome: number;
  totalExpense: number;
  balance: number;
  kdvCollected: number;
  kdvPaid: number;
  profitMargin: number;
  topIncomeCategories: { category: Category; total: number; count: number }[];
}

interface Props {
  data: DashData;
}

const MARKETPLACES = ['n11', 'Hepsiburada', 'Trendyol', 'Pazarama', 'PTTAVM', 'artkey.com.tr'];

export default function BusinessCards({ data }: Props) {
  const { transactions, currentMonth } = useApp();

  const monthStr = `${currentMonth.getFullYear()}-${String(currentMonth.getMonth() + 1).padStart(2, '0')}`;
  const marketplaceData = MARKETPLACES.map(name => {
    const cat = data.topIncomeCategories.find(c => c.category.name === name);
    const count = transactions.filter(
      t => t.section === 'business' && t.type === 'income' && t.category?.name === name && t.date.startsWith(monthStr)
    ).length;
    return {
      name,
      emoji: cat?.category.emoji || '🏪',
      total: cat?.total || 0,
      count,
      color: cat?.category.color || '#6b7280',
    };
  }).filter(m => m.total > 0 || m.count > 0);

  const kdvNet = data.kdvCollected - data.kdvPaid;

  return (
    <div className="space-y-3">
      {marketplaceData.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-2 flex items-center gap-1.5">
            <Store className="w-4 h-4" /> Pazaryeri Ozeti
          </h3>
          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
            {marketplaceData.map(m => (
              <div key={m.name} className="flex-shrink-0 bg-white dark:bg-slate-800 rounded-xl px-3 py-2.5 shadow-sm border border-slate-100 dark:border-slate-700 min-w-[130px]">
                <div className="flex items-center gap-1.5 mb-1">
                  <span className="text-base">{m.emoji}</span>
                  <span className="text-xs font-medium text-slate-600 dark:text-slate-300">{m.name}</span>
                </div>
                <p className="text-sm font-bold text-emerald-500">{formatCurrency(m.total)}</p>
                <p className="text-[10px] text-slate-400 dark:text-slate-500">{m.count} islem</p>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 shadow-sm border border-slate-100 dark:border-slate-700">
        <div className="flex items-center gap-2 mb-3">
          <Receipt className="w-4 h-4 text-red-500" />
          <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200">KDV Durumu</h3>
        </div>
        <div className="grid grid-cols-3 gap-3 text-center">
          <div>
            <p className="text-[10px] text-slate-400 dark:text-slate-500">Tahmini Toplanan</p>
            <p className="text-sm font-bold text-slate-700 dark:text-slate-200">{formatCurrency(data.kdvCollected)}</p>
          </div>
          <div>
            <p className="text-[10px] text-slate-400 dark:text-slate-500">Odenen</p>
            <p className="text-sm font-bold text-slate-700 dark:text-slate-200">{formatCurrency(data.kdvPaid)}</p>
          </div>
          <div>
            <p className="text-[10px] text-slate-400 dark:text-slate-500">Net KDV</p>
            <p className={`text-sm font-bold ${kdvNet >= 0 ? 'text-red-500' : 'text-emerald-500'}`}>
              {formatCurrency(kdvNet)}
            </p>
          </div>
        </div>
        <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-2 italic">
          Bu bir tahmindir, kesin rakam icin muhasebecinize danisin
        </p>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 shadow-sm border border-slate-100 dark:border-slate-700">
        <div className="flex items-center gap-2 mb-3">
          <TrendingUp className="w-4 h-4 text-blue-500" />
          <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200">Kar/Zarar</h3>
        </div>
        <div className="grid grid-cols-3 gap-3 text-center">
          <div>
            <p className="text-[10px] text-slate-400 dark:text-slate-500">Gelir</p>
            <p className="text-sm font-bold text-emerald-500">{formatCurrency(data.totalIncome)}</p>
          </div>
          <div>
            <p className="text-[10px] text-slate-400 dark:text-slate-500">Gider</p>
            <p className="text-sm font-bold text-red-500">{formatCurrency(data.totalExpense)}</p>
          </div>
          <div>
            <p className="text-[10px] text-slate-400 dark:text-slate-500">Net Kar</p>
            <p className={`text-sm font-bold ${data.balance >= 0 ? 'text-emerald-500' : 'text-red-500'}`}>
              {formatCurrency(data.balance)}
            </p>
          </div>
        </div>
        <div className="mt-2 bg-slate-50 dark:bg-slate-700 rounded-lg p-2 text-center">
          <span className="text-xs text-slate-500 dark:text-slate-400">Kar Marji: </span>
          <span className={`text-xs font-bold ${data.profitMargin >= 0 ? 'text-emerald-500' : 'text-red-500'}`}>
            %{data.profitMargin.toFixed(1)}
          </span>
        </div>
      </div>
    </div>
  );
}
