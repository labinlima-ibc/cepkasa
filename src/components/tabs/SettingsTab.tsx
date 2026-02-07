import { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';
import { LogOut, Moon, Sun, ChevronRight, Download, Database, Tag, RefreshCw, Plus, CreditCard, Target } from 'lucide-react';
import CategoryManager from '../settings/CategoryManager';
import RecurringManager from '../settings/RecurringManager';
import CreditCardManager from '../settings/CreditCardManager';
import SavingsGoalManager from '../settings/SavingsGoalManager';
import BudgetManager from '../settings/BudgetManager';
import ExportData from '../settings/ExportData';
import { isSupabaseConfigured } from '../../lib/supabase';

type SettingsView = 'main' | 'categories' | 'recurring' | 'credit-cards' | 'savings' | 'budgets' | 'export';

export default function SettingsTab() {
  const { profile, signOut, updateProfile } = useAuth();
  const { darkMode, toggleDarkMode } = useTheme();
  const [view, setView] = useState<SettingsView>('main');

  if (view === 'categories') return <CategoryManager onBack={() => setView('main')} />;
  if (view === 'recurring') return <RecurringManager onBack={() => setView('main')} />;
  if (view === 'credit-cards') return <CreditCardManager onBack={() => setView('main')} />;
  if (view === 'savings') return <SavingsGoalManager onBack={() => setView('main')} />;
  if (view === 'budgets') return <BudgetManager onBack={() => setView('main')} />;
  if (view === 'export') return <ExportData onBack={() => setView('main')} />;

  const stayOnAdd = profile?.stay_on_add ?? false;

  return (
    <div className="px-4 py-4 space-y-4">
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-50 dark:border-slate-700">
          <p className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Kategoriler & Yonetim</p>
        </div>
        {[
          { icon: Tag, label: 'Kategoriler', view: 'categories' as const },
          { icon: RefreshCw, label: 'Tekrarlayan Islemler', view: 'recurring' as const },
          { icon: CreditCard, label: 'Kredi Kartlari', view: 'credit-cards' as const },
          { icon: Target, label: 'Birikim Hedefleri', view: 'savings' as const },
          { icon: Plus, label: 'Butce Limitleri', view: 'budgets' as const },
        ].map(item => (
          <button
            key={item.view}
            onClick={() => setView(item.view)}
            className="w-full flex items-center gap-3 px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-all border-b border-slate-50 dark:border-slate-700 last:border-0"
          >
            <item.icon className="w-5 h-5 text-slate-400" />
            <span className="text-sm text-slate-700 dark:text-slate-200 flex-1 text-left">{item.label}</span>
            <ChevronRight className="w-4 h-4 text-slate-300 dark:text-slate-600" />
          </button>
        ))}
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-50 dark:border-slate-700">
          <p className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Genel</p>
        </div>

        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-50 dark:border-slate-700">
          <div className="flex items-center gap-3">
            {darkMode ? <Moon className="w-5 h-5 text-slate-400" /> : <Sun className="w-5 h-5 text-slate-400" />}
            <span className="text-sm text-slate-700 dark:text-slate-200">Karanlik Mod</span>
          </div>
          <button
            onClick={() => { toggleDarkMode(); if (profile) updateProfile({ dark_mode: !darkMode }); }}
            className={`w-11 h-6 rounded-full transition-all relative ${darkMode ? 'bg-blue-500' : 'bg-slate-200'}`}
          >
            <div className={`w-5 h-5 bg-white rounded-full shadow absolute top-0.5 transition-all ${darkMode ? 'left-[22px]' : 'left-0.5'}`} />
          </button>
        </div>

        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-50 dark:border-slate-700">
          <span className="text-sm text-slate-700 dark:text-slate-200">Kayit sonrasi ekle ekraninda kal</span>
          <button
            onClick={() => updateProfile({ stay_on_add: !stayOnAdd })}
            className={`w-11 h-6 rounded-full transition-all relative ${stayOnAdd ? 'bg-blue-500' : 'bg-slate-200'}`}
          >
            <div className={`w-5 h-5 bg-white rounded-full shadow absolute top-0.5 transition-all ${stayOnAdd ? 'left-[22px]' : 'left-0.5'}`} />
          </button>
        </div>

        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-50 dark:border-slate-700">
          <span className="text-sm text-slate-700 dark:text-slate-200">Para Birimi</span>
          <span className="text-sm text-slate-400 dark:text-slate-500">TL (Turk Lirasi)</span>
        </div>

        <div className="flex items-center justify-between px-4 py-3">
          <span className="text-sm text-slate-700 dark:text-slate-200">Dil</span>
          <span className="text-sm text-slate-400 dark:text-slate-500">Turkce</span>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-50 dark:border-slate-700">
          <p className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Hesap</p>
        </div>
        <div className="px-4 py-3 border-b border-slate-50 dark:border-slate-700">
          <p className="text-sm font-medium text-slate-700 dark:text-slate-200">{profile?.name || 'Kullanici'}</p>
          <p className="text-xs text-slate-400 dark:text-slate-500">{profile?.role === 'admin' ? 'Yonetici' : 'Kullanici'}</p>
        </div>
        <button
          onClick={signOut}
          className="w-full flex items-center gap-3 px-4 py-3 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all"
        >
          <LogOut className="w-5 h-5" />
          <span className="text-sm font-medium">Cikis Yap</span>
        </button>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-50 dark:border-slate-700">
          <p className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Veri</p>
        </div>
        <button
          onClick={() => setView('export')}
          className="w-full flex items-center gap-3 px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-all border-b border-slate-50 dark:border-slate-700"
        >
          <Download className="w-5 h-5 text-slate-400" />
          <span className="text-sm text-slate-700 dark:text-slate-200 flex-1 text-left">Verileri Disa Aktar (CSV)</span>
          <ChevronRight className="w-4 h-4 text-slate-300 dark:text-slate-600" />
        </button>
        <div className="flex items-center gap-3 px-4 py-3">
          <Database className="w-5 h-5 text-slate-400" />
          <div className="flex-1">
            <span className="text-sm text-slate-700 dark:text-slate-200">Supabase Baglantisi</span>
          </div>
          <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${isSupabaseConfigured ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400' : 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400'}`}>
            {isSupabaseConfigured ? 'Bagli' : 'Bagli degil'}
          </span>
        </div>
      </div>
    </div>
  );
}
