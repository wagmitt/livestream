'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { useWallet } from '@aptos-labs/wallet-adapter-react';
import { REFRESH_INTERVAL } from '@/settings';
import { getVaultTvlAndApr } from '@/lib/graph-queries/getVaultTvlAndApr';
import { getVaultTokenAmountByAddress } from '@/lib/view-functions/getVaultTokenAmountByAddress';
import { useKofiData } from '@/context/KofiDataContext';
import { fromOctas } from '@/lib/utils/currencyConversion';

type GoblinVaultMetrics = {
  vaultId: string;
  poolId: string | null;
  tvlUSD: number; // TVL in USD
  feeAPR: number; // percent
  farmAPR: number; // percent
  totalAPR: number; // percent
  totalAPY: number; // percent
};

type GoblinFiContextState = {
  metrics: GoblinVaultMetrics;
  isLoading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  userDepositUSD: number | null;
};

const DEFAULT_VAULT_ID = '0x41cfdef11efd671cbcffa66f57716ee5698308b233359481d52d6dac34b42af2';

const INITIAL_STATE: GoblinVaultMetrics = {
  vaultId: DEFAULT_VAULT_ID,
  poolId: null,
  tvlUSD: 0,
  feeAPR: 0,
  farmAPR: 0,
  totalAPR: 0,
  totalAPY: 0,
};

const GoblinFiContext = createContext<GoblinFiContextState | undefined>(undefined);

function calculateAPYFromAPRPercent(aprPercent: number): number {
  // APR is provided as percent, e.g. 12 means 12%
  const dailyRate = aprPercent / 100 / 365;
  const apy = Math.pow(1 + dailyRate, 365) - 1;
  return apy * 100; // return percent
}

export function GoblinFiProvider({
  children,
  vaultId: providedVaultId,
}: {
  children: ReactNode;
  vaultId?: string;
}) {
  const { account } = useWallet();
  const { stats } = useKofiData();
  const [metrics, setMetrics] = useState<GoblinVaultMetrics>({
    ...INITIAL_STATE,
    vaultId: providedVaultId ?? DEFAULT_VAULT_ID,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const lastFetchRef = useRef(0);
  const [userDepositUSD, setUserDepositUSD] = useState<number | null>(null);

  const activeVaultId = useMemo(() => providedVaultId ?? DEFAULT_VAULT_ID, [providedVaultId]);

  const fetchMetrics = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await getVaultTvlAndApr({ vaultId: activeVaultId });
      const totalAPY = calculateAPYFromAPRPercent(data.totalAPR);

      setMetrics(prev => ({
        ...prev,
        vaultId: activeVaultId,
        poolId: data.poolId,
        tvlUSD: data.tvlUSD,
        feeAPR: data.feeAPR,
        farmAPR: data.farmAPR,
        totalAPR: data.totalAPR,
        totalAPY,
      }));
    } catch (error: unknown) {
      console.error('Failed to fetch GoblinFi metrics', error);
      const message = error instanceof Error ? error.message : 'Failed to fetch GoblinFi metrics';
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }, [activeVaultId]);

  const fetchUserDeposit = useCallback(async () => {
    try {
      if (!account?.address) {
        setUserDepositUSD(null);
        return;
      }
      // Get per-token on-chain amounts for the user
      const { amountA, amountB } = await getVaultTokenAmountByAddress({
        vaultId: activeVaultId,
        userAddress: account.address.toString() as `0x${string}`,
      });

      // Sum and convert from octas to APT units
      const totalInApt = fromOctas(Number(amountA)) + fromOctas(Number(amountB));

      // Multiply by apt price from Kofi data context (already human-readable)
      const priceUsd = Number(stats.apt_price || 0);
      const totalUsd = totalInApt * priceUsd;
      setUserDepositUSD(Number.isFinite(totalUsd) && totalUsd > 0 ? totalUsd : 0);
    } catch (e) {
      console.error('Failed to fetch user GoblinFi deposit', e);
      setUserDepositUSD(null);
    }
  }, [account?.address, activeVaultId, stats.apt_price]);

  const refetch = useCallback(async () => {
    const now = Date.now();
    // simple debounce: skip if called within 2 seconds
    if (now - lastFetchRef.current < 2000) return;
    lastFetchRef.current = now;
    await Promise.all([fetchMetrics(), fetchUserDeposit()]);
  }, [fetchMetrics, fetchUserDeposit]);

  useEffect(() => {
    fetchMetrics();
    fetchUserDeposit();
  }, [fetchMetrics, fetchUserDeposit]);

  useEffect(() => {
    const id = setInterval(() => {
      fetchMetrics();
      fetchUserDeposit();
    }, REFRESH_INTERVAL);
    return () => clearInterval(id);
  }, [fetchMetrics, fetchUserDeposit]);

  return (
    <GoblinFiContext.Provider
      value={{
        metrics,
        isLoading,
        error,
        refetch,
        userDepositUSD,
      }}
    >
      {children}
    </GoblinFiContext.Provider>
  );
}

export function useGoblinFi() {
  const ctx = useContext(GoblinFiContext);
  if (!ctx) {
    throw new Error('useGoblinFi must be used within a GoblinFiProvider');
  }
  return ctx;
}
