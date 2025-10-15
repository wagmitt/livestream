import { AccountAddress } from '@aptos-labs/ts-sdk';
import { aptosClient } from '@/lib/utils/aptosClient';
import { KOFI_MODULE_ADDRESS } from '@/constants';

export const getStakedApt = async (): Promise<number> => {
  const stakedApt = await aptosClient().view<[string]>({
    payload: {
      function: `${AccountAddress.from(KOFI_MODULE_ADDRESS)}::rewards_manager::get_staked_apt`,
      typeArguments: [],
      functionArguments: [],
    },
  });

  return Number(stakedApt[0]);
};
