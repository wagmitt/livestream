import { InputTransactionData } from '@aptos-labs/wallet-adapter-react';
import { convertAmountToOnChainBigInt } from '@/lib/utils/helpers';
import { KOFI_MODULE_ADDRESS } from '@/constants';

export type UnstakeAndRequestWithdrawalArguments = {
  stkaptAmount: number;
};

export const unstakeAndRequestWithdrawal = (
  args: UnstakeAndRequestWithdrawalArguments
): InputTransactionData => {
  const { stkaptAmount } = args;

  // Convert the amount to a string with fixed precision to avoid floating point issues
  const amountStr = stkaptAmount.toString();

  return {
    data: {
      function: `${KOFI_MODULE_ADDRESS}::gateway::unstake_and_request_withdrawal_entry`,
      typeArguments: [],
      functionArguments: [convertAmountToOnChainBigInt(amountStr, 8)],
    },
  };
};
