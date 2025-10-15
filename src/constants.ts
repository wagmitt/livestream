import { Network } from '@aptos-labs/ts-sdk';

// Define network names
export type AppEnvironment = 'testnet_alpha' | 'testnet_beta' | 'testnet' | 'mainnet';
export const APP_ENV: AppEnvironment =
  (process.env.NEXT_PUBLIC_NETWORK as AppEnvironment) ?? 'mainnet';

// Map network names to Aptos SDK Network enum
export const networkMap: Record<AppEnvironment, Network> = {
  testnet_alpha: Network.TESTNET,
  testnet_beta: Network.TESTNET,
  testnet: Network.TESTNET,
  mainnet: Network.MAINNET,
};

// Define the structure for network-specific configurations
export interface NetworkConfig {
  name: AppEnvironment;
  aptosNetwork: Network;
  kofiModuleAddress: string;
  aptosApiKey?: string;
  stkAPTAddress: string;
  kAPTAddress: string;
  dataAddress: string;
  kofiRegistryAddress: string;
  lotteryGatewayAddress: string;
  backendUrl: string;
}

// --- Network Specific Configurations ---
// Pull values from environment variables, providing sensible defaults

const testnetAlphaConfig: NetworkConfig = {
  name: 'testnet_alpha',
  aptosNetwork: Network.TESTNET,
  kofiModuleAddress: '0x70704d1f0c5009bbaf61cdac8da7eb89484e4a68f2f980ed199148660831c5bf',
  aptosApiKey: process.env.NEXT_PUBLIC_APTOS_TESTNET_API_KEY,
  stkAPTAddress: '0x82660bd244de65084f22a44a355293c1b0d907ed99be03a5586a680777030fb9',
  kAPTAddress: '0xb6c131f76bc27342b2f2d15aa0f77a1435a5c55aac6d196875c17ed85affb74f',
  dataAddress: '0x8c68741ab7d6805d7664346869ff9b9815475ca9305cbe7e30dd27f86ba6e10a',
  kofiRegistryAddress: '0x10b54fde8ddf6ca7eeef805e4894184441fa33e2953a967d1f059ab1f79fdfde',
  lotteryGatewayAddress: '0x42d3d74c53601215495bff2346890198713f7df3758e165018474b04055a2d52',
  backendUrl:
    process.env.NEXT_PUBLIC_KOFI_TESTNET_BACKEND_URL ||
    'https://api-production-cea6.up.railway.app',
};

const testnetBetaConfig: NetworkConfig = {
  name: 'testnet_beta',
  aptosNetwork: Network.TESTNET,
  kofiModuleAddress: '0xc31e41552735081fc79b2ebad5c982318f51e05d69f09c246c188ff2a52ae7f6',
  aptosApiKey: process.env.NEXT_PUBLIC_APTOS_TESTNET_API_KEY,
  stkAPTAddress: '0x809e4c5ada5f77377d81c782e7ede69c7b05b820ac8b3063c497518464c52953',
  kAPTAddress: '0x138f14de6e040346fab45cd0fcd8a93f03482b94001437de5fa63bd4132ee22b',
  dataAddress: '0x8c68741ab7d6805d7664346869ff9b9815475ca9305cbe7e30dd27f86ba6e10a',
  kofiRegistryAddress: '0x13f96a91e5870e288108978d5fc1ec764395eb45d4c0bc68e6dc45c45b40ffee',
  lotteryGatewayAddress: '0x42d3d74c53601215495bff2346890198713f7df3758e165018474b04055a2d52',
  backendUrl:
    process.env.NEXT_PUBLIC_KOFI_TESTNET_BACKEND_URL ||
    'https://api-production-cea6.up.railway.app',
};

const testnetConfig: NetworkConfig = {
  name: 'testnet',
  aptosNetwork: Network.TESTNET,
  kofiModuleAddress: '0x4e279c89e37885757cc38ed57f98001b164c2d6b7dd3a8640d70850597f12725',
  aptosApiKey: process.env.NEXT_PUBLIC_APTOS_TESTNET_API_KEY,
  stkAPTAddress: '0x5e90a6109a33411e8dd6ade6875c058389b6c609a933dfb79cbab8f4ede2ea8d',
  kAPTAddress: '0xada9806826f9c88c95d92b564a6c17b72c4f59d0465c0fa7c31d9fa6ab8e2d7d',
  dataAddress: '0x2e7ac91f51a017b27733f5182f6cc8cea53ca062b947a4e0cf803b69cd495088',
  kofiRegistryAddress: '0x26e2a256e40e1d61ae14eab2df83c3bbde3e153fa8a9e889d031b2970a5ce90d',
  lotteryGatewayAddress: '',
  backendUrl:
    process.env.NEXT_PUBLIC_KOFI_TESTNET_BACKEND_URL ||
    'https://api-production-cea6.up.railway.app',
};

const mainnetConfig: NetworkConfig = {
  name: 'mainnet',
  aptosNetwork: Network.MAINNET,
  kofiModuleAddress: '0x2cc52445acc4c5e5817a0ac475976fbef966fedb6e30e7db792e10619c76181f',
  aptosApiKey: process.env.NEXT_PUBLIC_APTOS_MAINNET_API_KEY,
  stkAPTAddress: '0x42556039b88593e768c97ab1a3ab0c6a17230825769304482dff8fdebe4c002b',
  kAPTAddress: '0x821c94e69bc7ca058c913b7b5e6b0a5c9fd1523d58723a966fb8c1f5ea888105',
  dataAddress: '0xb376e546832c36eb722c09f5635bee447c1716ecb66f772ea82a09fc89cc46a3',
  kofiRegistryAddress: '0xb3aacbeffac7f45ac06c703cbc60f84962952195b6539ed7e8259cd82e1f740c',
  lotteryGatewayAddress: '',
  backendUrl:
    process.env.NEXT_PUBLIC_KOFI_MAINNET_BACKEND_URL ||
    'https://api-production-f74f.up.railway.app',
};

// Map of all network configurations
export const networkConfigs: Record<AppEnvironment, NetworkConfig> = {
  testnet_alpha: testnetAlphaConfig,
  testnet_beta: testnetBetaConfig,
  testnet: testnetConfig,
  mainnet: mainnetConfig,
};

export const KOFI_MODULE_ADDRESS = networkConfigs[APP_ENV].kofiModuleAddress;
export const APTOS_API_KEY = networkConfigs[APP_ENV].aptosApiKey;
export const APTOS_MAINNET_API_KEY = networkConfigs[APP_ENV].stkAPTAddress;
export const BACKEND_URL = networkConfigs[APP_ENV].backendUrl;
export const NETWORK = networkConfigs[APP_ENV].aptosNetwork;
export const KOFI_REGISTRY_ADDRESS = networkConfigs[APP_ENV].kofiRegistryAddress;
export const MODULE_ADDRESS = networkConfigs[APP_ENV].kofiModuleAddress;
