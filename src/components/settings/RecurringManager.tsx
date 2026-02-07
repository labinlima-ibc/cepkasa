import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { useApp } from '../../contexts/AppContext';
import { formatCurrency } from '../../lib/format';
import { ArrowLeft, Plus, Trash2, X, Check, Play } from 'lucide-react';
import { format } from 'date-fns';
import type { RecurringTransaction, Frequency } from '../../lib/types';

interface Props { onBack: () => void }

export default function RecurringManager({ onBack }: Props) {
  const { user } = useAuth();
  const { section, refreshData } = useApp();
  const [items, setItems] = useState<RecurringTransaction[]>([]);
  const [showAdd, setShowAdd] = useState(false);

  const sec = section === 'business' ? 'business' : 'personal';

  useEffect(() => {
    if (!user) return;
    supabase.from('recurring_transactions').select('*, category:categories(*)').order('created_at', { ascending: false }).then(({ data }) => {
      if (data) setItems(data.filter((d: RecurringTransaction) => d.section === sec) as RecurringTransaction[]);
    });
  }, [user, sec]);

  const handleApply = async (item: RecurringTransaction) => {
    if (!user) return;
    await supabase.from('transactions').insert({
      user_id: user.id,
      category_id: item.category_id,
      amount: item.amount,
      type: item.type,
      section: item.section,
      description: item.description,
      date: format(new Date(), 'yyyy-MM-dd'),
    });
    await supabase.from('recurring_transactions').update({ last_applied: format(new Date(), 'yyyy-MM-dd') }).eq('id', item.id);
    await refreshData();
    if (navigator.vibrate) navigator.vibrate(50);
  };

  const handleDelete = async (id: string) => {
    await supabase.from('recurring_transactions').delete().eq('id', id);
    setItems(prev => prev.filter(i => i.id !== id));
  };

  const freqLabel = (f: Frequency) => f === 'daily' ? 'Gunluk' : f === 'weekly' ? 'Haftalik' : 'Aylik';

  return (
    <div className="px-4 py-4 space-y-4">
      <div className="flex items-center gap-3">
        <button onClick={onBack} className="p-1.5 text-blue-500"><ArrowLeft className="w-5 h-5" /></button>
        <h2 className="text-lg font-bold text-slate-800 dark:text-white flex-1">Tekrarlayan Islemler</h2>
        <button onClick={() => setShowAdd(true)} className="p-2 bg-blue-500 text-white rounded-xl"><Plus className="w-4 h-4" /></button>
      </div>

      {items.length === 0 ? (
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 text-center shadow-sm border border-slate-100 dark:border-slate-700">
          <p className="text-sm text-slate-400 dark:text-slate-500">Henuz tekrarlayan islem yok</p>
        </div>
      ) : (
        <div className="space-y-2">
          {items.map(item => (
            <div key={item.id} className="bg-white dark:bg-slate-800 rounded-2xl p-4 shadow-sm border border-slate-100 dark:border-slate-700">
              <div className="flex items-center gap-3">
                <span className="text-xl">{item.category?.emoji || '📁'}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-700 dark:text-slate-200 truncate">{item.category?.name}</p>
                  <p className="text-xs text-slate-400 dark:text-slate-500">{freqLabel(item.frequency)} — {formatCurrency(Number(item.amount))}</p>
                  {item.description && <p className="text-xs text-slate-400 dark:text-slate-500 truncate">{item.description}</p>}
                </div>
                <button onClick={() => handleApply(item)} className="p-2 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-500 rounded-xl hover:bg-emerald-100 transition-all" title="Simdi Kaydet">
                  <Play className="w-4 h-4" />
                </button>
                <button onClick={() => handleDelete(item.id)} className="p-2 text-slate-400 hover:text-red-500"><Trash2 className="w-4 h-4" /></button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showAdd && (
        <AddRecurringModal section={sec} onClose={() => setShowAdd(false)} onSave={() => {
          supabase.from('recurring_transactions').select('*, category:categories(*)').order('created_at', { ascending: false }).then(({ data }) => {
            if (data) setItems(data.filter((d: RecurringTransaction) => d.section === sec) as RecurringTransaction[]);
          });
        }} />
      )}
    </div>
  );
}

function AddRecurringModal({ section, onClose, onSave }: { section: string; onClose: () => void; onSave: () => void }) {
  const { user } = useAuth();
  const { categories } = useApp();
  const [type, setType] = useState<'income' | 'expense'>('expense');
  const [categoryId, setCategoryId] = useState('');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [frequency, setFrequency] = useState<Frequency>('monthly');
  const [dayOfMonth, setDayOfMonth] = useState('1');
  const [saving, setSaving] = useState(false);

  const filtered = categories.filter(c => c.type === type && c.section === section);

  const handleSave = async () => {
    if (!user || !categoryId || !amount) return;
    setSaving(true);
    await supabase.from('recurring_transactions').insert({
      user_id: user.id, category_id: categoryId, amount: parseFloat(amount),
      type, section, description, frequency, day_of_month: parseInt(dayOfMonth) || 1,
    });
    onSave();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-end sm:items-center justify-center">
      <div className="bg-white dark:bg-slate-800 rounded-t-3xl sm:rounded-3xl w-full max-w-md p-6 shadow-2xl max-h-[85vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-slate-800 dark:text-white">Yeni Tekrarlayan Islem</h3>
          <button onClick={onClose} className="text-slate-400"><X className="w-5 h-5" /></button>
        </div>
        <div className="space-y-3">
          <div className="flex gap-2">
            {(['income', 'expense'] as const).map(t => (
              <button key={t} onClick={() => { setType(t); setCategoryId(''); }} className={`flex-1 py-2.5 rounded-xl text-sm font-semibold ${type === t ? (t === 'income' ? 'bg-emerald-500 text-white' : 'bg-red-500 text-white') : 'bg-slate-100 dark:bg-slate-700 text-slate-500'}`}>
                {t === 'income' ? 'Gelir' : 'Gider'}
              </button>
            ))}
          </div>
          <input type="number" value={amount} onChange={e => setAmount(e.target.value)} placeholder="Tutar" className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-slate-800 dark:text-white text-sm" step="0.01" />
          <div className="grid grid-cols-4 gap-1.5 max-h-32 overflow-y-auto">
            {filtered.map(cat => (
              <button key={cat.id} onClick={() => setCategoryId(cat.id)} className={`py-2 rounded-lg border text-center ${categoryId === cat.id ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/30' : 'border-slate-100 dark:border-slate-700'}`}>
                <span className="text-lg block">{cat.emoji}</span>
                <span className="text-[9px] block truncate text-slate-600 dark:text-slate-300">{cat.name}</span>
              </button>
            ))}
          </div>
          <input value={description} onChange={e => setDescription(e.target.value)} placeholder="Aciklama" className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-slate-800 dark:text-white text-sm" />
          <div className="flex gap-2">
            {(['daily', 'weekly', 'monthly'] as const).map(f => (
              <button key={f} onClick={() => setFrequency(f)} className={`flex-1 py-2 rounded-lg text-xs font-medium ${frequency === f ? 'bg-blue-500 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-500'}`}>
                {f === 'daily' ? 'Gunluk' : f === 'weekly' ? 'Haftalik' : 'Aylik'}
              </button>
            ))}
          </div>
          {frequency === 'monthly' && (
            <input type="number" value={dayOfMonth} onChange={e => setDayOfMonth(e.target.value)} placeholder="Ayin gunu (1-31)" min="1" max="31" className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-slate-800 dark:text-white text-sm" />
          )}
          <button onClick={handleSave} disabled={saving || !categoryId || !amount} className="w-full py-3 bg-blue-500 text-white rounded-xl text-sm font-semibold disabled:opacity-50 flex items-center justify-center gap-1.5">
            <Check className="w-4 h-4" /> Kaydet
          </button>
        </div>
      </div>
    </div>
  );
}
