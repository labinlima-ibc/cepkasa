import { useState } from 'react';
import { supabase } from '../../lib/supabase';
import { useApp } from '../../contexts/AppContext';
import { ArrowLeft, Plus, Pencil, Trash2, X, Check } from 'lucide-react';
import type { Category } from '../../lib/types';

interface Props { onBack: () => void }

export default function CategoryManager({ onBack }: Props) {
  const { categories, refreshData, section } = useApp();
  const [editCat, setEditCat] = useState<Category | null>(null);
  const [showAdd, setShowAdd] = useState(false);

  const sec = section === 'business' ? 'business' : 'personal';
  const incomeCategories = categories.filter(c => c.section === sec && c.type === 'income');
  const expenseCategories = categories.filter(c => c.section === sec && c.type === 'expense');

  const handleDelete = async (cat: Category) => {
    if (cat.is_default) return;
    await supabase.from('categories').delete().eq('id', cat.id);
    await refreshData();
  };

  return (
    <div className="px-4 py-4 space-y-4">
      <div className="flex items-center gap-3">
        <button onClick={onBack} className="p-1.5 text-blue-500"><ArrowLeft className="w-5 h-5" /></button>
        <h2 className="text-lg font-bold text-slate-800 dark:text-white flex-1">Kategoriler</h2>
        <button onClick={() => setShowAdd(true)} className="p-2 bg-blue-500 text-white rounded-xl"><Plus className="w-4 h-4" /></button>
      </div>

      {[{ title: 'Gelir Kategorileri', items: incomeCategories }, { title: 'Gider Kategorileri', items: expenseCategories }].map(group => (
        <div key={group.title} className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden">
          <div className="px-4 py-2.5 border-b border-slate-50 dark:border-slate-700">
            <p className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase">{group.title}</p>
          </div>
          <div className="divide-y divide-slate-50 dark:divide-slate-700">
            {group.items.map(cat => (
              <div key={cat.id} className="flex items-center gap-3 px-4 py-2.5">
                <span className="text-lg">{cat.emoji}</span>
                <span className="text-sm text-slate-700 dark:text-slate-200 flex-1">{cat.name}</span>
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: cat.color }} />
                <button onClick={() => setEditCat(cat)} className="p-1 text-slate-400 hover:text-blue-500"><Pencil className="w-3.5 h-3.5" /></button>
                {!cat.is_default && (
                  <button onClick={() => handleDelete(cat)} className="p-1 text-slate-400 hover:text-red-500"><Trash2 className="w-3.5 h-3.5" /></button>
                )}
              </div>
            ))}
          </div>
        </div>
      ))}

      {(editCat || showAdd) && (
        <CategoryEditModal
          category={editCat}
          section={sec}
          onClose={() => { setEditCat(null); setShowAdd(false); }}
          onSave={refreshData}
        />
      )}
    </div>
  );
}

function CategoryEditModal({ category, section, onClose, onSave }: {
  category: Category | null;
  section: string;
  onClose: () => void;
  onSave: () => Promise<void>;
}) {
  const [name, setName] = useState(category?.name || '');
  const [emoji, setEmoji] = useState(category?.emoji || '📁');
  const [color, setColor] = useState(category?.color || '#3b82f6');
  const [type, setType] = useState(category?.type || 'expense');
  const [saving, setSaving] = useState(false);

  const colors = ['#EF4444', '#F97316', '#EAB308', '#22C55E', '#10B981', '#3B82F6', '#6366F1', '#8B5CF6', '#EC4899', '#6B7280'];

  const handleSave = async () => {
    if (!name.trim()) return;
    setSaving(true);
    if (category) {
      await supabase.from('categories').update({ name, emoji, color }).eq('id', category.id);
    } else {
      await supabase.from('categories').insert({
        name, emoji, color, type, section,
        sort_order: 99, is_default: false,
      });
    }
    await onSave();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 w-full max-w-sm shadow-2xl">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-slate-800 dark:text-white">
            {category ? 'Kategori Duzenle' : 'Yeni Kategori'}
          </h3>
          <button onClick={onClose} className="text-slate-400"><X className="w-5 h-5" /></button>
        </div>
        <div className="space-y-3">
          {!category && (
            <div className="flex gap-2">
              {(['income', 'expense'] as const).map(t => (
                <button key={t} onClick={() => setType(t)} className={`flex-1 py-2 rounded-lg text-xs font-medium ${type === t ? 'bg-blue-500 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-500'}`}>
                  {t === 'income' ? 'Gelir' : 'Gider'}
                </button>
              ))}
            </div>
          )}
          <input value={emoji} onChange={e => setEmoji(e.target.value)} className="w-16 h-12 text-2xl text-center rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700" maxLength={4} />
          <input value={name} onChange={e => setName(e.target.value)} placeholder="Kategori adi" className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-slate-800 dark:text-white text-sm" />
          <div className="flex gap-2 flex-wrap">
            {colors.map(c => (
              <button key={c} onClick={() => setColor(c)} className={`w-8 h-8 rounded-full ${color === c ? 'ring-2 ring-offset-2 ring-blue-500' : ''}`} style={{ backgroundColor: c }} />
            ))}
          </div>
          <button onClick={handleSave} disabled={saving || !name.trim()} className="w-full py-3 bg-blue-500 text-white rounded-xl text-sm font-semibold disabled:opacity-50 flex items-center justify-center gap-1.5">
            <Check className="w-4 h-4" /> Kaydet
          </button>
        </div>
      </div>
    </div>
  );
}
