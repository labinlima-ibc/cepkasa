import { formatCurrencyShort } from '../../lib/format';
import type { Category } from '../../lib/types';

interface Props {
  items: { category: Category; total: number; count: number }[];
  title: string;
}

export default function TopCategories({ items, title }: Props) {
  if (items.length === 0) return null;

  return (
    <div>
      <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-2">{title}</h3>
      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
        {items.map(item => (
          <div
            key={item.category.id}
            className="flex-shrink-0 bg-white dark:bg-slate-800 rounded-xl px-3 py-2 shadow-sm border border-slate-100 dark:border-slate-700 flex items-center gap-2"
          >
            <span className="text-base">{item.category.emoji}</span>
            <div>
              <p className="text-xs font-medium text-slate-600 dark:text-slate-300 whitespace-nowrap">{item.category.name}</p>
              <p className="text-xs font-bold text-red-500">{formatCurrencyShort(item.total)}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
