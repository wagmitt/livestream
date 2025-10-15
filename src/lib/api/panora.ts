interface TokenInfo {
  address: string;
  decimals: number;
  current_price: string;
}

interface FeeToken {
  tokenType: string;
  name: string;
  symbol: string;
  decimals: number;
}

interface TxData {
  function: string;
  type_arguments: string[];
  arguments: (string | number | boolean | null | (string | number | boolean | null)[][])[];
}

export interface Quote {
  toTokenAmount: string;
  priceImpact: string;
  slippagePercentage: string;
  feeAmount: string;
  feeToken: FeeToken;
  minToTokenAmount: string;
  toTokenAmountUSD: string;
  feeAmountUSD: string;
  txData?: TxData;
}

interface PanoraQuoteResponse {
  fromToken: TokenInfo;
  toToken: TokenInfo;
  fromTokenAmount: string;
  fromTokenAmountUSD: string;
  quotes: Quote[];
}

export const getPanoraQuote = async (kaptAmount: string): Promise<Quote> => {
  try {
    const headers = {
      'x-api-key': 'a4^KV_EaTf4MW#ZdvgGKX#HUD^3IFEAOV_kzpIE^3BQGA8pDnrkT7JcIy#HNlLGi',
    };

    const response = await fetch(
      `https://api.panora.exchange/swap/quote?fromTokenAddress=0x821c94e69bc7ca058c913b7b5e6b0a5c9fd1523d58723a966fb8c1f5ea888105&toTokenAddress=0xa&fromTokenAmount=${kaptAmount}`,
      { headers }
    );

    if (!response.ok) {
      throw new Error('Failed to fetch quote from Panora');
    }

    const data: PanoraQuoteResponse = await response.json();

    // Get the first quote from the quotes array
    const quote = data.quotes[0];
    if (!quote) {
      throw new Error('No quote available');
    }

    return quote;
  } catch (error) {
    console.error('Error fetching Panora quote:', error);
    throw error;
  }
};

export const getPanoraSwap = async (kaptAmount: string, walletAddress: string): Promise<Quote> => {
  try {
    const headers = {
      'x-api-key': 'a4^KV_EaTf4MW#ZdvgGKX#HUD^3IFEAOV_kzpIE^3BQGA8pDnrkT7JcIy#HNlLGi',
    };

    const response = await fetch(
      `https://api.panora.exchange/swap/quote?fromTokenAddress=0x821c94e69bc7ca058c913b7b5e6b0a5c9fd1523d58723a966fb8c1f5ea888105&toTokenAddress=0xa&fromTokenAmount=${kaptAmount}&toWalletAddress=${walletAddress}`,
      {
        method: 'POST',
        headers,
      }
    );

    if (!response.ok) {
      throw new Error('Failed to fetch quote from Panora');
    }

    const data: PanoraQuoteResponse = await response.json();

    // Get the first quote from the quotes array
    const quote = data.quotes[0];
    if (!quote) {
      throw new Error('No quote available');
    }

    return quote;
  } catch (error) {
    console.error('Error fetching Panora quote:', error);
    throw error;
  }
};
