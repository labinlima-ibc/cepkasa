import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { formatCurrency } from '../../lib/format';
import { useTheme } from '../../contexts/ThemeContext';

interface Props {
  data: { day: number; income: number; expense: number }[];
}

export default function DailyChart({ data }: Props) {
  const { darkMode } = useTheme();
  const hasAny = data.some(d => d.income > 0 || d.expense > 0);
  if (!hasAny) return null;

  return (
    <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 shadow-sm border border-slate-100 dark:border-slate-700">
      <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-3">Gunluk Gelir/Gider</h3>
      <div className="h-48">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} barGap={1}>
            <XAxis
              dataKey="day"
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 10, fill: darkMode ? '#94a3b8' : '#94a3b8' }}
              interval={4}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 10, fill: darkMode ? '#94a3b8' : '#94a3b8' }}
              tickFormatter={(v: number) => v >= 1000 ? `${(v/1000).toFixed(0)}k` : String(v)}
              width={40}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: darkMode ? '#1e293b' : '#fff',
                border: 'none',
                borderRadius: '12px',
                boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
                fontSize: '12px',
                color: darkMode ? '#e2e8f0' : '#1e293b',
              }}
              formatter={(value?: number | string) => formatCurrency(Number(value ?? 0))}
              labelFormatter={(l) => `Gun ${l}`}
            />
            <Bar dataKey="income" fill="#22c55e" radius={[3, 3, 0, 0]} maxBarSize={12} />
            <Bar dataKey="expense" fill="#ef4444" radius={[3, 3, 0, 0]} maxBarSize={12} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className="flex items-center justify-center gap-6 mt-2">
        <div className="flex items-center gap-1.5">
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
          <span className="text-xs text-slate-500 dark:text-slate-400">Gelir</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-2.5 h-2.5 rounded-full bg-red-500" />
          <span className="text-xs text-slate-500 dark:text-slate-400">Gider</span>
        </div>
      </div>
    </div>
  );
}
