import { useEffect } from 'react';
import { useApp } from '../contexts/AppContext';
import type { TabId } from '../lib/types';

export function useKeyboardShortcuts() {
  const { setActiveTab, section, setSection } = useApp();

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT') return;

      const tabMap: Record<string, TabId> = {
        '1': 'dashboard',
        '2': 'reports',
        '3': 'add',
        '4': 'transactions',
        '5': 'settings',
      };

      if (tabMap[e.key]) {
        e.preventDefault();
        setActiveTab(tabMap[e.key]);
        return;
      }

      if (e.key === 'n' || e.key === 'N') {
        e.preventDefault();
        setActiveTab('add');
        return;
      }

      if (e.key === 'b' || e.key === 'B') {
        e.preventDefault();
        setSection(section === 'business' ? 'personal' : 'business');
        return;
      }

      if (e.key === 'Escape') {
        const modals = document.querySelectorAll('[class*="fixed inset-0"]');
        if (modals.length > 0) {
          const closeBtn = modals[modals.length - 1].querySelector('button');
          closeBtn?.click();
        }
      }
    };

    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [setActiveTab, section, setSection]);
}
