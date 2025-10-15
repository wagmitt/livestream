import KOFI_PROTOCOL_DATA_ABI from '../abis/kofi-data';
import { surfClient } from '../utils/surfClient';

export type DelegationPoolStatus = {
  active_stake: string;
  inactive_stake: string;
  pending_inactive_stake: string;
};

export type KofiProtocolData = {
  exchange_rate: string;
  staked_apt: string;
  locked_kapt_supply: string;
  total_kapt_supply: string;
  total_stkapt_supply: string;
  validator_status: DelegationPoolStatus[]; // Assuming any type for vector, replace with appropriate type if known
  collected_management_fees: string;
  collected_minting_fees: string;
  apt_price: string;
  kapt_price: string;
  stkapt_price: string;
};

export const getKofiProtocolData = async (): Promise<KofiProtocolData> => {
  const payload = (await surfClient().useABI(KOFI_PROTOCOL_DATA_ABI).view.getKofiProtocolData({
    functionArguments: [],
    typeArguments: [],
  })) as unknown as KofiProtocolData[];

  return payload[0];
};
