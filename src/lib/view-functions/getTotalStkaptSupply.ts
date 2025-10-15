import { AccountAddress } from '@aptos-labs/ts-sdk';
import { aptosClient } from '@/lib/utils/aptosClient';
import { KOFI_MODULE_ADDRESS } from '@/constants';

export const getTotalStkaptSupply = async (): Promise<number> => {
  const supply = await aptosClient().view<[string]>({
    payload: {
      function: `${AccountAddress.from(KOFI_MODULE_ADDRESS)}::stkAPT_coin::total_supply`,
      typeArguments: [],
      functionArguments: [],
    },
  });

  return Number(supply[0]);
};
