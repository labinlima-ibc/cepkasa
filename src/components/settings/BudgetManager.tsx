import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { useApp } from '../../contexts/AppContext';
import { formatCurrency } from '../../lib/format';
import { ArrowLeft, Plus, Trash2, X, Check } from 'lucide-react';
import type { Budget, Category } from '../../lib/types';

interface Props { onBack: () => void }

export default function BudgetManager({ onBack }: Props) {
  const { user } = useAuth();
  const { categories } = useApp();
  const [budgets, setBudgets] = useState<(Budget & { category?: Category })[]>([]);
  const [showAdd, setShowAdd] = useState(false);

  const load = async () => {
    if (!user) return;
    const { data } = await supabase.from('budgets').select('*, category:categories(*)').eq('user_id', user.id);
    if (data) setBudgets(data as (Budget & { category?: Category })[]);
  };

  useEffect(() => { load(); }, [user]);

  const handleDelete = async (id: string) => {
    await supabase.from('budgets').delete().eq('id', id);
    setBudgets(prev => prev.filter(b => b.id !== id));
  };

  const personalExpenseCategories = categories.filter(c => c.section === 'personal' && c.type === 'expense');
  const existingCategoryIds = budgets.map(b => b.category_id);
  const availableCategories = personalExpenseCategories.filter(c => !existingCategoryIds.includes(c.id));

  return (
    <div className="px-4 py-4 space-y-4">
      <div className="flex items-center gap-3">
        <button onClick={onBack} className="p-1.5 text-blue-500"><ArrowLeft className="w-5 h-5" /></button>
        <h2 className="text-lg font-bold text-slate-800 dark:text-white flex-1">Butce Limitleri</h2>
        {availableCategories.length > 0 && (
          <button onClick={() => setShowAdd(true)} className="p-2 bg-blue-500 text-white rounded-xl"><Plus className="w-4 h-4" /></button>
        )}
      </div>

      {budgets.length === 0 ? (
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 text-center shadow-sm border border-slate-100 dark:border-slate-700">
          <p className="text-sm text-slate-400 dark:text-slate-500">Henuz butce limiti belirlenmemis</p>
        </div>
      ) : (
        <div className="space-y-2">
          {budgets.map(b => (
            <div key={b.id} className="bg-white dark:bg-slate-800 rounded-2xl p-4 shadow-sm border border-slate-100 dark:border-slate-700 flex items-center gap-3">
              <span className="text-xl">{b.category?.emoji || '📁'}</span>
              <div className="flex-1">
                <p className="text-sm font-medium text-slate-700 dark:text-slate-200">{b.category?.name}</p>
                <p className="text-xs text-slate-400 dark:text-slate-500">{formatCurrency(Number(b.monthly_limit))} / ay</p>
              </div>
              <button onClick={() => handleDelete(b.id)} className="text-slate-400 hover:text-red-500"><Trash2 className="w-4 h-4" /></button>
            </div>
          ))}
        </div>
      )}

      {showAdd && (
        <AddBudgetModal
          categories={availableCategories}
          onClose={() => setShowAdd(false)}
          onSave={load}
        />
      )}
    </div>
  );
}

function AddBudgetModal({ categories, onClose, onSave }: { categories: Category[]; onClose: () => void; onSave: () => Promise<void> }) {
  const { user } = useAuth();
  const [categoryId, setCategoryId] = useState('');
  const [limit, setLimit] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!user || !categoryId || !limit) return;
    setSaving(true);
    await supabase.from('budgets').insert({
      user_id: user.id, category_id: categoryId, monthly_limit: parseFloat(limit),
    });
    await onSave();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 w-full max-w-sm shadow-2xl">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-slate-800 dark:text-white">Butce Limiti Ekle</h3>
          <button onClick={onClose} className="text-slate-400"><X className="w-5 h-5" /></button>
        </div>
        <div className="space-y-3">
          <div className="grid grid-cols-3 gap-2 max-h-40 overflow-y-auto">
            {categories.map(cat => (
              <button key={cat.id} onClick={() => setCategoryId(cat.id)} className={`py-2 rounded-xl border text-center ${categoryId === cat.id ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/30' : 'border-slate-100 dark:border-slate-700'}`}>
                <span className="text-lg block">{cat.emoji}</span>
                <span className="text-[9px] block truncate text-slate-600 dark:text-slate-300">{cat.name}</span>
              </button>
            ))}
          </div>
          <input type="number" value={limit} onChange={e => setLimit(e.target.value)} placeholder="Aylik limit" className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-slate-800 dark:text-white text-sm" />
          <button onClick={handleSave} disabled={saving || !categoryId || !limit} className="w-full py-3 bg-blue-500 text-white rounded-xl text-sm font-semibold disabled:opacity-50 flex items-center justify-center gap-1.5">
            <Check className="w-4 h-4" /> Kaydet
          </button>
        </div>
      </div>
    </div>
  );
}
