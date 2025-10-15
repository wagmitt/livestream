import { AccountAddress } from '@aptos-labs/ts-sdk';
import { aptosClient } from '@/lib/utils/aptosClient';
import { KOFI_MODULE_ADDRESS } from '@/constants';

export const getLastUpdateTimestamp = async (): Promise<number> => {
  const timestamp = await aptosClient().view<[string]>({
    payload: {
      function: `${AccountAddress.from(KOFI_MODULE_ADDRESS)}::rewards_manager::get_last_update_timestamp`,
      typeArguments: [],
      functionArguments: [],
    },
  });

  return Number(timestamp[0]);
};
