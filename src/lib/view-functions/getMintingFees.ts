import { AccountAddress } from '@aptos-labs/ts-sdk';
import { aptosClient } from '@/lib/utils/aptosClient';
import { KOFI_MODULE_ADDRESS } from '@/constants';

export const getMintingFees = async (): Promise<string> => {
  const response = await aptosClient().view<[string]>({
    payload: {
      function: `${AccountAddress.from(KOFI_MODULE_ADDRESS)}::minting_manager::get_minting_fees`,
      typeArguments: [],
      functionArguments: [],
    },
  });
  return response[0];
};
