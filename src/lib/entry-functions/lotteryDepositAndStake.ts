import KOFI_LOTTERY_GATEWAY_ABI from '../abis/lottery-gateway';
import { createEntryPayload, EntryPayload } from '@thalalabs/surf';

export type DepositArguments = {
  amount: number;
};

export const deposit = async (args: DepositArguments): Promise<EntryPayload> => {
  const { amount } = args;

  const payload = createEntryPayload(KOFI_LOTTERY_GATEWAY_ABI, {
    function: 'lottery_deposit_and_stake_entry',
    functionArguments: [amount],
    typeArguments: [],
  });

  return payload;
};
