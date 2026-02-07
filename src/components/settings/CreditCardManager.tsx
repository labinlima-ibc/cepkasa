import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { formatCurrency } from '../../lib/format';
import { ArrowLeft, Plus, Trash2, X, Check, CreditCard } from 'lucide-react';
import type { CreditCard as CreditCardType } from '../../lib/types';

interface Props { onBack: () => void }

export default function CreditCardManager({ onBack }: Props) {
  const { user } = useAuth();
  const [cards, setCards] = useState<CreditCardType[]>([]);
  const [showAdd, setShowAdd] = useState(false);

  const load = async () => {
    if (!user) return;
    const { data } = await supabase.from('credit_cards').select('*').eq('user_id', user.id).order('created_at');
    if (data) setCards(data);
  };

  useEffect(() => { load(); }, [user]);

  const handleDelete = async (id: string) => {
    await supabase.from('credit_cards').delete().eq('id', id);
    setCards(prev => prev.filter(c => c.id !== id));
  };

  return (
    <div className="px-4 py-4 space-y-4">
      <div className="flex items-center gap-3">
        <button onClick={onBack} className="p-1.5 text-blue-500"><ArrowLeft className="w-5 h-5" /></button>
        <h2 className="text-lg font-bold text-slate-800 dark:text-white flex-1">Kredi Kartlari</h2>
        <button onClick={() => setShowAdd(true)} className="p-2 bg-blue-500 text-white rounded-xl"><Plus className="w-4 h-4" /></button>
      </div>

      {cards.length === 0 ? (
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 text-center shadow-sm border border-slate-100 dark:border-slate-700">
          <CreditCard className="w-10 h-10 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
          <p className="text-sm text-slate-400 dark:text-slate-500">Henuz kredi karti eklenmemis</p>
        </div>
      ) : (
        <div className="space-y-2">
          {cards.map(card => (
            <div key={card.id} className="bg-gradient-to-r from-slate-700 to-slate-800 rounded-2xl p-4 text-white shadow-lg">
              <div className="flex items-center justify-between mb-3">
                <p className="font-semibold">{card.name}</p>
                <button onClick={() => handleDelete(card.id)} className="text-white/50 hover:text-white"><Trash2 className="w-4 h-4" /></button>
              </div>
              <p className="text-lg font-bold mb-2">Limit: {formatCurrency(Number(card.card_limit))}</p>
              <div className="flex gap-4 text-xs text-white/70">
                <span>Hesap Kesim: Her ayin {card.closing_day}.'si</span>
                <span>Son Odeme: Her ayin {card.payment_day}.'si</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {showAdd && <AddCardModal onClose={() => setShowAdd(false)} onSave={load} />}
    </div>
  );
}

function AddCardModal({ onClose, onSave }: { onClose: () => void; onSave: () => Promise<void> }) {
  const { user } = useAuth();
  const [name, setName] = useState('');
  const [limit, setLimit] = useState('');
  const [closingDay, setClosingDay] = useState('1');
  const [paymentDay, setPaymentDay] = useState('10');
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!user || !name || !limit) return;
    setSaving(true);
    await supabase.from('credit_cards').insert({
      user_id: user.id, name, card_limit: parseFloat(limit),
      closing_day: parseInt(closingDay), payment_day: parseInt(paymentDay),
    });
    await onSave();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 w-full max-w-sm shadow-2xl">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-slate-800 dark:text-white">Yeni Kredi Karti</h3>
          <button onClick={onClose} className="text-slate-400"><X className="w-5 h-5" /></button>
        </div>
        <div className="space-y-3">
          <input value={name} onChange={e => setName(e.target.value)} placeholder="Kart adi (orn. Garanti Bonus)" className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-slate-800 dark:text-white text-sm" />
          <input type="number" value={limit} onChange={e => setLimit(e.target.value)} placeholder="Limit" className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-slate-800 dark:text-white text-sm" />
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-slate-500 mb-1 block">Hesap Kesim Gunu</label>
              <input type="number" value={closingDay} onChange={e => setClosingDay(e.target.value)} min="1" max="31" className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-slate-800 dark:text-white text-sm" />
            </div>
            <div>
              <label className="text-xs text-slate-500 mb-1 block">Son Odeme Gunu</label>
              <input type="number" value={paymentDay} onChange={e => setPaymentDay(e.target.value)} min="1" max="31" className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-slate-800 dark:text-white text-sm" />
            </div>
          </div>
          <button onClick={handleSave} disabled={saving || !name || !limit} className="w-full py-3 bg-blue-500 text-white rounded-xl text-sm font-semibold disabled:opacity-50 flex items-center justify-center gap-1.5">
            <Check className="w-4 h-4" /> Kaydet
          </button>
        </div>
      </div>
    </div>
  );
}
