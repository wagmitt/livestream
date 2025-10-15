import { APP_ENV } from '@/constants';

import { networkConfigs } from '@/constants';
const config = networkConfigs[APP_ENV];

const KOFI_PROTOCOL_DATA_ABI = {
  address: config.dataAddress,
  name: 'gateway',
  friends: [],
  exposed_functions: [
    {
      name: 'getKofiProtocolData',
      visibility: 'public',
      is_entry: false,
      is_view: true,
      generic_type_params: [],
      params: [],
      return: [`${config.dataAddress}::gateway::KofiProtocolData`],
    },
    {
      name: 'getKofiUserData',
      visibility: 'public',
      is_entry: false,
      is_view: true,
      generic_type_params: [],
      params: ['address'],
      return: [`${config.dataAddress}::gateway::KofiUserData`],
    },
  ],
  structs: [
    {
      name: 'KofiProtocolData',
      is_native: false,
      is_event: false,
      abilities: ['drop', 'store'],
      generic_type_params: [],
      fields: [
        {
          name: 'exchange_rate',
          type: 'u256',
        },
        {
          name: 'staked_apt',
          type: 'u64',
        },
        {
          name: 'locked_kapt_supply',
          type: 'u64',
        },
        {
          name: 'total_kapt_supply',
          type: 'u128',
        },
        {
          name: 'total_stkapt_supply',
          type: 'u128',
        },
        {
          name: 'validator_status',
          type: `vector<${config.kofiModuleAddress}::delegation_manager::DelegationPoolStatus>`,
        },
        {
          name: 'collected_management_fees',
          type: 'u64',
        },
        {
          name: 'collected_minting_fees',
          type: 'u64',
        },
        {
          name: 'apt_price',
          type: 'u64',
        },
        {
          name: 'kapt_price',
          type: 'u64',
        },
        {
          name: 'stkapt_price',
          type: 'u64',
        },
      ],
    },
    {
      name: 'KofiUserData',
      is_native: false,
      is_event: false,
      abilities: ['drop', 'store'],
      generic_type_params: [],
      fields: [
        {
          name: 'apt_balance',
          type: 'u64',
        },
        {
          name: 'kapt_balance',
          type: 'u64',
        },
        {
          name: 'stkapt_balance',
          type: 'u64',
        },
        {
          name: 'withdraw_tickets',
          type: `vector<${config.kofiModuleAddress}::withdrawal_manager::WithdrawalTicket>`,
        },
      ],
    },
  ],
} as const;

export default KOFI_PROTOCOL_DATA_ABI;
