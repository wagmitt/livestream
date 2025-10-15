import { WithdrawTicket } from "@/lib/view-functions/getKofiUserData";

export type BigNumber = number | string;

export interface TokenBalances {
  apt: number | null;
  kapt: number | null;
  stkapt: number | null;
}

export interface TokenPrices {
  apt: string | null;
  kapt: string | null;
  stkapt: string | null;
}

export interface UserDataContextState {
  balances: TokenBalances;
  withdrawTickets: WithdrawTicket[];
  isLoading: boolean;
  refetch: () => Promise<void>;
}
