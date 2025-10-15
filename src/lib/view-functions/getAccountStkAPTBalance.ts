import { aptosClient } from '@/lib/utils/aptosClient';

interface GetAccountStkAPTBalanceArguments {
  accountAddress: string;
}

export const getAccountStkAPTBalance = async (
  args: GetAccountStkAPTBalanceArguments
): Promise<number> => {
  const { accountAddress } = args;
  const stkaptMetadataAddress = process.env.NEXT_PUBLIC_STKAPT_ADDRESS;

  if (!stkaptMetadataAddress) {
    return 0;
  }

  try {
    const [balanceStr] = await aptosClient().view<[string]>({
      payload: {
        function: '0x1::primary_fungible_store::balance',
        typeArguments: ['0x1::object::ObjectCore'],
        functionArguments: [accountAddress, stkaptMetadataAddress],
      },
    });
    return parseInt(balanceStr, 10);
  } catch (error) {
    console.error(error);
    return 0;
  }
};
