import { AccountAddress } from '@aptos-labs/ts-sdk';
import { aptosClient } from '@/lib/utils/aptosClient';
import { KOFI_MODULE_ADDRESS } from '@/constants';

export const getValidatorAddresses = async (): Promise<string[]> => {
  const validators = await aptosClient().view<[string[]]>({
    payload: {
      function: `${AccountAddress.from(KOFI_MODULE_ADDRESS)}::config::get_validator_addresses`,
      typeArguments: [],
      functionArguments: [],
    },
  });

  return validators[0];
};
