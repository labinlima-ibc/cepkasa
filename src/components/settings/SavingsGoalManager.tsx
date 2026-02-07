import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { formatCurrency, formatFullDate } from '../../lib/format';
import { ArrowLeft, Plus, Trash2, X, Check, Target } from 'lucide-react';
import type { SavingsGoal } from '../../lib/types';

interface Props { onBack: () => void }

export default function SavingsGoalManager({ onBack }: Props) {
  const { user } = useAuth();
  const [goals, setGoals] = useState<SavingsGoal[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [editGoal, setEditGoal] = useState<SavingsGoal | null>(null);

  const load = async () => {
    if (!user) return;
    const { data } = await supabase.from('savings_goals').select('*').eq('user_id', user.id).order('created_at');
    if (data) setGoals(data);
  };

  useEffect(() => { load(); }, [user]);

  const handleDelete = async (id: string) => {
    await supabase.from('savings_goals').delete().eq('id', id);
    setGoals(prev => prev.filter(g => g.id !== id));
  };

  return (
    <div className="px-4 py-4 space-y-4">
      <div className="flex items-center gap-3">
        <button onClick={onBack} className="p-1.5 text-blue-500"><ArrowLeft className="w-5 h-5" /></button>
        <h2 className="text-lg font-bold text-slate-800 dark:text-white flex-1">Birikim Hedefleri</h2>
        <button onClick={() => setShowAdd(true)} className="p-2 bg-blue-500 text-white rounded-xl"><Plus className="w-4 h-4" /></button>
      </div>

      {goals.length === 0 ? (
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 text-center shadow-sm border border-slate-100 dark:border-slate-700">
          <Target className="w-10 h-10 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
          <p className="text-sm text-slate-400 dark:text-slate-500">Henuz birikim hedefi yok</p>
        </div>
      ) : (
        <div className="space-y-3">
          {goals.map(goal => {
            const pct = Number(goal.target_amount) > 0 ? (Number(goal.current_amount) / Number(goal.target_amount)) * 100 : 0;
            return (
              <div key={goal.id} className="bg-white dark:bg-slate-800 rounded-2xl p-4 shadow-sm border border-slate-100 dark:border-slate-700">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200">{goal.name}</h3>
                  <button onClick={() => handleDelete(goal.id)} className="text-slate-400 hover:text-red-500"><Trash2 className="w-4 h-4" /></button>
                </div>
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-2">
                  <span>{formatCurrency(Number(goal.current_amount))} / {formatCurrency(Number(goal.target_amount))}</span>
                  <span>{pct.toFixed(0)}%</span>
                </div>
                <div className="h-2.5 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden mb-2">
                  <div className="h-full rounded-full bg-amber-500 transition-all" style={{ width: `${Math.min(pct, 100)}%` }} />
                </div>
                {goal.deadline && (
                  <p className="text-[10px] text-slate-400 dark:text-slate-500">Hedef: {formatFullDate(new Date(goal.deadline + 'T00:00:00'))}</p>
                )}
                <button
                  onClick={() => setEditGoal(goal)}
                  className="mt-2 text-xs text-blue-500 font-medium"
                >
                  Tutari Guncelle
                </button>
              </div>
            );
          })}
        </div>
      )}

      {(showAdd || editGoal) && (
        <GoalModal
          goal={editGoal}
          onClose={() => { setShowAdd(false); setEditGoal(null); }}
          onSave={load}
        />
      )}
    </div>
  );
}

function GoalModal({ goal, onClose, onSave }: { goal: SavingsGoal | null; onClose: () => void; onSave: () => Promise<void> }) {
  const { user } = useAuth();
  const [name, setName] = useState(goal?.name || '');
  const [targetAmount, setTargetAmount] = useState(goal ? String(goal.target_amount) : '');
  const [currentAmount, setCurrentAmount] = useState(goal ? String(goal.current_amount) : '0');
  const [deadline, setDeadline] = useState(goal?.deadline || '');
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!user) return;
    setSaving(true);
    if (goal) {
      await supabase.from('savings_goals').update({
        name, target_amount: parseFloat(targetAmount) || 0,
        current_amount: parseFloat(currentAmount) || 0, deadline: deadline || null,
      }).eq('id', goal.id);
    } else {
      await supabase.from('savings_goals').insert({
        user_id: user.id, name, target_amount: parseFloat(targetAmount) || 0,
        current_amount: parseFloat(currentAmount) || 0, deadline: deadline || null,
      });
    }
    await onSave();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 w-full max-w-sm shadow-2xl">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-slate-800 dark:text-white">{goal ? 'Hedef Duzenle' : 'Yeni Hedef'}</h3>
          <button onClick={onClose} className="text-slate-400"><X className="w-5 h-5" /></button>
        </div>
        <div className="space-y-3">
          <input value={name} onChange={e => setName(e.target.value)} placeholder="Hedef adi" className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-slate-800 dark:text-white text-sm" />
          <input type="number" value={targetAmount} onChange={e => setTargetAmount(e.target.value)} placeholder="Hedef tutar" className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-slate-800 dark:text-white text-sm" />
          <input type="number" value={currentAmount} onChange={e => setCurrentAmount(e.target.value)} placeholder="Mevcut tutar" className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-slate-800 dark:text-white text-sm" />
          <input type="date" value={deadline} onChange={e => setDeadline(e.target.value)} className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-slate-800 dark:text-white text-sm" />
          <button onClick={handleSave} disabled={saving || !name || !targetAmount} className="w-full py-3 bg-blue-500 text-white rounded-xl text-sm font-semibold disabled:opacity-50 flex items-center justify-center gap-1.5">
            <Check className="w-4 h-4" /> Kaydet
          </button>
        </div>
      </div>
    </div>
  );
}
