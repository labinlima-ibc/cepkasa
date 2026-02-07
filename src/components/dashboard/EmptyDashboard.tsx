import { PlusCircle } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';

export default function EmptyDashboard() {
  const { setActiveTab } = useApp();

  return (
    <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm border border-slate-100 dark:border-slate-700 text-center">
      <div className="w-16 h-16 bg-slate-100 dark:bg-slate-700 rounded-full flex items-center justify-center mx-auto mb-4">
        <PlusCircle className="w-8 h-8 text-slate-400" />
      </div>
      <p className="text-slate-600 dark:text-slate-400 font-medium mb-1">Henuz islem yok</p>
      <p className="text-sm text-slate-400 dark:text-slate-500 mb-4">Ilk islemini ekle!</p>
      <button
        onClick={() => setActiveTab('add')}
        className="px-6 py-2 bg-blue-500 text-white rounded-xl text-sm font-medium hover:bg-blue-600 transition-all shadow-lg shadow-blue-500/30"
      >
        Islem Ekle
      </button>
    </div>
  );
}
