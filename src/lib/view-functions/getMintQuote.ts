import { AccountAddress } from '@aptos-labs/ts-sdk';
import { aptosClient } from '@/lib/utils/aptosClient';
import { KOFI_MODULE_ADDRESS } from '@/constants';

export type GetMintQuoteArguments = {
  aptAmount: number; // Amount in APT (human readable)
};

export interface GetMintQuoteReturnType {
  kaptAmount: string; // Amount of kAPT that would be minted
  fees: string; // Amount of fees
}

export const getMintQuote = async (
  args: GetMintQuoteArguments
): Promise<GetMintQuoteReturnType> => {
  const { aptAmount } = args;

  // Convert APT amount to octas (multiply by 10^8)
  const aptAmountOctas = Math.floor(aptAmount * 100000000).toString();

  const response = await aptosClient().view<[string, string]>({
    payload: {
      function: `${AccountAddress.from(KOFI_MODULE_ADDRESS)}::gateway::quote_deposit_entry`,
      typeArguments: [],
      functionArguments: [aptAmountOctas],
    },
  });

  return {
    fees: response[0], // Fees in octas
    kaptAmount: response[1], // Amount of kAPT in octas
  };
};
