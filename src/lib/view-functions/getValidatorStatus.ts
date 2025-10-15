import { KOFI_MODULE_ADDRESS } from '@/constants';
import { aptosClient } from '@/lib/utils/aptosClient';
import { AccountAddress } from '@aptos-labs/ts-sdk';

type ValidatorStake = {
  active_stake: string;
  inactive_stake: string;
  pending_inactive_stake: string;
  pool_address: string;
};

export type GetValidatorStatusReturnType = {
  validatorStakes: Array<ValidatorStake>;
};

export const getValidatorStatus = async (): Promise<GetValidatorStatusReturnType> => {
  const validatorStakes = await aptosClient().view<[ValidatorStake[]]>({
    payload: {
      function: `${AccountAddress.from(KOFI_MODULE_ADDRESS)}::delegation_manager::get_validator_status`,
      typeArguments: [],
      functionArguments: [],
    },
  });
  return { validatorStakes: validatorStakes[0] };
};
