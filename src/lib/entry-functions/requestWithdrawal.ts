import { InputTransactionData } from '@aptos-labs/wallet-adapter-react';
import { convertAmountToOnChainBigInt } from '@/lib/utils/helpers';
import { KOFI_MODULE_ADDRESS } from '@/constants';

export type RequestWithdrawalArguments = {
  kaptAmount: number;
};

export const requestWithdrawal = (args: RequestWithdrawalArguments): InputTransactionData => {
  const { kaptAmount } = args;

  // Convert the amount to a string with fixed precision to avoid floating point issues
  const amountStr = kaptAmount.toString();

  return {
    data: {
      function: `${KOFI_MODULE_ADDRESS}::gateway::request_withdrawal_entry`,
      typeArguments: [],
      functionArguments: [convertAmountToOnChainBigInt(amountStr, 8)],
    },
  };
};
