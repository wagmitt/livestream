// GraphQL utility to fetch a vault's TVL and APR from Hyperion
// Endpoint: https://api.hyperion.xyz/v1/graphql

type FetchVaultByIdResponse = {
    data?: {
        vault: Array<{
            vaultId: string;
            poolId: string;
        }>;
    };
    errors?: Array<{ message: string }>;
};

type PositionStatsResponse = {
    data?: {
        api: {
            getPositionStatsByAddress: Array<{
                value: number | string;
                feeAPR: number | string;
                farmAPR: number | string;
            }>;
        };
    };
    errors?: Array<{ message: string }>;
};

export type VaultTvlAndApr = {
    poolId: string;
    tvlUSD: number; // Hyperion value is typically in USD
    feeAPR: number;
    farmAPR: number;
    totalAPR: number; // feeAPR + farmAPR
};

const HYPERION_GQL_URL = 'https://api.hyperion.xyz/v1/graphql';

export const FETCH_VAULT_BY_ID_QUERY = `
  query FetchVaultById($vaultId: String!) {
    vault(where: { vaultId: { _eq: $vaultId }}) {
      vaultId
      poolId
    }
  }
`;

export const POSITION_STATS_BY_VAULT_AND_POOL_QUERY = `
  query PositionStatsByVaultAndPool($vaultId: String!, $poolId: String!) {
    api {
      getPositionStatsByAddress(address: $vaultId, poolId: $poolId) {
        value
        feeAPR
        farmAPR
      }
    }
  }
`;

async function postGraphQL<T>(query: string, variables: Record<string, unknown>): Promise<T> {
    const res = await fetch(HYPERION_GQL_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query, variables }),
    });

    if (!res.ok) {
        throw new Error(`Hyperion GraphQL request failed: ${res.status} ${res.statusText}`);
    }
    return (await res.json()) as T;
}

export async function getVaultTvlAndApr(args?: {
    vaultId?: string;
}): Promise<VaultTvlAndApr> {
    const vaultId = args?.vaultId ?? '0x41cfdef11efd671cbcffa66f57716ee5698308b233359481d52d6dac34b42af2';

    // 1) Resolve poolId for the given vaultId
    const vaultResp = await postGraphQL<FetchVaultByIdResponse>(FETCH_VAULT_BY_ID_QUERY, { vaultId });
    if (vaultResp.errors?.length) {
        throw new Error(vaultResp.errors.map(e => e.message).join('; '));
    }
    const vault = vaultResp.data?.vault?.[0];
    if (!vault?.poolId) {
        throw new Error('Pool ID not found for the provided vaultId');
    }

    // 2) Fetch position stats to get TVL and APRs
    const statsResp = await postGraphQL<PositionStatsResponse>(POSITION_STATS_BY_VAULT_AND_POOL_QUERY, {
        vaultId,
        poolId: vault.poolId,
    });
    if (statsResp.errors?.length) {
        throw new Error(statsResp.errors.map(e => e.message).join('; '));
    }

    const stats = statsResp.data?.api?.getPositionStatsByAddress?.[0];
    if (!stats) {
        throw new Error('Position stats not available for the provided vault + pool');
    }

    const feeAPR = Number(stats.feeAPR ?? 0) || 0;
    const farmAPR = Number(stats.farmAPR ?? 0) || 0;
    const tvlUSD = Number(stats.value ?? 0) || 0;

    return {
        poolId: vault.poolId,
        tvlUSD,
        feeAPR,
        farmAPR,
        totalAPR: feeAPR + farmAPR,
    };
}



