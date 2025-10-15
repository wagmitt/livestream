import { aptosClient } from '@/lib/utils/aptosClient';

export type GetAccountkAPTBalanceArguments = {
  accountAddress: string;
};

export const getAccountkAPTBalance = async (
  args: GetAccountkAPTBalanceArguments
): Promise<number> => {
  const { accountAddress } = args;
  const kaptMetadataAddress = process.env.NEXT_PUBLIC_KAPT_ADDRESS;

  if (!kaptMetadataAddress) {
    console.error('KAPT address not found in environment variables');
    return 0;
  }

  try {
    const [balanceStr] = await aptosClient().view<[string]>({
      payload: {
        function: '0x1::primary_fungible_store::balance',
        typeArguments: ['0x1::object::ObjectCore'],
        functionArguments: [accountAddress, kaptMetadataAddress],
      },
    });
    return parseInt(balanceStr, 10);
  } catch (error) {
    console.error('Error fetching kAPT balance:', error);
    return 0;
  }
};
