import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { useAuth } from '../../contexts/AuthContext';
import { formatMonthYear } from '../../lib/format';
import type { Section } from '../../lib/types';

export default function TopBar() {
  const { section, setSection, currentMonth, setCurrentMonth } = useApp();
  const { profile } = useAuth();

  const initial = profile?.name?.charAt(0).toUpperCase() || 'K';

  const prevMonth = () => {
    const d = new Date(currentMonth);
    d.setMonth(d.getMonth() - 1);
    setCurrentMonth(d);
  };

  const nextMonth = () => {
    const d = new Date(currentMonth);
    d.setMonth(d.getMonth() + 1);
    setCurrentMonth(d);
  };

  const pills: { id: Section; label: string; icon: string }[] = [
    { id: 'business', label: 'Is', icon: '💼' },
    { id: 'personal', label: 'Hayat', icon: '🏠' },
  ];

  return (
    <div className="sticky top-0 z-30 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border-b border-slate-100 dark:border-slate-800">
      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex bg-slate-100 dark:bg-slate-800 rounded-xl p-1 gap-1">
          {pills.map(p => (
            <button
              key={p.id}
              onClick={() => setSection(p.id)}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all ${
                section === p.id
                  ? p.id === 'business'
                    ? 'bg-blue-500 text-white shadow-md shadow-blue-500/30'
                    : 'bg-emerald-500 text-white shadow-md shadow-emerald-500/30'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'
              }`}
            >
              <span className="text-xs">{p.icon}</span>
              {p.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1">
          <button onClick={prevMonth} className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300">
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="text-sm font-semibold text-slate-700 dark:text-slate-200 min-w-[110px] text-center">
            {formatMonthYear(currentMonth)}
          </span>
          <button onClick={nextMonth} className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300">
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className={`w-9 h-9 rounded-full flex items-center justify-center text-white text-sm font-bold ${
          section === 'business' ? 'bg-blue-500' : 'bg-emerald-500'
        }`}>
          {initial}
        </div>
      </div>
    </div>
  );
}
