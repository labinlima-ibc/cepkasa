import { useApp } from '../../contexts/AppContext';
import { useDashboardData } from '../../hooks/useDashboardData';
import SummaryCards from '../dashboard/SummaryCards';
import DailyChart from '../dashboard/DailyChart';
import RecentTransactions from '../dashboard/RecentTransactions';
import TopCategories from '../dashboard/TopCategories';
import QuickInsights from '../dashboard/QuickInsights';
import BusinessCards from '../dashboard/BusinessCards';
import PersonalCards from '../dashboard/PersonalCards';
import MonthlySummaryCard from '../dashboard/MonthlySummaryCard';
import EmptyDashboard from '../dashboard/EmptyDashboard';

export default function Dashboard() {
  const { section, loadingData } = useApp();
  const data = useDashboardData();

  if (loadingData) return null;

  const hasData = data.transactionCount > 0;

  return (
    <div className="px-4 py-4 space-y-4">
      <MonthlySummaryCard />
      <SummaryCards
        income={data.totalIncome}
        expense={data.totalExpense}
        balance={data.balance}
      />

      {!hasData ? (
        <EmptyDashboard />
      ) : (
        <>
          <DailyChart data={data.dailyData} />

          {data.balanceChange !== 0 && (
            <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 shadow-sm border border-slate-100 dark:border-slate-700">
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Bu ay gecen aya gore:{' '}
                <span className={data.balanceChange >= 0 ? 'text-emerald-500 font-semibold' : 'text-red-500 font-semibold'}>
                  {data.balanceChange >= 0 ? '+' : ''}{new Intl.NumberFormat('tr-TR').format(Math.round(data.balanceChange))} TL
                  ({data.balanceChangePct >= 0 ? '+' : ''}{data.balanceChangePct.toFixed(0)}%)
                </span>
              </p>
            </div>
          )}

          {section === 'business' && <BusinessCards data={data} />}
          {section === 'personal' && <PersonalCards />}

          <TopCategories items={data.topExpenseCategories} title="En Cok Harcama" />

          <RecentTransactions
            transactions={data.recentTransactions}
            onViewAll={() => {}}
          />

          <QuickInsights
            topCategory={data.topExpenseCategories[0]}
            count={data.transactionCount}
          />
        </>
      )}
    </div>
  );
}
