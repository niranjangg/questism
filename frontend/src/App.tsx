import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { AppShell } from './components/layout/AppShell';
import { Dashboard } from './pages/Dashboard';
import { Quests } from './pages/Quests';
import { Tasks } from './pages/Tasks';
import { LevelUpModal } from './components/gamification/LevelUpModal';
import { DeathScreen } from './components/DeathScreen';
import { SystemCursor } from './components/SystemCursor';
import { SystemNotification } from './components/gamification/SystemNotification';
import { ProjectDetailView } from './components/quests/ProjectDetailView';
import { Self } from './pages/Self';
import { AuthPage } from './pages/AuthPage';
import { OnboardingPage } from './pages/OnboardingPage';
import { useAuthStore } from './store/authStore';
import { useGameStore } from './store/gameStore';

function AnimatedRoutes() {
  const location = useLocation();
  
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/tasks" element={<Tasks />} />
        <Route path="/quests" element={<Quests />} />
        <Route path="/stats" element={<Self />} />
        <Route path="/archive" element={<div className="text-center mt-20 text-2xl font-display text-accent tracking-widest animate-pulse">Archive Coming Soon...</div>} />
      </Routes>
    </AnimatePresence>
  );
}

function App() {
  const { isAuthenticated, user, isLoading, checkAuth } = useAuthStore();
  const syncState = useGameStore((s) => s.syncState);

  const checkEndOfDay = useGameStore((s) => s.checkEndOfDay);

  useEffect(() => {
    // Only fetch on mount
    checkAuth().then(() => {
      // Automatically check for daily reset / streak update
      checkEndOfDay();
    });
  }, [checkAuth, checkEndOfDay]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background-primary flex items-center justify-center">
        <div className="font-hud text-accent tracking-widest uppercase animate-pulse">
          Connecting to System...
        </div>
      </div>
    );
  }

  const renderContent = () => {
    if (!isAuthenticated) {
      return <AuthPage />;
    }

    if (user && !user.onboardingCompleted) {
      return <OnboardingPage />;
    }

    return (
      <BrowserRouter>
        <AppShell>
          <AnimatedRoutes />
        </AppShell>
        <LevelUpModal />
        <DeathScreen />
        <ProjectDetailView />
      </BrowserRouter>
    );
  };

  return (
    <>
      <SystemCursor />
      <SystemNotification />
      {renderContent()}
    </>
  );
}

export default App;
