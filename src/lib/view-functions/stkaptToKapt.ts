import { AccountAddress } from '@aptos-labs/ts-sdk';
import { aptosClient } from '@/lib/utils/aptosClient';
import { KOFI_MODULE_ADDRESS } from '@/constants';
import { convertAmountFromHumanReadableToOnChain } from '@/lib/utils/helpers';

export type StkaptToKaptArguments = {
  stkaptAmount: number;
};

export const stkaptToKapt = async (args: StkaptToKaptArguments): Promise<number> => {
  const { stkaptAmount } = args;
  const result = await aptosClient().view<[string]>({
    payload: {
      function: `${AccountAddress.from(KOFI_MODULE_ADDRESS)}::rewards_manager::stkapt_to_kapt`,
      typeArguments: [],
      functionArguments: [convertAmountFromHumanReadableToOnChain(stkaptAmount, 8)],
    },
  });

  return Number(result[0]);
};
