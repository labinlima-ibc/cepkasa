import { useState } from 'react';
import { supabase } from '../../lib/supabase';
import { useApp } from '../../contexts/AppContext';
import { X, Trash2, Check } from 'lucide-react';
import type { Transaction, TransactionType } from '../../lib/types';

interface Props {
  transaction: Transaction;
  onClose: () => void;
}

export default function EditTransactionModal({ transaction, onClose }: Props) {
  const { categories, refreshData } = useApp();
  const [amount, setAmount] = useState(String(transaction.amount));
  const [type, setType] = useState<TransactionType>(transaction.type);
  const [categoryId, setCategoryId] = useState(transaction.category_id);
  const [description, setDescription] = useState(transaction.description || '');
  const [date, setDate] = useState(transaction.date);
  const [saving, setSaving] = useState(false);
  const [showDelete, setShowDelete] = useState(false);

  const filteredCategories = categories.filter(
    c => c.type === type && c.section === transaction.section
  );

  const handleSave = async () => {
    if (!amount || parseFloat(amount) <= 0) return;
    setSaving(true);
    await supabase
      .from('transactions')
      .update({ amount: parseFloat(amount), type, category_id: categoryId, description, date })
      .eq('id', transaction.id);
    await refreshData();
    onClose();
  };

  const handleDelete = async () => {
    setSaving(true);
    await supabase.from('transactions').delete().eq('id', transaction.id);
    await refreshData();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-end sm:items-center justify-center">
      <div className="bg-white dark:bg-slate-800 rounded-t-3xl sm:rounded-3xl w-full max-w-md max-h-[85vh] overflow-y-auto shadow-2xl">
        <div className="flex items-center justify-between p-4 border-b border-slate-100 dark:border-slate-700">
          <h3 className="text-lg font-bold text-slate-800 dark:text-white">Islemi Duzenle</h3>
          <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 space-y-4">
          <div className="flex gap-2">
            <button
              onClick={() => setType('income')}
              className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                type === 'income' ? 'bg-emerald-500 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-500'
              }`}
            >
              Gelir
            </button>
            <button
              onClick={() => setType('expense')}
              className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                type === 'expense' ? 'bg-red-500 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-500'
              }`}
            >
              Gider
            </button>
          </div>

          <div>
            <label className="text-xs text-slate-500 dark:text-slate-400 font-medium mb-1 block">Tutar</label>
            <input
              type="number"
              value={amount}
              onChange={e => setAmount(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-slate-800 dark:text-white text-lg font-bold focus:outline-none focus:ring-2 focus:ring-blue-500"
              step="0.01"
              min="0"
            />
          </div>

          <div>
            <label className="text-xs text-slate-500 dark:text-slate-400 font-medium mb-1 block">Kategori</label>
            <div className="grid grid-cols-4 gap-2 max-h-40 overflow-y-auto">
              {filteredCategories.map(cat => (
                <button
                  key={cat.id}
                  onClick={() => setCategoryId(cat.id)}
                  className={`py-2 px-1 rounded-xl border text-center transition-all ${
                    categoryId === cat.id
                      ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/30 ring-2 ring-blue-500/20'
                      : 'border-slate-100 dark:border-slate-700 bg-white dark:bg-slate-800'
                  }`}
                >
                  <span className="text-lg block">{cat.emoji}</span>
                  <span className="text-[9px] text-slate-600 dark:text-slate-300 font-medium block truncate">{cat.name}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs text-slate-500 dark:text-slate-400 font-medium mb-1 block">Aciklama</label>
            <input
              type="text"
              value={description}
              onChange={e => setDescription(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-slate-800 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Aciklama (istege bagli)"
            />
          </div>

          <div>
            <label className="text-xs text-slate-500 dark:text-slate-400 font-medium mb-1 block">Tarih</label>
            <input
              type="date"
              value={date}
              onChange={e => setDate(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-slate-800 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              onClick={() => setShowDelete(true)}
              className="py-3 px-4 rounded-xl border border-red-200 dark:border-red-800 text-red-500 text-sm font-medium hover:bg-red-50 dark:hover:bg-red-900/20 transition-all"
            >
              <Trash2 className="w-4 h-4" />
            </button>
            <button onClick={onClose} className="flex-1 py-3 rounded-xl bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 text-sm font-medium">
              Iptal
            </button>
            <button
              onClick={handleSave}
              disabled={saving}
              className="flex-1 py-3 rounded-xl bg-blue-500 text-white text-sm font-semibold disabled:opacity-50 flex items-center justify-center gap-1.5"
            >
              <Check className="w-4 h-4" />
              Kaydet
            </button>
          </div>
        </div>

        {showDelete && (
          <div className="fixed inset-0 z-[60] bg-black/50 flex items-center justify-center p-4">
            <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 w-full max-w-sm">
              <h4 className="text-lg font-bold text-slate-800 dark:text-white mb-2">Islemi Sil</h4>
              <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">Bu islemi silmek istedigine emin misin?</p>
              <div className="flex gap-3">
                <button onClick={() => setShowDelete(false)} className="flex-1 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-700 text-sm font-medium text-slate-600 dark:text-slate-300">
                  Iptal
                </button>
                <button onClick={handleDelete} disabled={saving} className="flex-1 py-2.5 rounded-xl bg-red-500 text-white text-sm font-medium disabled:opacity-50">
                  Sil
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
