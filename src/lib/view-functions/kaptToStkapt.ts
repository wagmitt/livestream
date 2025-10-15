import { AccountAddress } from '@aptos-labs/ts-sdk';
import { aptosClient } from '@/lib/utils/aptosClient';
import { KOFI_MODULE_ADDRESS } from '@/constants';
import { convertAmountFromHumanReadableToOnChain } from '@/lib/utils/helpers';

export type KaptToStkaptArguments = {
  kaptAmount: number;
};

export const kaptToStkapt = async (args: KaptToStkaptArguments): Promise<number> => {
  const { kaptAmount } = args;
  const result = await aptosClient().view<[string]>({
    payload: {
      function: `${AccountAddress.from(KOFI_MODULE_ADDRESS)}::rewards_manager::kapt_to_stkapt`,
      typeArguments: [],
      functionArguments: [convertAmountFromHumanReadableToOnChain(kaptAmount, 8)],
    },
  });

  return Number(result[0]);
};
