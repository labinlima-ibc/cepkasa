import { lazy, Suspense } from 'react';
import TopBar from './TopBar';
import TabBar from './TabBar';
import { useApp } from '../../contexts/AppContext';
import { useKeyboardShortcuts } from '../../hooks/useKeyboardShortcuts';
import { Loader2 } from 'lucide-react';

const Dashboard = lazy(() => import('../tabs/Dashboard'));
const AddTransaction = lazy(() => import('../tabs/AddTransaction'));
const Reports = lazy(() => import('../tabs/Reports'));
const Transactions = lazy(() => import('../tabs/TransactionsList'));
const SettingsTab = lazy(() => import('../tabs/SettingsTab'));

function LoadingFallback() {
  return (
    <div className="flex items-center justify-center py-20">
      <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
    </div>
  );
}

export default function AppLayout() {
  const { activeTab } = useApp();
  useKeyboardShortcuts();

  const renderTab = () => {
    switch (activeTab) {
      case 'dashboard': return <Dashboard />;
      case 'add': return <AddTransaction />;
      case 'reports': return <Reports />;
      case 'transactions': return <Transactions />;
      case 'settings': return <SettingsTab />;
      default: return <Dashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 pb-24">
      <TopBar />
      <main className="max-w-lg mx-auto">
        <Suspense fallback={<LoadingFallback />}>
          {renderTab()}
        </Suspense>
      </main>
      <TabBar />
    </div>
  );
}
