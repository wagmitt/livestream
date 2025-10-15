import { InputTransactionData } from '@aptos-labs/wallet-adapter-react';
import { convertAmountToOnChainBigInt } from '@/lib/utils/helpers';

// Addresses from the provided spec
export const GOBLIN_VAULT_CONTRACT_ADDRESS =
    '0x19bcbcf8e688fd5ddf52725807bc8bf455a76d4b5a6021cfdc4b5b2652e5cd55';
export const GOBLIN_SWAP_CONTRACT_ADDRESS =
    '0x8b4a2c4bb53857c718a04c020b98f8c2e1f99a68b0f57389a8bf5434cd22e05c';

// Simplified APT deposit entry (kofi_goblin)
export const KOFI_GOBLIN_CONTRACT_ADDRESS =
    '0xe194d4f85ea027167fb822e2f755cddbd61a865c69c0d0d46f396e120db0eb0c';

export type GoblinTokenInfo = {
    submitAssetType: string; // coinType or faType
    decimals: number;
};

function isCoinType(type?: string): boolean {
    return !!type && type.split('::').length === 3;
}

function toOnChainAmount(value: string | number, decimals: number): bigint {
    const amountStr = typeof value === 'number' ? value.toString() : value;
    return BigInt(convertAmountToOnChainBigInt(amountStr, decimals));
}

function applySlippageFloor(amount: bigint, slippagePercent: number): bigint {
    // slippagePercent expected as integer percent (e.g., 1 => 1%)
    const p = Math.max(0, Math.floor(slippagePercent));
    return (amount * BigInt(100 - p)) / BigInt(100);
}

// ----------------------
// Deposit: APT only (simplified)
// ----------------------
export function buildDepositAptTx(args: { amount: string | number }): InputTransactionData {
    // APT has 8 decimals on Aptos
    const desired = toOnChainAmount(args.amount, 8);
    return {
        data: {
            function: `${KOFI_GOBLIN_CONTRACT_ADDRESS}::kofi_goblin::deposit_apt`,
            typeArguments: [],
            functionArguments: [desired.toString()],
        },
    };
}

// ----------------------
// Deposit: Dual (pair)
// ----------------------
export function buildDepositPairTx(args: {
    vaultId: string;
    tokenA: GoblinTokenInfo;
    tokenB: GoblinTokenInfo;
    tokenAAmount: string | number; // human-readable
    tokenBAmount: string | number; // human-readable
    slippagePercent?: number; // default 1%
}): InputTransactionData {
    const { vaultId, tokenA, tokenB, tokenAAmount, tokenBAmount } = args;
    const slippage = args.slippagePercent ?? 1;

    const aDesired = toOnChainAmount(tokenAAmount, tokenA.decimals);
    const bDesired = toOnChainAmount(tokenBAmount, tokenB.decimals);

    const aMin = applySlippageFloor(aDesired, slippage);
    const bMin = applySlippageFloor(bDesired, slippage);

    const followParams = [aDesired.toString(), bDesired.toString(), aMin.toString(), bMin.toString()];

    const bothFA = !isCoinType(tokenA.submitAssetType) && !isCoinType(tokenB.submitAssetType);
    const bothCoin = isCoinType(tokenA.submitAssetType) && isCoinType(tokenB.submitAssetType);
    const aCoin_bFA = isCoinType(tokenA.submitAssetType) && !isCoinType(tokenB.submitAssetType);

    if (bothFA) {
        return {
            data: {
                function: `${GOBLIN_VAULT_CONTRACT_ADDRESS}::vaults::deposit_with_pair`,
                typeArguments: [],
                functionArguments: [vaultId, ...followParams],
            },
        };
    }

    if (bothCoin) {
        return {
            data: {
                function: `${GOBLIN_VAULT_CONTRACT_ADDRESS}::vaults::deposit_with_pair_both_coin`,
                typeArguments: [tokenA.submitAssetType, tokenB.submitAssetType],
                functionArguments: [vaultId, ...followParams],
            },
        };
    }

    if (aCoin_bFA) {
        return {
            data: {
                function: `${GOBLIN_VAULT_CONTRACT_ADDRESS}::vaults::deposit_with_pair_coin`,
                typeArguments: [tokenA.submitAssetType],
                functionArguments: [vaultId, tokenB.submitAssetType, ...followParams],
            },
        };
    }

    // aFA_bCoin
    return {
        data: {
            function: `${GOBLIN_VAULT_CONTRACT_ADDRESS}::vaults::deposit_with_pair_coin`,
            typeArguments: [tokenB.submitAssetType],
            functionArguments: [vaultId, tokenA.submitAssetType, ...followParams],
        },
    };
}

// ----------------------
// Deposit: Single (zap in)
// ----------------------
export function buildDepositSingleTx(args: {
    vaultId: string;
    token: GoblinTokenInfo;
    amount: string | number; // human-readable
    slippagePercent?: number; // default 10%
    useThala?: boolean; // default false
    thalaPoolId?: number; // default 0
}): InputTransactionData {
    const { vaultId, token, amount } = args;
    const slippage = args.slippagePercent ?? 10;
    const useThala = args.useThala ?? false;
    const thalaPoolId = args.thalaPoolId ?? 0;

    const desired = toOnChainAmount(amount, token.decimals);
    const min = applySlippageFloor(desired, slippage);

    if (isCoinType(token.submitAssetType)) {
        return {
            data: {
                function: `${GOBLIN_VAULT_CONTRACT_ADDRESS}::vaults::deposit_with_single_coin`,
                typeArguments: [token.submitAssetType],
                functionArguments: [vaultId, useThala, thalaPoolId, desired.toString(), min.toString()],
            },
        };
    }

    return {
        data: {
            function: `${GOBLIN_VAULT_CONTRACT_ADDRESS}::vaults::deposit_with_single`,
            typeArguments: [],
            functionArguments: [
                vaultId,
                useThala,
                thalaPoolId,
                token.submitAssetType,
                desired.toString(),
                min.toString(),
            ],
        },
    };
}

// ----------------------
// Withdraw as single (zap out)
// ----------------------
export function buildWithdrawSingleTx(args: {
    vaultId: string;
    lpAmount: string; // on-chain units
    desireTokenFaType: string; // faType desired
    useThala?: boolean; // default false
    thalaPoolId?: number; // default 0
}): InputTransactionData {
    const { vaultId, lpAmount, desireTokenFaType } = args;
    const useThala = args.useThala ?? false;
    const thalaPoolId = args.thalaPoolId ?? 0;

    return {
        data: {
            function: `${GOBLIN_VAULT_CONTRACT_ADDRESS}::vaults::remove_as_single`,
            typeArguments: [],
            functionArguments: [vaultId, useThala, thalaPoolId, desireTokenFaType, lpAmount],
        },
    };
}

// ----------------------
// Withdraw as pair
// ----------------------
export function buildWithdrawPairTx(args: { vaultId: string; lpAmount: string }): InputTransactionData {
    const { vaultId, lpAmount } = args;
    return {
        data: {
            function: `${GOBLIN_VAULT_CONTRACT_ADDRESS}::vaults::remove_as_pair`,
            typeArguments: [],
            functionArguments: [vaultId, lpAmount],
        },
    };
}


