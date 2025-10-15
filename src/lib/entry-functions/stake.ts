import { InputTransactionData } from '@aptos-labs/wallet-adapter-react';
import { convertAmountToOnChainBigInt } from '@/lib/utils/helpers';
import { KOFI_MODULE_ADDRESS } from '@/constants';

export type StakeArguments = {
  kaptAmount: number;
};

export const stake = (args: StakeArguments): InputTransactionData => {
  const { kaptAmount } = args;
  const amountStr = kaptAmount.toString();
  return {
    data: {
      function: `${KOFI_MODULE_ADDRESS}::gateway::stake_entry`,
      typeArguments: [],
      functionArguments: [convertAmountToOnChainBigInt(amountStr, 8)],
    },
  };
};
