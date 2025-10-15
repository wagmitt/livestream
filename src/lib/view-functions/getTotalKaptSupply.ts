import { AccountAddress } from '@aptos-labs/ts-sdk';
import { aptosClient } from '@/lib/utils/aptosClient';
import { KOFI_MODULE_ADDRESS } from '@/constants';

export const getTotalKaptSupply = async (): Promise<number> => {
  const supply = await aptosClient().view<[string]>({
    payload: {
      function: `${AccountAddress.from(KOFI_MODULE_ADDRESS)}::kAPT_coin::total_supply`,
      typeArguments: [],
      functionArguments: [],
    },
  });

  return Number(supply[0]);
};
