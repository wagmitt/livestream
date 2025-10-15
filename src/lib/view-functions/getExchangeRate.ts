import { AccountAddress } from '@aptos-labs/ts-sdk';
import { aptosClient } from '@/lib/utils/aptosClient';
import { KOFI_MODULE_ADDRESS } from '@/constants';

export const getExchangeRate = async (): Promise<number> => {
  const exchangeRate = await aptosClient().view<[string]>({
    payload: {
      function: `${AccountAddress.from(KOFI_MODULE_ADDRESS)}::rewards_manager::get_exchange_rate`,
      typeArguments: [],
      functionArguments: [],
    },
  });

  return Number(exchangeRate[0]);
};
