import { useMemo } from 'react';
import { useApp } from '../../contexts/AppContext';
import { formatCurrency, formatFullDate, formatShortMonth } from '../../lib/format';
import { ArrowLeft } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip } from 'recharts';
import { useTheme } from '../../contexts/ThemeContext';
import { subMonths, startOfMonth, endOfMonth, format } from 'date-fns';
import type { Category } from '../../lib/types';

interface Props {
  category: Category;
  onBack: () => void;
}

export default function CategoryDrilldown({ category, onBack }: Props) {
  const { transactions } = useApp();
  const { darkMode } = useTheme();

  const categoryTx = useMemo(() => {
    return transactions.filter(t => t.category_id === category.id).sort((a, b) => b.date.localeCompare(a.date));
  }, [transactions, category.id]);

  const monthlyData = useMemo(() => {
    const now = new Date();
    const months: { month: string; label: string; total: number }[] = [];
    for (let i = 5; i >= 0; i--) {
      const d = subMonths(now, i);
      const start = format(startOfMonth(d), 'yyyy-MM-dd');
      const end = format(endOfMonth(d), 'yyyy-MM-dd');
      const total = categoryTx
        .filter(t => t.date >= start && t.date <= end)
        .reduce((s, t) => s + Number(t.amount), 0);
      months.push({ month: format(d, 'yyyy-MM'), label: formatShortMonth(d), total });
    }
    return months;
  }, [categoryTx]);

  const avgMonthly = monthlyData.reduce((s, m) => s + m.total, 0) / Math.max(monthlyData.filter(m => m.total > 0).length, 1);
  const highest = monthlyData.reduce((max, m) => m.total > max.total ? m : max, monthlyData[0]);
  const lowest = monthlyData.filter(m => m.total > 0).reduce((min, m) => m.total < min.total ? m : min, monthlyData.find(m => m.total > 0) || monthlyData[0]);

  return (
    <div className="px-4 py-4 space-y-4">
      <button onClick={onBack} className="flex items-center gap-2 text-blue-500 text-sm font-medium">
        <ArrowLeft className="w-4 h-4" />
        Raporlara Don
      </button>

      <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 shadow-sm border border-slate-100 dark:border-slate-700">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl" style={{ backgroundColor: category.color + '20' }}>
            {category.emoji}
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-800 dark:text-white">{category.name}</h2>
            <p className="text-xs text-slate-400 dark:text-slate-500">
              {category.type === 'income' ? 'Gelir' : 'Gider'} — {category.section === 'business' ? 'Is' : 'Hayat'}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3 text-center">
          <div className="bg-slate-50 dark:bg-slate-700 rounded-xl p-2">
            <p className="text-[10px] text-slate-400 dark:text-slate-500">Aylik Ortalama</p>
            <p className="text-sm font-bold text-slate-700 dark:text-slate-200">{formatCurrency(avgMonthly)}</p>
          </div>
          <div className="bg-slate-50 dark:bg-slate-700 rounded-xl p-2">
            <p className="text-[10px] text-slate-400 dark:text-slate-500">En Yuksek</p>
            <p className="text-sm font-bold text-slate-700 dark:text-slate-200">{formatCurrency(highest?.total || 0)}</p>
            <p className="text-[9px] text-slate-400">{highest?.label}</p>
          </div>
          <div className="bg-slate-50 dark:bg-slate-700 rounded-xl p-2">
            <p className="text-[10px] text-slate-400 dark:text-slate-500">En Dusuk</p>
            <p className="text-sm font-bold text-slate-700 dark:text-slate-200">{formatCurrency(lowest?.total || 0)}</p>
            <p className="text-[9px] text-slate-400">{lowest?.label}</p>
          </div>
        </div>
      </div>

      {monthlyData.some(m => m.total > 0) && (
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 shadow-sm border border-slate-100 dark:border-slate-700">
          <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-3">Son 6 Ay Trendi</h3>
          <div className="h-40">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyData}>
                <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8' }} tickFormatter={(v: number) => `${(v/1000).toFixed(0)}k`} width={35} />
                <Tooltip formatter={(v?: number | string) => formatCurrency(Number(v ?? 0))} contentStyle={{ backgroundColor: darkMode ? '#1e293b' : '#fff', border: 'none', borderRadius: '12px', fontSize: '12px', color: darkMode ? '#e2e8f0' : '#1e293b' }} />
                <Bar dataKey="total" fill={category.color} radius={[4, 4, 0, 0]} maxBarSize={30} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden">
        <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200 px-4 pt-4 pb-2">Tum Islemler ({categoryTx.length})</h3>
        <div className="divide-y divide-slate-50 dark:divide-slate-700 max-h-80 overflow-y-auto">
          {categoryTx.slice(0, 50).map(tx => (
            <div key={tx.id} className="flex items-center justify-between px-4 py-3">
              <div className="min-w-0 flex-1">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {formatFullDate(new Date(tx.date + 'T00:00:00'))}
                </p>
                {tx.description && <p className="text-xs text-slate-400 dark:text-slate-500 truncate">{tx.description}</p>}
              </div>
              <p className={`text-sm font-semibold flex-shrink-0 ${category.type === 'income' ? 'text-emerald-500' : 'text-red-500'}`}>
                {category.type === 'income' ? '+' : '-'}{formatCurrency(Number(tx.amount))}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
