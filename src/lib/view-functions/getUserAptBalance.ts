import { aptosClient } from '../utils/aptosClient';

export type AptBalance = {
  balance: string;
};

export type GetBalanceArguments = {
  userAddress: `0x${string}`;
};

// Define type for the coin resource data
type CoinStoreResource = {
  data: {
    coin: {
      value: string;
    };
  };
};

export const getUserAptBalance = async (args: GetBalanceArguments): Promise<AptBalance> => {
  const { userAddress } = args || {};

  try {
    const resources = await aptosClient().getAccountResources({
      accountAddress: userAddress,
    });

    // Find the coin resource with the APT type
    const aptosCoinResource = resources.find(
      r => r.type === '0x1::coin::CoinStore<0x1::aptos_coin::AptosCoin>'
    ) as CoinStoreResource | undefined;

    // Return the balance as a string
    if (aptosCoinResource && aptosCoinResource.data?.coin?.value) {
      return { balance: aptosCoinResource.data.coin.value };
    }

    // Return 0 if no APT coin resource found
    return { balance: '0' };
  } catch (error) {
    console.error('Error fetching APT balance:', error);
    return { balance: '0' };
  }
};
