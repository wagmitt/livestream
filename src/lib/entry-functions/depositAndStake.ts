import { InputTransactionData } from '@aptos-labs/wallet-adapter-react';
import { convertAmountToOnChainBigInt } from '@/lib/utils/helpers';
import { KOFI_MODULE_ADDRESS } from '@/constants';

export type DepositAndStakeArguments = {
  amount: number;
};

export const depositAndStake = (args: DepositAndStakeArguments): InputTransactionData => {
  const { amount } = args;

  // Convert the amount to a string with fixed precision to avoid floating point issues
  const amountStr = amount.toString();

  return {
    data: {
      function: `${KOFI_MODULE_ADDRESS}::gateway::deposit_and_stake_entry`,
      typeArguments: [],
      functionArguments: [convertAmountToOnChainBigInt(amountStr, 8)],
    },
  };
};
