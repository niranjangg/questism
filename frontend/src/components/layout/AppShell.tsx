import type { ReactNode } from 'react';
import { useEffect } from 'react';
import { Navbar } from './Navbar';
import { ThemeSwitcher } from './ThemeSwitcher';
import { useLenis } from '../../hooks/useLenis';
import { useGameStore } from '../../store/gameStore';

export function AppShell({ children }: { children: ReactNode }) {
  useLenis();
  const theme = useGameStore(state => state.theme);
  const checkEndOfDay = useGameStore(state => state.checkEndOfDay);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    checkEndOfDay();
  }, [checkEndOfDay]);

  return (
    <div className="min-h-screen flex flex-col relative w-full overflow-x-hidden">
      <Navbar />
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 py-3">
        {children}
      </main>
      <div className="fixed bottom-4 right-4 z-50">
        <ThemeSwitcher />
      </div>
    </div>
  );
}
