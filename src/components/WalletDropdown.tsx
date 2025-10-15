'use client';

import Image from 'next/image';
import { Button } from './ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from './ui/dropdown-menu';
import { Copy, LogOut, ChevronsUpDown, ExternalLink } from 'lucide-react';
import { truncateAddress } from '@aptos-labs/wallet-adapter-react';
import { TokenBalances } from '@/types';
import { useToast } from '@/hooks/use-toast';
import { getExplorerLink } from '@/lib/utils/getExplorerLink';

// Token addresses
const TOKEN_ADDRESSES = {
  apt: '0x1::aptos_coin::AptosCoin', // Native APT coin
  kapt:
    process.env.NEXT_PUBLIC_KAPT_ADDRESS ||
    '0x821c94e69bc7ca058c913b7b5e6b0a5c9fd1523d58723a966fb8c1f5ea888105',
  stkapt:
    process.env.NEXT_PUBLIC_STKAPT_ADDRESS ||
    '0x42556039b88593e768c97ab1a3ab0c6a17230825769304482dff8fdebe4c002b',
};

type WalletDropdownProps = {
  account: {
    address?: string;
    ansName?: string | null;
  } | null;
  getFormattedBalance: (tokenType: keyof TokenBalances) => string;
  copyAddress: () => Promise<void>;
  disconnect: () => void;
};

export function WalletDropdown({
  account,
  getFormattedBalance,
  copyAddress,
  disconnect,
}: WalletDropdownProps) {
  const { toast } = useToast();

  const copyTokenAddress = async (tokenType: keyof typeof TOKEN_ADDRESSES) => {
    try {
      await navigator.clipboard.writeText(TOKEN_ADDRESSES[tokenType]);
      toast({
        title: 'Success',
        description: `Copied ${tokenType.toUpperCase()} token address to clipboard.`,
      });
    } catch {
      toast({
        variant: 'error',
        title: 'Error',
        description: `Failed to copy ${tokenType.toUpperCase()} token address.`,
      });
    }
  };

  const openExplorer = (tokenType: keyof typeof TOKEN_ADDRESSES) => {
    // For APT, we use a special handling since it's a native coin
    const network = process.env.NEXT_PUBLIC_NETWORK || 'mainnet';
    const explorerUrl = getExplorerLink(
      TOKEN_ADDRESSES[tokenType],
      'object',
      network as 'mainnet' | 'testnet' | 'devnet'
    );
    window.open(explorerUrl, '_blank');
  };

  return (
    <div className="relative z-[10]">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            className="bg-semantic-neutral-alpha hover:bg-button-primary text-text-primary border border-border-alpha-light rounded-full min-w-[267px] justify-between px-3"
            onClick={e => {
              // Prevent any default behavior that might interfere with dropdown
              e.stopPropagation();
            }}
          >
            <div className="flex items-center gap-3">
              <Image src="/apt-icon.svg" alt="APT" width={24} height={24} />
              <span>{getFormattedBalance('apt')} APT</span>
              <span className="w-px h-[20px] bg-border-alpha-light" />
              <span>
                {account?.ansName
                  ? `${account.ansName}.apt`
                  : truncateAddress(account?.address) || 'Unknown'}
              </span>
            </div>
            <ChevronsUpDown className="h-4 w-4 text-icon-secondary" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="end"
          sideOffset={4}
          className="w-[300px] bg-background-primary border border-border-alpha-light p-3 z-[250] shadow-lg"
        >
          {/* Wallet Address */}
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm text-text-secondary">Balances</span>
          </div>

          {/* Token Balances */}
          <div className="bg-[#1A1A1A] rounded-lg p-3 mb-3">
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Image src="/apt-icon.svg" alt="APT" width={16} height={16} />
                  <span className="text-sm text-text-primary">
                    {getFormattedBalance('apt')} APT
                  </span>
                </div>
                <div className="flex gap-1">
                  <Button
                    variant="ghost"
                    className="h-6 w-6 p-0"
                    onClick={() => openExplorer('apt')}
                  >
                    <ExternalLink className="h-3.5 w-3.5 text-icon-secondary hover:text-text-primary" />
                  </Button>
                  <Button
                    variant="ghost"
                    className="h-6 w-6 p-0"
                    onClick={() => copyTokenAddress('apt')}
                  >
                    <Copy className="h-3.5 w-3.5 text-icon-secondary hover:text-text-primary" />
                  </Button>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Image src="/kapt-icon.svg" alt="kAPT" width={16} height={16} />
                  <span className="text-sm text-text-primary">
                    {getFormattedBalance('kapt')} kAPT
                  </span>
                </div>
                <div className="flex gap-1">
                  <Button
                    variant="ghost"
                    className="h-6 w-6 p-0"
                    onClick={() => openExplorer('kapt')}
                  >
                    <ExternalLink className="h-3.5 w-3.5 text-icon-secondary hover:text-text-primary" />
                  </Button>
                  <Button
                    variant="ghost"
                    className="h-6 w-6 p-0"
                    onClick={() => copyTokenAddress('kapt')}
                  >
                    <Copy className="h-3.5 w-3.5 text-icon-secondary hover:text-text-primary" />
                  </Button>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Image src="/stkapt-logo.svg" alt="stkAPT" width={16} height={16} />
                  <span className="text-sm text-text-primary">
                    {getFormattedBalance('stkapt')} stkAPT
                  </span>
                </div>
                <div className="flex gap-1">
                  <Button
                    variant="ghost"
                    className="h-6 w-6 p-0"
                    onClick={() => openExplorer('stkapt')}
                  >
                    <ExternalLink className="h-3.5 w-3.5 text-icon-secondary hover:text-text-primary" />
                  </Button>
                  <Button
                    variant="ghost"
                    className="h-6 w-6 p-0"
                    onClick={() => copyTokenAddress('stkapt')}
                  >
                    <Copy className="h-3.5 w-3.5 text-icon-secondary hover:text-text-primary" />
                  </Button>
                </div>
              </div>
            </div>
          </div>

          <DropdownMenuSeparator className="bg-border-alpha-light my-1" />

          {/* Actions */}
          <div className="flex flex-col gap-1">
            <DropdownMenuItem
              onClick={e => {
                e.preventDefault();
                e.stopPropagation();
                copyAddress();
              }}
              className="gap-2 text-sm text-text-primary hover:text-text-primary hover:bg-button-primary focus:bg-button-primary py-2"
            >
              <Copy className="h-4 w-4 text-icon-secondary" /> Copy address
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={e => {
                e.preventDefault();
                e.stopPropagation();
                disconnect();
              }}
              className="gap-2 text-sm text-text-primary hover:text-text-primary hover:bg-button-primary focus:bg-button-primary py-2"
            >
              <LogOut className="h-4 w-4 text-icon-secondary" /> Disconnect
            </DropdownMenuItem>
          </div>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
