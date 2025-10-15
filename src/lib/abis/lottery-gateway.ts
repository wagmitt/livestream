import { APP_ENV } from '@/constants';

import { networkConfigs } from '@/constants';
const config = networkConfigs[APP_ENV];

const KOFI_LOTTERY_GATEWAY_ABI = {
  address: config.lotteryGatewayAddress,
  name: 'gateway',
  friends: [],
  exposed_functions: [
    {
      name: 'lottery_deposit_and_stake_entry',
      visibility: 'public',
      is_entry: true,
      is_view: false,
      generic_type_params: [],
      params: ['&signer', 'u64'],
      return: [],
    },
    {
      name: 'lottery_deposit_entry',
      visibility: 'public',
      is_entry: true,
      is_view: false,
      generic_type_params: [],
      params: ['&signer', 'u64'],
      return: [],
    },
  ],
  structs: [],
} as const;

export default KOFI_LOTTERY_GATEWAY_ABI;
