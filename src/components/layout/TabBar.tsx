import { Home, PlusCircle, BarChart3, List, Settings } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import type { TabId } from '../../lib/types';

const tabs: { id: TabId; label: string; icon: typeof Home }[] = [
  { id: 'dashboard', label: 'Ana Sayfa', icon: Home },
  { id: 'reports', label: 'Raporlar', icon: BarChart3 },
  { id: 'add', label: 'Ekle', icon: PlusCircle },
  { id: 'transactions', label: 'Islemler', icon: List },
  { id: 'settings', label: 'Ayarlar', icon: Settings },
];

export default function TabBar() {
  const { activeTab, setActiveTab } = useApp();

  return (
    <div className="fixed bottom-0 left-0 right-0 z-30 bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border-t border-slate-100 dark:border-slate-800 safe-area-bottom">
      <div className="flex items-center justify-around max-w-lg mx-auto">
        {tabs.map(tab => {
          const isAdd = tab.id === 'add';
          const isActive = activeTab === tab.id;
          const Icon = tab.icon;

          if (isAdd) {
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab('add')}
                className="flex flex-col items-center justify-center -mt-5"
              >
                <div className="w-14 h-14 rounded-2xl bg-blue-500 shadow-lg shadow-blue-500/40 flex items-center justify-center hover:bg-blue-600 transition-all active:scale-95">
                  <Icon className="w-7 h-7 text-white" />
                </div>
                <span className="text-[10px] font-medium text-blue-500 mt-1">{tab.label}</span>
              </button>
            );
          }

          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex flex-col items-center justify-center py-2 px-3 min-w-[60px] transition-all ${
                isActive ? 'text-blue-500' : 'text-slate-400 dark:text-slate-500'
              }`}
            >
              <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.5]' : ''}`} />
              <span className={`text-[10px] mt-1 ${isActive ? 'font-semibold' : 'font-medium'}`}>
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
