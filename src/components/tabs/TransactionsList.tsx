import { useState, useMemo, useCallback, useRef } from 'react';
import { useApp } from '../../contexts/AppContext';
import { formatCurrency, formatFullDate, getRelativeDateLabel } from '../../lib/format';
import { Search, X, List, Trash2 } from 'lucide-react';
import EditTransactionModal from '../modals/EditTransactionModal';
import type { Transaction, TransactionType } from '../../lib/types';

const PAGE_SIZE = 50;

export default function TransactionsList() {
  const { transactions, categories, section } = useApp();
  const [typeFilter, setTypeFilter] = useState<TransactionType | 'all'>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('');
  const [search, setSearch] = useState('');
  const [editTx, setEditTx] = useState<Transaction | null>(null);
  const [deleteTx, setDeleteTx] = useState<Transaction | null>(null);
  const [page, setPage] = useState(1);
  const listRef = useRef<HTMLDivElement>(null);

  const sec = section === 'business' ? 'business' : 'personal';
  const sectionCategories = categories.filter(c => c.section === sec);

  const filtered = useMemo(() => {
    return transactions.filter(t => {
      if (t.section !== sec) return false;
      if (typeFilter !== 'all' && t.type !== typeFilter) return false;
      if (categoryFilter && t.category_id !== categoryFilter) return false;
      if (search) {
        const q = search.toLowerCase();
        const desc = (t.description || '').toLowerCase();
        const catName = (t.category?.name || '').toLowerCase();
        if (!desc.includes(q) && !catName.includes(q)) return false;
      }
      return true;
    });
  }, [transactions, sec, typeFilter, categoryFilter, search]);

  const paginated = filtered.slice(0, page * PAGE_SIZE);
  const hasMore = paginated.length < filtered.length;

  const grouped = useMemo(() => {
    const groups: { date: string; label: string; items: Transaction[] }[] = [];
    paginated.forEach(tx => {
      const existing = groups.find(g => g.date === tx.date);
      if (existing) {
        existing.items.push(tx);
      } else {
        const d = new Date(tx.date + 'T00:00:00');
        const relative = getRelativeDateLabel(tx.date);
        const label = relative
          ? `${relative} — ${formatFullDate(d)}`
          : formatFullDate(d);
        groups.push({ date: tx.date, label, items: [tx] });
      }
    });
    return groups;
  }, [paginated]);

  const totalIncome = filtered.filter(t => t.type === 'income').reduce((s, t) => s + Number(t.amount), 0);
  const totalExpense = filtered.filter(t => t.type === 'expense').reduce((s, t) => s + Number(t.amount), 0);

  const handleScroll = useCallback(() => {
    if (!listRef.current || !hasMore) return;
    const { scrollTop, scrollHeight, clientHeight } = listRef.current;
    if (scrollHeight - scrollTop - clientHeight < 200) {
      setPage(p => p + 1);
    }
  }, [hasMore]);

  const highlightText = (text: string) => {
    if (!search) return text;
    const idx = text.toLowerCase().indexOf(search.toLowerCase());
    if (idx === -1) return text;
    return (
      <>
        {text.slice(0, idx)}
        <mark className="bg-amber-200 dark:bg-amber-800 rounded px-0.5">{text.slice(idx, idx + search.length)}</mark>
        {text.slice(idx + search.length)}
      </>
    );
  };

  const isEmpty = filtered.length === 0 && !search && !categoryFilter && typeFilter === 'all';

  return (
    <div className="flex flex-col h-[calc(100vh-140px)]">
      <div className="px-4 pt-4 pb-2 space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
            placeholder="Islem ara..."
            className="w-full pl-9 pr-8 py-2.5 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 text-sm text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          {search && (
            <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex gap-2 overflow-x-auto scrollbar-hide">
          {(['all', 'income', 'expense'] as const).map(f => (
            <button
              key={f}
              onClick={() => { setTypeFilter(f); setPage(1); }}
              className={`flex-shrink-0 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                typeFilter === f ? 'bg-blue-500 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
              }`}
            >
              {f === 'all' ? 'Tumu' : f === 'income' ? 'Gelir' : 'Gider'}
            </button>
          ))}
          <select
            value={categoryFilter}
            onChange={e => { setCategoryFilter(e.target.value); setPage(1); }}
            className="flex-shrink-0 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Tum Kategoriler</option>
            {sectionCategories.map(c => (
              <option key={c.id} value={c.id}>{c.emoji} {c.name}</option>
            ))}
          </select>
        </div>
      </div>

      {isEmpty ? (
        <div className="flex-1 flex items-center justify-center px-4">
          <div className="text-center">
            <List className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
            <p className="text-slate-500 dark:text-slate-400 text-sm">Islem listesi bos. Hadi baslayalim!</p>
          </div>
        </div>
      ) : (
        <div ref={listRef} onScroll={handleScroll} className="flex-1 overflow-y-auto px-4 pb-4">
          {grouped.length === 0 && search && (
            <div className="text-center py-8">
              <p className="text-sm text-slate-400 dark:text-slate-500">Sonuc bulunamadi</p>
            </div>
          )}
          {grouped.map(group => (
            <div key={group.date} className="mb-4">
              <p className="text-xs font-semibold text-slate-400 dark:text-slate-500 mb-2">{group.label}</p>
              <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 overflow-hidden divide-y divide-slate-50 dark:divide-slate-700">
                {group.items.map(tx => (
                  <div
                    key={tx.id}
                    className="flex items-center px-3 py-3 gap-3 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-all group"
                    onClick={() => setEditTx(tx)}
                  >
                    <div
                      className="w-9 h-9 rounded-xl flex items-center justify-center text-base flex-shrink-0"
                      style={{ backgroundColor: (tx.category?.color || '#6b7280') + '15' }}
                    >
                      {tx.category?.emoji || '📁'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-700 dark:text-slate-200 truncate">
                        {highlightText(tx.category?.name || 'Kategori')}
                      </p>
                      {tx.description && (
                        <p className="text-xs text-slate-400 dark:text-slate-500 truncate">
                          {highlightText(tx.description)}
                        </p>
                      )}
                    </div>
                    <p className={`text-sm font-semibold flex-shrink-0 ${tx.type === 'income' ? 'text-emerald-500' : 'text-red-500'}`}>
                      {tx.type === 'income' ? '+' : '-'}{formatCurrency(Number(tx.amount))}
                    </p>
                    <button
                      onClick={e => { e.stopPropagation(); setDeleteTx(tx); }}
                      className="opacity-0 group-hover:opacity-100 p-1.5 text-slate-400 hover:text-red-500 transition-all"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ))}
          {hasMore && (
            <button
              onClick={() => setPage(p => p + 1)}
              className="w-full py-2 text-sm text-blue-500 font-medium"
            >
              Daha fazla yukle...
            </button>
          )}
        </div>
      )}

      <div className="px-4 py-3 bg-white dark:bg-slate-800 border-t border-slate-100 dark:border-slate-700">
        <div className="flex items-center justify-between text-xs">
          <span className="text-slate-400 dark:text-slate-500">{filtered.length} islem</span>
          <div className="flex gap-3">
            <span className="text-emerald-500 font-medium">Gelir: {formatCurrency(totalIncome)}</span>
            <span className="text-red-500 font-medium">Gider: {formatCurrency(totalExpense)}</span>
            <span className={`font-bold ${totalIncome - totalExpense >= 0 ? 'text-blue-500' : 'text-red-500'}`}>
              Net: {formatCurrency(totalIncome - totalExpense)}
            </span>
          </div>
        </div>
      </div>

      {editTx && (
        <EditTransactionModal transaction={editTx} onClose={() => setEditTx(null)} />
      )}

      {deleteTx && (
        <DeleteConfirmModal transaction={deleteTx} onClose={() => setDeleteTx(null)} />
      )}
    </div>
  );
}

function DeleteConfirmModal({ transaction, onClose }: { transaction: Transaction; onClose: () => void }) {
  const { refreshData } = useApp();
  const [loading, setLoading] = useState(false);

  const handleDelete = async () => {
    setLoading(true);
    const { supabase } = await import('../../lib/supabase');
    await supabase.from('transactions').delete().eq('id', transaction.id);
    await refreshData();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 w-full max-w-sm shadow-2xl">
        <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-2">Islemi Sil</h3>
        <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
          Bu islemi silmek istedigine emin misin?
        </p>
        <div className="flex gap-3">
          <button onClick={onClose} className="flex-1 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 text-sm font-medium">
            Iptal
          </button>
          <button onClick={handleDelete} disabled={loading} className="flex-1 py-2.5 rounded-xl bg-red-500 text-white text-sm font-medium disabled:opacity-50">
            {loading ? 'Siliniyor...' : 'Sil'}
          </button>
        </div>
      </div>
    </div>
  );
}
