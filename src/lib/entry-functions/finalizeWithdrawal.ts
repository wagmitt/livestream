import { InputTransactionData } from '@aptos-labs/wallet-adapter-react';
import { KOFI_MODULE_ADDRESS } from '@/constants';

export type FinalizeWithdrawalArguments = {
  withdrawalIds: number[];
};

export const finalizeWithdrawal = (args: FinalizeWithdrawalArguments): InputTransactionData => {
  const { withdrawalIds } = args;
  return {
    data: {
      function: `${KOFI_MODULE_ADDRESS}::gateway::finalize_withdrawals_entry`,
      typeArguments: [],
      functionArguments: [withdrawalIds],
    },
  };
};
