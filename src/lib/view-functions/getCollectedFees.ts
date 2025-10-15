import { AccountAddress } from '@aptos-labs/ts-sdk';
import { aptosClient } from '@/lib/utils/aptosClient';
import { KOFI_MODULE_ADDRESS } from '@/constants';

export const getCollectedFees = async (): Promise<string> => {
  const response = await aptosClient().view<[string]>({
    payload: {
      function: `${AccountAddress.from(KOFI_MODULE_ADDRESS)}::rewards_manager::get_total_management_fees`,
      typeArguments: [],
      functionArguments: [],
    },
  });

  return response[0];
};
