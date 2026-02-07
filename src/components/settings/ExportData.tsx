import { useState } from 'react';
import { useApp } from '../../contexts/AppContext';
import { ArrowLeft, Download, Check } from 'lucide-react';
import { startOfMonth, endOfMonth, subMonths, startOfYear, format } from 'date-fns';

type Range = 'month' | '3months' | 'year' | 'all';

interface Props { onBack: () => void }

export default function ExportData({ onBack }: Props) {
  const { transactions } = useApp();
  const [range, setRange] = useState<Range>('month');
  const [done, setDone] = useState(false);

  const now = new Date();
  const ranges: { key: Range; label: string }[] = [
    { key: 'month', label: 'Bu Ay' },
    { key: '3months', label: 'Son 3 Ay' },
    { key: 'year', label: 'Bu Yil' },
    { key: 'all', label: 'Tum Veriler' },
  ];

  const handleExport = () => {
    let startDate = '';
    const endDate = format(endOfMonth(now), 'yyyy-MM-dd');

    switch (range) {
      case 'month': startDate = format(startOfMonth(now), 'yyyy-MM-dd'); break;
      case '3months': startDate = format(startOfMonth(subMonths(now, 2)), 'yyyy-MM-dd'); break;
      case 'year': startDate = format(startOfYear(now), 'yyyy-MM-dd'); break;
      case 'all': startDate = ''; break;
    }

    const filtered = transactions.filter(t => {
      if (startDate && t.date < startDate) return false;
      if (t.date > endDate) return false;
      return true;
    });

    const header = 'Tarih,Tur,Bolum,Kategori,Tutar,Aciklama';
    const rows = filtered.map(t => {
      const turk = t.type === 'income' ? 'Gelir' : 'Gider';
      const bolum = t.section === 'business' ? 'Is' : 'Hayat';
      const catName = t.category?.name || '';
      const desc = (t.description || '').replace(/,/g, ' ');
      return `${t.date},${turk},${bolum},"${catName}",${t.amount},"${desc}"`;
    });

    const csv = [header, ...rows].join('\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cepkasa-export-${format(now, 'yyyy-MM')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    setDone(true);
    setTimeout(() => setDone(false), 2000);
  };

  return (
    <div className="px-4 py-4 space-y-4">
      <div className="flex items-center gap-3">
        <button onClick={onBack} className="p-1.5 text-blue-500"><ArrowLeft className="w-5 h-5" /></button>
        <h2 className="text-lg font-bold text-slate-800 dark:text-white">Verileri Disa Aktar</h2>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 shadow-sm border border-slate-100 dark:border-slate-700 space-y-4">
        <p className="text-sm text-slate-600 dark:text-slate-400">Islemlerinizi CSV formatinda indirin.</p>

        <div className="space-y-2">
          {ranges.map(r => (
            <button
              key={r.key}
              onClick={() => setRange(r.key)}
              className={`w-full py-3 rounded-xl text-sm font-medium transition-all ${
                range === r.key
                  ? 'bg-blue-500 text-white'
                  : 'bg-slate-50 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>

        <button
          onClick={handleExport}
          className="w-full py-3 bg-emerald-500 text-white rounded-xl text-sm font-semibold flex items-center justify-center gap-2 hover:bg-emerald-600 transition-all shadow-lg shadow-emerald-500/30"
        >
          {done ? <Check className="w-5 h-5" /> : <Download className="w-5 h-5" />}
          {done ? 'Indirildi!' : 'CSV Indir'}
        </button>
      </div>
    </div>
  );
}
