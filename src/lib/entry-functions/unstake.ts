import { InputTransactionData } from '@aptos-labs/wallet-adapter-react';
import { convertAmountToOnChainBigInt } from '@/lib/utils/helpers';
import { KOFI_MODULE_ADDRESS } from '@/constants';

export type UnstakeArguments = {
  stkaptAmount: number;
};

export const unstake = (args: UnstakeArguments): InputTransactionData => {
  const { stkaptAmount } = args;
  const amountStr = stkaptAmount.toString();
  return {
    data: {
      function: `${KOFI_MODULE_ADDRESS}::gateway::unstake_entry`,
      typeArguments: [],
      functionArguments: [convertAmountToOnChainBigInt(amountStr, 8)],
    },
  };
};
