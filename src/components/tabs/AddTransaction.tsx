import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { useApp } from '../../contexts/AppContext';
import { formatCurrency } from '../../lib/format';
import { Check, Delete, Calendar, ChevronDown, ChevronUp } from 'lucide-react';
import { format, subDays } from 'date-fns';
import type { TransactionType, Category } from '../../lib/types';

const RECENT_KEY = 'cepkasa-recent-categories';

function getRecentCategories(): string[] {
  try {
    return JSON.parse(localStorage.getItem(RECENT_KEY) || '[]');
  } catch { return []; }
}

function saveRecentCategory(id: string) {
  const recent = getRecentCategories().filter(r => r !== id);
  recent.unshift(id);
  localStorage.setItem(RECENT_KEY, JSON.stringify(recent.slice(0, 3)));
}

export default function AddTransaction() {
  const { user, profile } = useAuth();
  const { section, categories, refreshData, setActiveTab } = useApp();
  const [type, setType] = useState<TransactionType>('expense');
  const [amount, setAmount] = useState('0');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [showOptional, setShowOptional] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [toast, setToast] = useState('');

  const stayOnAdd = profile?.stay_on_add ?? false;

  const filteredCategories = categories.filter(
    c => c.type === type && c.section === (section === 'business' ? 'business' : 'personal')
  );

  const recentIds = getRecentCategories();
  const recentCategories = recentIds
    .map(id => filteredCategories.find(c => c.id === id))
    .filter(Boolean) as Category[];

  const handleNumpad = useCallback((key: string) => {
    setAmount(prev => {
      if (key === 'backspace') {
        const next = prev.slice(0, -1);
        return next || '0';
      }
      if (key === '.') {
        if (prev.includes('.')) return prev;
        return prev + '.';
      }
      if (prev === '0') return key;
      if (prev.includes('.') && prev.split('.')[1].length >= 2) return prev;
      return prev + key;
    });
  }, []);

  const handleSave = async () => {
    if (!user || !selectedCategory || parseFloat(amount) <= 0) return;
    setSaving(true);

    const { error } = await supabase.from('transactions').insert({
      user_id: user.id,
      category_id: selectedCategory,
      amount: parseFloat(amount),
      type,
      section: section === 'business' ? 'business' : 'personal',
      description,
      date,
    });

    if (!error) {
      saveRecentCategory(selectedCategory);
      const cat = categories.find(c => c.id === selectedCategory);
      setToast(`${formatCurrency(parseFloat(amount))} — ${cat?.name || ''} kaydedildi`);
      setShowSuccess(true);

      if (navigator.vibrate) navigator.vibrate(50);

      await refreshData();

      setTimeout(() => {
        setShowSuccess(false);
        setToast('');
        setAmount('0');
        setSelectedCategory(null);
        setDescription('');
        setDate(format(new Date(), 'yyyy-MM-dd'));
        if (!stayOnAdd) setActiveTab('dashboard');
      }, 1500);
    }
    setSaving(false);
  };

  const numpadKeys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', 'backspace'];

  useEffect(() => {
    setSelectedCategory(null);
  }, [type, section]);

  return (
    <div className="px-4 py-4 space-y-4">
      <div className="flex gap-2">
        <button
          onClick={() => setType('income')}
          className={`flex-1 py-3 rounded-xl font-semibold text-sm transition-all ${
            type === 'income'
              ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/30'
              : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
          }`}
        >
          Gelir
        </button>
        <button
          onClick={() => setType('expense')}
          className={`flex-1 py-3 rounded-xl font-semibold text-sm transition-all ${
            type === 'expense'
              ? 'bg-red-500 text-white shadow-lg shadow-red-500/30'
              : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
          }`}
        >
          Gider
        </button>
      </div>

      <div className={`rounded-2xl p-6 text-center ${
        type === 'income' ? 'bg-emerald-50 dark:bg-emerald-900/20' : 'bg-red-50 dark:bg-red-900/20'
      }`}>
        <p className={`text-3xl font-bold tracking-tight ${
          type === 'income' ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'
        }`}>
          {formatCurrency(parseFloat(amount) || 0)}
        </p>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {numpadKeys.map(key => (
          <button
            key={key}
            onClick={() => handleNumpad(key)}
            className={`py-4 rounded-xl text-lg font-semibold transition-all active:scale-95 ${
              key === 'backspace'
                ? 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 shadow-sm border border-slate-100 dark:border-slate-700'
            }`}
          >
            {key === 'backspace' ? <Delete className="w-5 h-5 mx-auto" /> : key}
          </button>
        ))}
      </div>

      {recentCategories.length > 0 && (
        <div>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mb-2">Son Kullanilanlar</p>
          <div className="flex gap-2">
            {recentCategories.map(cat => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`flex-1 py-2.5 rounded-xl border transition-all text-center ${
                  selectedCategory === cat.id
                    ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/30 ring-2 ring-blue-500/20'
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800'
                }`}
              >
                <span className="text-xl block">{cat.emoji}</span>
                <span className="text-[10px] text-slate-600 dark:text-slate-300 font-medium">{cat.name}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      <div>
        <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mb-2">Kategori Sec</p>
        <div className="grid grid-cols-4 gap-2">
          {filteredCategories.map(cat => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`py-2.5 px-1 rounded-xl border transition-all text-center relative ${
                selectedCategory === cat.id
                  ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/30 ring-2 ring-blue-500/20'
                  : 'border-slate-100 dark:border-slate-700 bg-white dark:bg-slate-800'
              }`}
            >
              {selectedCategory === cat.id && (
                <div className="absolute -top-1 -right-1 w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center">
                  <Check className="w-3 h-3 text-white" />
                </div>
              )}
              <span className="text-xl block">{cat.emoji}</span>
              <span className="text-[10px] text-slate-600 dark:text-slate-300 font-medium leading-tight block mt-0.5 truncate">
                {cat.name}
              </span>
            </button>
          ))}
        </div>
      </div>

      <button
        onClick={() => setShowOptional(!showOptional)}
        className="flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400 font-medium"
      >
        {showOptional ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        Ek Bilgiler
      </button>

      {showOptional && (
        <div className="space-y-3">
          <input
            type="text"
            value={description}
            onChange={e => setDescription(e.target.value)}
            placeholder="Aciklama (istege bagli)"
            className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-800 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-slate-400" />
              <input
                type="date"
                value={date}
                onChange={e => setDate(e.target.value)}
                className="flex-1 px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-800 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="flex gap-2">
              {[
                { label: 'Bugun', date: new Date() },
                { label: 'Dun', date: subDays(new Date(), 1) },
                { label: 'Onceki Gun', date: subDays(new Date(), 2) },
              ].map(d => (
                <button
                  key={d.label}
                  onClick={() => setDate(format(d.date, 'yyyy-MM-dd'))}
                  className={`flex-1 py-2 rounded-lg text-xs font-medium transition-all ${
                    date === format(d.date, 'yyyy-MM-dd')
                      ? 'bg-blue-500 text-white'
                      : 'bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {d.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      <button
        onClick={handleSave}
        disabled={saving || !selectedCategory || parseFloat(amount) <= 0}
        className={`w-full py-4 rounded-xl font-bold text-white text-sm transition-all flex items-center justify-center gap-2 disabled:opacity-50 ${
          type === 'income'
            ? 'bg-emerald-500 hover:bg-emerald-600 shadow-lg shadow-emerald-500/30'
            : 'bg-red-500 hover:bg-red-600 shadow-lg shadow-red-500/30'
        }`}
      >
        <Check className="w-5 h-5" />
        KAYDET
      </button>

      {showSuccess && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-800 rounded-3xl p-8 text-center shadow-2xl animate-bounce-in">
            <div className="w-16 h-16 bg-emerald-100 dark:bg-emerald-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
              <Check className="w-8 h-8 text-emerald-500" />
            </div>
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">{toast}</p>
          </div>
        </div>
      )}
    </div>
  );
}
