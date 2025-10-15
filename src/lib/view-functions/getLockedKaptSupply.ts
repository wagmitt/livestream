import { AccountAddress } from '@aptos-labs/ts-sdk';
import { aptosClient } from '@/lib/utils/aptosClient';
import { KOFI_MODULE_ADDRESS } from '@/constants';

export const getLockedKaptSupply = async (): Promise<number> => {
  const supply = await aptosClient().view<[string]>({
    payload: {
      function: `${AccountAddress.from(KOFI_MODULE_ADDRESS)}::vault::get_kapt_balance`,
      typeArguments: [],
      functionArguments: [],
    },
  });

  return Number(supply[0]);
};
