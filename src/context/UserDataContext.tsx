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

import { getKofiUserData, type WithdrawTicket } from '@/lib/view-functions/getKofiUserData';
import type { TokenBalances, UserDataContextState } from '@/types';
import { REFRESH_INTERVAL } from '@/settings';

const UserDataContext = createContext<UserDataContextState | undefined>(undefined);

const INITIAL_BALANCES: TokenBalances = {
  apt: null,
  kapt: null,
  stkapt: null,
};

export function UserDataProvider({ children }: { children: ReactNode }) {
  const { connected, account } = useWallet();
  const [balances, setBalances] = useState<TokenBalances>(INITIAL_BALANCES);
  const [withdrawTickets, setWithdrawTickets] = useState<WithdrawTicket[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isRefetching, setIsRefetching] = useState(false);
  const [lastRefetchTime, setLastRefetchTime] = useState(0);
  const initialFetchRef = useRef(false);

  // Minimum time between refetch calls in milliseconds (to prevent rapid successive calls)
  const DEBOUNCE_TIME = 2000; // 2 seconds

  const fetchUserData = useCallback(async () => {
    if (!connected || !account?.address) {
      setBalances(INITIAL_BALANCES);
      setWithdrawTickets([]);
      return;
    }

    try {
      // Get all user data in a single call with formatted withdraw tickets
      const userData = await getKofiUserData(account.address.toString());

      setBalances({
        apt: userData.apt_balance ? parseFloat(userData.apt_balance) : null,
        kapt: userData.kapt_balance ? parseFloat(userData.kapt_balance) : null,
        stkapt: userData.stkapt_balance ? parseFloat(userData.stkapt_balance) : null,
      });

      // Update withdraw tickets using the formatted tickets from the enhanced function
      setWithdrawTickets(userData.withdraw_tickets);
    } catch (error) {
      console.error('Error fetching user data:', error);
    }
  }, [connected, account?.address]);

  const refetch = useCallback(async () => {
    const now = Date.now();

    // Debounce mechanism to prevent multiple rapid calls
    if (isRefetching || now - lastRefetchTime < DEBOUNCE_TIME) {
      return;
    }

    setIsRefetching(true);
    setIsLoading(true);

    try {
      await Promise.all([fetchUserData()]);
      setLastRefetchTime(Date.now());
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
      setIsRefetching(false);
    }
  }, [fetchUserData, isRefetching, lastRefetchTime]);

  // Initial data load when wallet connects
  useEffect(() => {
    if (!initialFetchRef.current) {
      initialFetchRef.current = true;

      // Fetch wallet-dependent data if connected
      if (connected && account?.address) {
        fetchUserData();
      }
    }
  }, [connected, account?.address, fetchUserData]);

  // Fetch data when wallet connection changes
  useEffect(() => {
    if (connected && account?.address) {
      refetch();
    } else {
      // Reset wallet-dependent data when disconnected
      setBalances(INITIAL_BALANCES);
      setWithdrawTickets([]);
    }
  }, [connected, account?.address, refetch]);

  // Set up periodic refresh intervals
  useEffect(() => {
    // Set up wallet-dependent data refresh only when connected
    let dataInterval: NodeJS.Timeout | null = null;
    if (connected && account?.address) {
      dataInterval = setInterval(() => {
        fetchUserData();
      }, REFRESH_INTERVAL);
    }

    return () => {
      if (dataInterval) clearInterval(dataInterval);
    };
  }, [connected, account?.address, fetchUserData]);

  return (
    <UserDataContext.Provider
      value={{
        balances,
        withdrawTickets,
        isLoading,
        refetch,
      }}
    >
      {children}
    </UserDataContext.Provider>
  );
}

export function useUserData() {
  const context = useContext(UserDataContext);
  if (context === undefined) {
    throw new Error('useUserData must be used within a UserDataProvider');
  }
  return context;
}
