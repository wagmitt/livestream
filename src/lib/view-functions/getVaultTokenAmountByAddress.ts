import { AccountAddress } from '@aptos-labs/ts-sdk';
import { aptosClient } from '@/lib/utils/aptosClient';
import { GOBLIN_VAULT_CONTRACT_ADDRESS } from '@/lib/entry-functions/goblin';

export type GetVaultTokenAmountArgs = {
    vaultId: string;
    userAddress: `0x${string}`;
};

export type GetVaultTokenAmountReturn = {
    amountA: string; // on-chain units
    amountB: string; // on-chain units
};

// Calls: 0x...::vaults::get_token_amount_by_address(vault_id, address)
export async function getVaultTokenAmountByAddress(
    args: GetVaultTokenAmountArgs
): Promise<GetVaultTokenAmountReturn> {
    const { vaultId, userAddress } = args;

    const [amountA, amountB] = await aptosClient().view<[string, string]>({
        payload: {
            function: `${AccountAddress.from(
                GOBLIN_VAULT_CONTRACT_ADDRESS
            )}::vaults::get_token_amount_by_address`,
            typeArguments: [],
            functionArguments: [vaultId, userAddress],
        },
    });

    return { amountA, amountB };
}


