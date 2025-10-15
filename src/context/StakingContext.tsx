'use client';

import { createContext, useContext, useState } from 'react';

export type StakingMode = 'mint' | 'withdraw' | 'stake';

interface StakingContextType {
  mode: StakingMode;
  setMode: (mode: StakingMode) => void;
}

const StakingContext = createContext<StakingContextType | undefined>(undefined);

export function StakingProvider({ children }: { children: React.ReactNode }) {
  const [mode, setMode] = useState<StakingMode>('mint');

  return <StakingContext.Provider value={{ mode, setMode }}>{children}</StakingContext.Provider>;
}

export function useStaking() {
  const context = useContext(StakingContext);
  if (context === undefined) {
    throw new Error('useStaking must be used within a StakingProvider');
  }
  return context;
}
