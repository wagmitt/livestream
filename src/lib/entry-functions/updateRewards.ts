import { InputTransactionData } from '@aptos-labs/wallet-adapter-react';
import { KOFI_MODULE_ADDRESS } from '@/constants';

export const updateRewards = (): InputTransactionData => {
  return {
    data: {
      function: `${KOFI_MODULE_ADDRESS}::gateway::update_rewards_entry`,
      typeArguments: [],
      functionArguments: [],
    },
  };
};
