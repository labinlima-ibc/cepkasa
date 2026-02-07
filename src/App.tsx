import { ThemeProvider } from './contexts/ThemeContext';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { AppProvider } from './contexts/AppContext';
import { isSupabaseConfigured } from './lib/supabase';
import SetupScreen from './components/SetupScreen';
import LoginPage from './components/LoginPage';
import AppLayout from './components/layout/AppLayout';
import OnboardingFlow from './components/OnboardingFlow';
import { Loader2 } from 'lucide-react';

function AppContent() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex items-center justify-center">
        <Loader2 className="w-10 h-10 text-blue-500 animate-spin" />
      </div>
    );
  }

  if (!user) return <LoginPage />;

  return (
    <AppProvider>
      <OnboardingFlow />
      <AppLayout />
    </AppProvider>
  );
}

export default function App() {
  if (!isSupabaseConfigured) return <SetupScreen />;

  return (
    <ThemeProvider>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </ThemeProvider>
  );
}
