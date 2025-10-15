'use client';

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useRef,
  type ReactNode,
} from 'react';
import { useWallet } from '@aptos-labs/wallet-adapter-react';
import { fromOctas } from '@/lib/utils/currencyConversion';
import { REFRESH_INTERVAL } from '@/settings';
import { useToast } from '@/hooks/use-toast';
import {
  getKofiProtocolData,
  type KofiProtocolData,
  type DelegationPoolStatus,
} from '@/lib/view-functions/getKofiProtocolData';
import { getHistoricalTvl, TimePeriod, TvlDataPoint } from '@/lib/graph-queries/getHistoricalTvl';

type ProtocolStats = KofiProtocolData & {
  unique_users: number;
  total_transactions: number;
  apr: number;
  tvl: number;
};

interface KofiDataContextState {
  kaptToStkaptRate: number;
  stkaptToKaptRate: number;
  stats: ProtocolStats;
  isLoading: boolean;
  refetch: () => Promise<void>;
  tvlUsd: number;
  historicalData: TvlDataPoint[];
  selectedPeriod: TimePeriod;
  setTimePeriod: (period: TimePeriod) => void;
  isChartLoading: boolean;
  exchangeRate: string;
}

const INITIAL_STATS: ProtocolStats = {
  unique_users: 0,
  total_transactions: 0,
  apr: 10, // Hardcoded for now, should be fetched from contract later
  staked_apt: '0',
  locked_kapt_supply: '0',
  total_kapt_supply: '0',
  total_stkapt_supply: '0',
  validator_status: [],
  collected_management_fees: '0',
  collected_minting_fees: '0',
  apt_price: '5',
  kapt_price: '5',
  stkapt_price: '5',
  exchange_rate: '100000000',
  tvl: 0,
};

const KofiDataContext = createContext<KofiDataContextState | undefined>(undefined);

export function KofiDataProvider({ children }: { children: ReactNode }) {
  const { connected, account, wallet } = useWallet();
  const { toast } = useToast();
  const lastFetchTimeRef = useRef(0);

  const [stats, setStats] = useState<ProtocolStats>(INITIAL_STATS);
  const [isFetchingCore, setIsFetchingCore] = useState(false);
  const [historicalData, setHistoricalData] = useState<TvlDataPoint[]>([]);
  const [isChartLoading, setIsChartLoading] = useState(false);
  const [selectedPeriod, setSelectedPeriod] = useState<TimePeriod>('7D');
  // Derived rates
  const kaptToStkaptRate = 1 / fromOctas(stats.exchange_rate);
  const stkaptToKaptRate = fromOctas(stats.exchange_rate);
  const tvlUsd = Number(stats.staked_apt) * Number(stats.apt_price);

  // Fetch frequently updated stats
  const fetchCoreStats = useCallback(async () => {
    setIsFetchingCore(true);
    try {
      const coreData: KofiProtocolData = await getKofiProtocolData();

      const totalStakedHuman = fromOctas(coreData.staked_apt);
      const lockedKaptSupplyHuman = fromOctas(coreData.locked_kapt_supply);
      const totalKaptSupplyHuman = fromOctas(coreData.total_kapt_supply);
      const totalStkaptSupplyHuman = fromOctas(coreData.total_stkapt_supply);

      const validatorStatusData: DelegationPoolStatus[] = coreData.validator_status;

      setStats(prevStats => ({
        ...prevStats,
        exchange_rate: String(coreData.exchange_rate),
        apt_price: String(fromOctas(coreData.apt_price)),
        kapt_price: String(fromOctas(coreData.kapt_price)),
        staked_apt: String(totalStakedHuman),
        locked_kapt_supply: String(lockedKaptSupplyHuman),
        total_kapt_supply: String(totalKaptSupplyHuman),
        total_stkapt_supply: String(totalStkaptSupplyHuman),
        validator_status: validatorStatusData,
        collected_management_fees: coreData.collected_management_fees,
        collected_minting_fees:
          coreData.collected_minting_fees !== null
            ? coreData.collected_minting_fees
            : INITIAL_STATS.collected_minting_fees,
      }));

      // console.table(prevStats) would cause callback to depend on stats
    } catch (error) {
      console.error('Error fetching core protocol stats:', error);
      toast({
        variant: 'error',
        title: 'Error',
        description: 'Failed to fetch protocol stats. Please try again later.',
      });
    } finally {
      setIsFetchingCore(false);
    }
  }, [toast]);

  // // Fetch less frequently updated stats
  // const fetchAuxiliaryStats = useCallback(async () => {
  //   setIsFetchingAux(true);
  //   try {
  //     const [apr] = await Promise.all([getAPR()]);

  //     setStats(prevStats => ({
  //       ...prevStats,
  //       apr: apr !== null ? apr * 100 : INITIAL_STATS.apr,
  //     }));
  //   } catch (error) {
  //     console.error('Error fetching auxiliary protocol stats:', error);
  //   } finally {
  //     setIsFetchingAux(false);
  //   }
  // }, []);

  const fetchHistoricalTvl = useCallback(async () => {
    setIsChartLoading(true);
    try {
      const historicalTvlData = await getHistoricalTvl({
        period: '7D',
      });
      setHistoricalData(historicalTvlData);

      // latest data point

      const latestTvl = historicalTvlData[historicalTvlData.length - 1];
      const latestApr = latestTvl.apr;
      // set apr
      setStats(prevStats => ({
        ...prevStats,
        apr: latestApr,
        tvl: latestTvl.value,
      }));
    } catch (error) {
      console.error('Error fetching historical TVL:', error);
      toast({
        variant: 'error',
        title: 'Error',
        description: 'Failed to fetch historical TVL data. Please try again later.',
      });
    } finally {
      setIsChartLoading(false);
    }
  }, [toast]);

  const refetch = useCallback(async () => {
    const now = Date.now();
    // Prevent fetching more often than every 2 seconds
    if (now - lastFetchTimeRef.current < 2000) {
      console.log('Skipping fetch - too soon since last fetch');
      return;
    }
    lastFetchTimeRef.current = now;
    console.log('Refetching all stats...');
    await Promise.all([fetchCoreStats(), fetchHistoricalTvl()]);
    console.log('Refetch complete.');
  }, [fetchCoreStats, fetchHistoricalTvl]);

  // Fetch all data on mount and when wallet connection/account changes
  useEffect(() => {
    if (!isFetchingCore) {
      console.log('Wallet change detected, refetching...');
      refetch();
    }
  }, [connected, account?.address, wallet?.name, isFetchingCore, refetch]);

  // Set up intervals for fetching data
  useEffect(() => {
    // Set up intervals
    const coreStatsInterval = setInterval(fetchCoreStats, REFRESH_INTERVAL);
    // const auxStatsInterval = setInterval(fetchAuxiliaryStats, REFRESH_INTERVAL * 5);
    // Clear intervals on unmount
    return () => {
      clearInterval(coreStatsInterval);
      // clearInterval(auxStatsInterval);
    };
  }, [fetchCoreStats]);

  const setTimePeriod = (period: TimePeriod) => {
    setSelectedPeriod(period);
    fetchHistoricalTvl();
  };

  return (
    <KofiDataContext.Provider
      value={{
        kaptToStkaptRate,
        stkaptToKaptRate,
        stats,
        exchangeRate: stats.exchange_rate,
        isLoading: isFetchingCore,
        refetch,
        tvlUsd,
        historicalData,
        selectedPeriod,
        setTimePeriod,
        isChartLoading,
      }}
    >
      {children}
    </KofiDataContext.Provider>
  );
}

export function useKofiData() {
  const context = useContext(KofiDataContext);
  if (context === undefined) {
    throw new Error('useKofiData must be used within a KofiDataProvider');
  }
  return context;
}
