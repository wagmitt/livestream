import KOFI_PROTOCOL_DATA_ABI from '../abis/kofi-data';
import { surfClient } from '../utils/surfClient';

export type WithdrawTicket = {
  apt_amount: string;
  kapt_amount: string;
  unlock_timestamp: string;
  user: string;
  withdraw_fees: string;
  ticket_id: string;
};

export type KofiUserData = {
  apt_balance: string;
  kapt_balance: string;
  stkapt_balance: string;
  withdraw_tickets: WithdrawTicket[];
};

export const getKofiUserData = async (accountAddress: `0x${string}`): Promise<KofiUserData> => {
  const payload = (await surfClient()
    .useABI(KOFI_PROTOCOL_DATA_ABI)
    .view.getKofiUserData({
      functionArguments: [accountAddress],
      typeArguments: [],
    })) as unknown as KofiUserData[];

  return payload[0];
};
