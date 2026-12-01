import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';
import {
  clearBloggerCache,
  hasBloggerCredentials,
  isDemoModeEnabled,
  setDemoModeEnabled,
} from '../services/bloggerApi';

interface DemoModeContextValue {
  hasCredentials: boolean;
  isDemoMode: boolean;
  enableDemoMode: () => void;
  disableDemoMode: () => void;
  refreshTick: number;
  triggerRefresh: () => void;
}

const DemoModeContext = createContext<DemoModeContextValue | null>(null);

export function DemoModeProvider({ children }: { children: ReactNode }) {
  const [isDemoMode, setIsDemoMode] = useState<boolean>(() => isDemoModeEnabled());
  const [refreshTick, setRefreshTick] = useState(0);

  const enableDemoMode = useCallback(() => {
    setDemoModeEnabled(true);
    setIsDemoMode(true);
    setRefreshTick((t) => t + 1);
  }, []);

  const disableDemoMode = useCallback(() => {
    setDemoModeEnabled(false);
    setIsDemoMode(false);
    setRefreshTick((t) => t + 1);
  }, []);

  const triggerRefresh = useCallback(() => {
    clearBloggerCache();
    setRefreshTick((t) => t + 1);
  }, []);

  return (
    <DemoModeContext.Provider
      value={{
        hasCredentials: hasBloggerCredentials(),
        isDemoMode,
        enableDemoMode,
        disableDemoMode,
        refreshTick,
        triggerRefresh,
      }}
    >
      {children}
    </DemoModeContext.Provider>
  );
}

export function useDemoMode(): DemoModeContextValue {
  const ctx = useContext(DemoModeContext);
  if (!ctx) {
    throw new Error('useDemoMode must be used inside DemoModeProvider');
  }
  return ctx;
}
