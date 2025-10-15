import { InputTransactionData } from '@aptos-labs/wallet-adapter-react';
// Internal utils
import { convertAmountToOnChainBigInt } from '@/lib/utils/helpers';
import { KOFI_MODULE_ADDRESS } from '@/constants';

export type DepositArguments = {
  amount: number;
};

export const deposit = (args: DepositArguments): InputTransactionData => {
  const { amount } = args;

  // Convert the amount to a string with fixed precision to avoid floating point issues
  const amountStr = amount.toString();

  return {
    data: {
      function: `${KOFI_MODULE_ADDRESS}::gateway::deposit_entry`,
      typeArguments: [],
      functionArguments: [convertAmountToOnChainBigInt(amountStr, 8)],
    },
  };
};
