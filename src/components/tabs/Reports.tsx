import { useState, useMemo } from 'react';
import { useApp } from '../../contexts/AppContext';
import { formatCurrency, formatShortMonth } from '../../lib/format';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, LineChart, Line, XAxis, YAxis } from 'recharts';
import { useTheme } from '../../contexts/ThemeContext';
import { startOfWeek, endOfWeek, startOfMonth, endOfMonth, subMonths, startOfYear, endOfYear, format } from 'date-fns';
import { BarChart3, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import CategoryDrilldown from '../reports/CategoryDrilldown';
import type { Category } from '../../lib/types';

type RangeKey = 'week' | 'month' | '3months' | 'year' | 'custom';

export default function Reports() {
  const { transactions, categories, section } = useApp();
  const { darkMode } = useTheme();
  const [rangeKey, setRangeKey] = useState<RangeKey>('month');
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');
  const [drillCategory, setDrillCategory] = useState<Category | null>(null);

  const now = new Date();

  const { startDate, endDate } = useMemo(() => {
    switch (rangeKey) {
      case 'week': return { startDate: format(startOfWeek(now, { weekStartsOn: 1 }), 'yyyy-MM-dd'), endDate: format(endOfWeek(now, { weekStartsOn: 1 }), 'yyyy-MM-dd') };
      case 'month': return { startDate: format(startOfMonth(now), 'yyyy-MM-dd'), endDate: format(endOfMonth(now), 'yyyy-MM-dd') };
      case '3months': return { startDate: format(startOfMonth(subMonths(now, 2)), 'yyyy-MM-dd'), endDate: format(endOfMonth(now), 'yyyy-MM-dd') };
      case 'year': return { startDate: format(startOfYear(now), 'yyyy-MM-dd'), endDate: format(endOfYear(now), 'yyyy-MM-dd') };
      case 'custom': return { startDate: customStart, endDate: customEnd };
      default: return { startDate: '', endDate: '' };
    }
  }, [rangeKey, customStart, customEnd]);

  const filtered = useMemo(() => {
    const sec = section === 'business' ? 'business' : 'personal';
    return transactions.filter(t =>
      t.section === sec &&
      (!startDate || t.date >= startDate) &&
      (!endDate || t.date <= endDate)
    );
  }, [transactions, section, startDate, endDate]);

  const totalIncome = filtered.filter(t => t.type === 'income').reduce((s, t) => s + Number(t.amount), 0);
  const totalExpense = filtered.filter(t => t.type === 'expense').reduce((s, t) => s + Number(t.amount), 0);
  const netBalance = totalIncome - totalExpense;

  const prevFiltered = useMemo(() => {
    if (!startDate || !endDate) return [];
    const rangeMs = new Date(endDate).getTime() - new Date(startDate).getTime();
    const prevEnd = format(new Date(new Date(startDate).getTime() - 1), 'yyyy-MM-dd');
    const prevStart = format(new Date(new Date(startDate).getTime() - rangeMs - 86400000), 'yyyy-MM-dd');
    const sec = section === 'business' ? 'business' : 'personal';
    return transactions.filter(t => t.section === sec && t.date >= prevStart && t.date <= prevEnd);
  }, [transactions, section, startDate, endDate]);

  const prevIncome = prevFiltered.filter(t => t.type === 'income').reduce((s, t) => s + Number(t.amount), 0);
  const prevExpense = prevFiltered.filter(t => t.type === 'expense').reduce((s, t) => s + Number(t.amount), 0);

  const categoryData = useMemo(() => {
    const map = new Map<string, { category: Category; total: number; count: number }>();
    filtered.forEach(t => {
      const cat = t.category || categories.find(c => c.id === t.category_id);
      if (!cat) return;
      const existing = map.get(cat.id);
      if (existing) { existing.total += Number(t.amount); existing.count++; }
      else map.set(cat.id, { category: cat, total: Number(t.amount), count: 1 });
    });
    return Array.from(map.values());
  }, [filtered, categories]);

  const expenseCategories = categoryData.filter(c => c.category.type === 'expense').sort((a, b) => b.total - a.total);
  const incomeCategories = categoryData.filter(c => c.category.type === 'income').sort((a, b) => b.total - a.total);

  const monthlyTrend = useMemo(() => {
    if (rangeKey === 'week' || rangeKey === 'month') return [];
    const months = new Map<string, { month: string; label: string; income: number; expense: number }>();
    filtered.forEach(t => {
      const m = t.date.slice(0, 7);
      const d = new Date(t.date + 'T00:00:00');
      const existing = months.get(m);
      if (existing) {
        if (t.type === 'income') existing.income += Number(t.amount);
        else existing.expense += Number(t.amount);
      } else {
        months.set(m, {
          month: m,
          label: formatShortMonth(d),
          income: t.type === 'income' ? Number(t.amount) : 0,
          expense: t.type === 'expense' ? Number(t.amount) : 0,
        });
      }
    });
    return Array.from(months.values()).sort((a, b) => a.month.localeCompare(b.month));
  }, [filtered, rangeKey]);

  const monthlyComparison = useMemo(() => {
    if (monthlyTrend.length < 2) return [];
    return monthlyTrend.map((m, i) => {
      const prev = i > 0 ? monthlyTrend[i - 1] : null;
      return {
        ...m,
        incomeChange: prev ? ((m.income - prev.income) / Math.max(prev.income, 1)) * 100 : 0,
        expenseChange: prev ? ((m.expense - prev.expense) / Math.max(prev.expense, 1)) * 100 : 0,
        profit: m.income - m.expense,
      };
    });
  }, [monthlyTrend]);

  if (drillCategory) {
    return (
      <CategoryDrilldown
        category={drillCategory}
        onBack={() => setDrillCategory(null)}
      />
    );
  }

  const isEmpty = filtered.length === 0;

  const ranges: { key: RangeKey; label: string }[] = [
    { key: 'week', label: 'Bu Hafta' },
    { key: 'month', label: 'Bu Ay' },
    { key: '3months', label: 'Son 3 Ay' },
    { key: 'year', label: 'Bu Yil' },
  ];

  return (
    <div className="px-4 py-4 space-y-4">
      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
        {ranges.map(r => (
          <button
            key={r.key}
            onClick={() => setRangeKey(r.key)}
            className={`flex-shrink-0 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              rangeKey === r.key ? 'bg-blue-500 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
            }`}
          >
            {r.label}
          </button>
        ))}
        <button
          onClick={() => setRangeKey('custom')}
          className={`flex-shrink-0 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
            rangeKey === 'custom' ? 'bg-blue-500 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
          }`}
        >
          Ozel
        </button>
      </div>

      {rangeKey === 'custom' && (
        <div className="flex gap-2">
          <input type="date" value={customStart} onChange={e => setCustomStart(e.target.value)} className="flex-1 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 text-sm text-slate-800 dark:text-white" />
          <input type="date" value={customEnd} onChange={e => setCustomEnd(e.target.value)} className="flex-1 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 text-sm text-slate-800 dark:text-white" />
        </div>
      )}

      {isEmpty ? (
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm border border-slate-100 dark:border-slate-700 text-center">
          <BarChart3 className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
          <p className="text-slate-500 dark:text-slate-400 text-sm">Rapor olusturmak icin en az birkac islem gerekiyor</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-white dark:bg-slate-800 rounded-2xl p-3 shadow-sm border border-slate-100 dark:border-slate-700">
              <p className="text-[10px] text-slate-400 dark:text-slate-500 mb-1">Toplam Gelir</p>
              <p className="text-lg font-bold text-emerald-500">{formatCurrency(totalIncome)}</p>
              {prevIncome > 0 && (
                <div className={`flex items-center gap-0.5 mt-1 ${totalIncome >= prevIncome ? 'text-emerald-500' : 'text-red-500'}`}>
                  {totalIncome >= prevIncome ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                  <span className="text-[10px] font-medium">
                    {Math.abs(((totalIncome - prevIncome) / prevIncome) * 100).toFixed(0)}%
                  </span>
                </div>
              )}
            </div>
            <div className="bg-white dark:bg-slate-800 rounded-2xl p-3 shadow-sm border border-slate-100 dark:border-slate-700">
              <p className="text-[10px] text-slate-400 dark:text-slate-500 mb-1">Toplam Gider</p>
              <p className="text-lg font-bold text-red-500">{formatCurrency(totalExpense)}</p>
              {prevExpense > 0 && (
                <div className={`flex items-center gap-0.5 mt-1 ${totalExpense <= prevExpense ? 'text-emerald-500' : 'text-red-500'}`}>
                  {totalExpense <= prevExpense ? <ArrowDownRight className="w-3 h-3" /> : <ArrowUpRight className="w-3 h-3" />}
                  <span className="text-[10px] font-medium">
                    {Math.abs(((totalExpense - prevExpense) / prevExpense) * 100).toFixed(0)}%
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 shadow-sm border border-slate-100 dark:border-slate-700 text-center">
            <p className="text-xs text-slate-400 dark:text-slate-500 mb-1">Net Bakiye</p>
            <p className={`text-2xl font-bold ${netBalance >= 0 ? 'text-emerald-500' : 'text-red-500'}`}>
              {netBalance >= 0 ? '+' : ''}{formatCurrency(netBalance)}
            </p>
            <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1">{filtered.length} islem</p>
          </div>

          {expenseCategories.length > 0 && (
            <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 shadow-sm border border-slate-100 dark:border-slate-700">
              <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-3">Gider Dagilimi</h3>
              <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={expenseCategories}
                      dataKey="total"
                      nameKey="category.name"
                      cx="50%"
                      cy="50%"
                      outerRadius={70}
                      innerRadius={45}
                      paddingAngle={2}
                    >
                      {expenseCategories.map((entry, i) => (
                        <Cell key={i} fill={entry.category.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value?: number | string) => formatCurrency(Number(value ?? 0))}
                      contentStyle={{
                        backgroundColor: darkMode ? '#1e293b' : '#fff',
                        border: 'none', borderRadius: '12px',
                        boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
                        fontSize: '12px', color: darkMode ? '#e2e8f0' : '#1e293b',
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-2 mt-2">
                {expenseCategories.map(item => {
                  const pct = totalExpense > 0 ? (item.total / totalExpense) * 100 : 0;
                  return (
                    <button
                      key={item.category.id}
                      onClick={() => setDrillCategory(item.category)}
                      className="w-full flex items-center gap-2 p-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 transition-all text-left"
                    >
                      <span className="text-base">{item.category.emoji}</span>
                      <span className="text-xs font-medium text-slate-700 dark:text-slate-200 flex-1 truncate">{item.category.name}</span>
                      <span className="text-xs font-bold text-slate-700 dark:text-slate-200">{formatCurrency(item.total)}</span>
                      <span className="text-[10px] text-slate-400 dark:text-slate-500 w-10 text-right">{pct.toFixed(0)}%</span>
                      <div className="w-16 h-1.5 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                        <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: item.category.color }} />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {incomeCategories.length > 0 && (
            <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 shadow-sm border border-slate-100 dark:border-slate-700">
              <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-3">Gelir Dagilimi</h3>
              <div className="space-y-2">
                {incomeCategories.map(item => {
                  const pct = totalIncome > 0 ? (item.total / totalIncome) * 100 : 0;
                  return (
                    <button
                      key={item.category.id}
                      onClick={() => setDrillCategory(item.category)}
                      className="w-full flex items-center gap-2 p-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 transition-all text-left"
                    >
                      <span className="text-base">{item.category.emoji}</span>
                      <span className="text-xs font-medium text-slate-700 dark:text-slate-200 flex-1 truncate">{item.category.name}</span>
                      <span className="text-xs font-bold text-emerald-500">{formatCurrency(item.total)}</span>
                      <span className="text-[10px] text-slate-400 dark:text-slate-500 w-10 text-right">{pct.toFixed(0)}%</span>
                      <div className="w-16 h-1.5 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                        <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: item.category.color }} />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {monthlyTrend.length > 1 && (
            <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 shadow-sm border border-slate-100 dark:border-slate-700">
              <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-3">Aylik Trend</h3>
              <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={monthlyTrend}>
                    <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8' }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8' }} tickFormatter={(v: number) => `${(v/1000).toFixed(0)}k`} width={40} />
                    <Tooltip formatter={(v?: number | string) => formatCurrency(Number(v ?? 0))} contentStyle={{ backgroundColor: darkMode ? '#1e293b' : '#fff', border: 'none', borderRadius: '12px', boxShadow: '0 4px 20px rgba(0,0,0,0.1)', fontSize: '12px', color: darkMode ? '#e2e8f0' : '#1e293b' }} />
                    <Line type="monotone" dataKey="income" stroke="#22c55e" strokeWidth={2} dot={{ r: 3 }} />
                    <Line type="monotone" dataKey="expense" stroke="#ef4444" strokeWidth={2} dot={{ r: 3 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {monthlyComparison.length >= 2 && (
            <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 shadow-sm border border-slate-100 dark:border-slate-700 overflow-x-auto">
              <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-3">Aylik Karsilastirma</h3>
              <table className="w-full text-xs">
                <thead>
                  <tr className="text-slate-400 dark:text-slate-500">
                    <th className="text-left py-1 pr-2 font-medium">Ay</th>
                    <th className="text-right py-1 px-1 font-medium">Gelir</th>
                    <th className="text-right py-1 px-1 font-medium">Gider</th>
                    <th className="text-right py-1 pl-1 font-medium">Kar</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 dark:divide-slate-700">
                  {monthlyComparison.map(m => (
                    <tr key={m.month}>
                      <td className="py-2 pr-2 font-medium text-slate-700 dark:text-slate-200">{m.label}</td>
                      <td className="py-2 px-1 text-right text-emerald-500 font-medium">
                        {formatCurrency(m.income)}
                        {m.incomeChange !== 0 && (
                          <span className={`ml-1 text-[9px] ${m.incomeChange >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                            {m.incomeChange >= 0 ? '↑' : '↓'}{Math.abs(m.incomeChange).toFixed(0)}%
                          </span>
                        )}
                      </td>
                      <td className="py-2 px-1 text-right text-red-500 font-medium">
                        {formatCurrency(m.expense)}
                        {m.expenseChange !== 0 && (
                          <span className={`ml-1 text-[9px] ${m.expenseChange <= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                            {m.expenseChange >= 0 ? '↑' : '↓'}{Math.abs(m.expenseChange).toFixed(0)}%
                          </span>
                        )}
                      </td>
                      <td className={`py-2 pl-1 text-right font-bold ${m.profit >= 0 ? 'text-emerald-500' : 'text-red-500'}`}>
                        {m.profit >= 0 ? '+' : ''}{formatCurrency(m.profit)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
}
