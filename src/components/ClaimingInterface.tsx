'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { truncateAddress, useWallet } from '@aptos-labs/wallet-adapter-react';
import { Loader2, Check } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { formatTokenAmount, fromOctas } from '@/lib/utils/currencyConversion';
import { Wallet as WalletSelector } from './Wallet';
import { aptosClient } from '@/lib/utils/aptosClient';
import { useUserData } from '@/context/UserDataContext';
import { WithdrawTicket } from '@/lib/view-functions/getKofiUserData';
import BaseCard from './ui/base-card';
import { getExplorerLink, Network } from '@/lib/utils/getExplorerLink';
import { cn } from '@/lib/utils';
import { finalizeWithdrawal } from '@/lib/entry-functions/finalizeWithdrawal';

interface ClaimItem extends WithdrawTicket {
  isSelected: boolean;
  isClaimable: boolean;
  id: number; // index of the ticket
  ticket_id: string; // ticket_id
}

export default function ClaimingInterface() {
  const [isLoading, setIsLoading] = useState(false);
  const { connected, signAndSubmitTransaction, account, network } = useWallet();
  const { toast } = useToast();
  const { withdrawTickets, refetch } = useUserData();
  const [selectedIndices, setSelectedIndices] = useState<number[]>([]);

  // Convert withdraw tickets to claim items
  const claimItems: ClaimItem[] = withdrawTickets.map((ticket, index) => {
    const now = Date.now();
    const unlockTime = Number(ticket.unlock_timestamp) * 1000;
    const isClaimable = now >= unlockTime;

    return {
      ...ticket,
      isSelected: selectedIndices.includes(index),
      isClaimable,
      id: index,
      ticket_id: ticket.ticket_id,
    };
  });

  // Calculate total claimable amount
  const totalClaimableAmount = claimItems
    .filter(item => item.isClaimable)
    .reduce((sum, item) => sum + Number(fromOctas(item.kapt_amount)), 0);

  const handleClaim = async () => {
    if (!connected || !account) return;
    if (selectedIndices.length === 0) return;

    setIsLoading(true);

    // get ticket_ids from selectedIndices
    const ticketIds = selectedIndices.map(index => Number(claimItems[index].ticket_id));

    try {
      const transaction = finalizeWithdrawal({
        withdrawalIds: ticketIds,
      });
      const response = await signAndSubmitTransaction(transaction);
      const txnHash = response.hash;

      const _toast = toast({
        title: 'Transaction Submitted',
        description: truncateAddress(txnHash),
        url: getExplorerLink(
          txnHash,
          'transaction',
          network ? (network.name as Network) : 'mainnet'
        ),
      });

      await aptosClient().waitForTransaction({
        transactionHash: response.hash,
      });

      // Refresh user data after successful claim
      await refetch();

      _toast.update({
        id: _toast.id,
        title: 'Claim successful',
        description: truncateAddress(txnHash),
        variant: 'sent',
        url: getExplorerLink(
          txnHash,
          'transaction',
          network ? (network.name as Network) : 'mainnet'
        ),
      });

      // Clear selected indices after successful claim
      setSelectedIndices([]);
    } catch (error) {
      toast({
        title: 'Error claiming tokens',
        description: 'Please try again later',
        variant: 'error',
      });
      console.error('Error claiming:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClaimAll = () => {
    const claimableIndices = claimItems
      .map((item, index) => ({ index, isClaimable: item.isClaimable }))
      .filter(item => item.isClaimable)
      .map(item => item.index);
    setSelectedIndices(claimableIndices);
  };

  const toggleSelection = (index: number, isClaimable: boolean) => {
    if (!isClaimable) return; // Don't allow selection of non-claimable tickets

    setSelectedIndices(prev => {
      if (prev.includes(index)) {
        return prev.filter(i => i !== index);
      } else {
        return [...prev, index];
      }
    });
  };

  const formatTimeLeft = (unlockTimestamp: string) => {
    const now = Date.now();
    const unlockTime = Number(unlockTimestamp) * 1000; // Convert to milliseconds
    const timeLeft = Math.max(0, unlockTime - now);
    const days = Math.floor(timeLeft / (1000 * 60 * 60 * 24));
    const hours = Math.floor((timeLeft % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));

    if (timeLeft <= 0) return 'Ready to claim';
    if (days >= 2) return `in ${days} days`;
    if (days === 1) return `in ${days} day ${hours}h`;
    return `in ${hours}h`;
  };

  return (
    <BaseCard bottomGlow className="max-w-[584px] mx-auto">
      <div className="w-full h-auto bg-background-secondary rounded-2xl p-2 space-y-6">
        {/* Header */}
        <div className="flex items-center gap-2 pt-4 px-6 h-full w-full">
          <svg
            width="18"
            height="18"
            viewBox="0 0 18 18"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M9 1.6875C7.55373 1.6875 6.13993 2.11637 4.9374 2.91988C3.73486 3.72339 2.7976 4.86544 2.24413 6.20163C1.69067 7.53781 1.54586 9.00811 1.82801 10.4266C2.11017 11.8451 2.80661 13.148 3.82928 14.1707C4.85196 15.1934 6.15492 15.8898 7.57341 16.172C8.99189 16.4541 10.4622 16.3093 11.7984 15.7559C13.1346 15.2024 14.2766 14.2651 15.0801 13.0626C15.8836 11.8601 16.3125 10.4463 16.3125 9C16.3088 7.06175 15.5372 5.20394 14.1666 3.83339C12.7961 2.46283 10.9383 1.69122 9 1.6875ZM9.84375 12.375H9.5625V12.9375C9.5625 13.0867 9.50324 13.2298 9.39775 13.3352C9.29226 13.4407 9.14919 13.5 9 13.5C8.85082 13.5 8.70775 13.4407 8.60226 13.3352C8.49677 13.2298 8.4375 13.0867 8.4375 12.9375V12.375H7.3125C7.16332 12.375 7.02025 12.3157 6.91476 12.2102C6.80927 12.1048 6.75 11.9617 6.75 11.8125C6.75 11.6633 6.80927 11.5202 6.91476 11.4148C7.02025 11.3093 7.16332 11.25 7.3125 11.25H9.84375C10.0675 11.25 10.2821 11.1611 10.4404 11.0029C10.5986 10.8446 10.6875 10.63 10.6875 10.4062C10.6875 10.1825 10.5986 9.96786 10.4404 9.80963C10.2821 9.6514 10.0675 9.5625 9.84375 9.5625H8.15625C7.63411 9.5625 7.13335 9.35508 6.76414 8.98587C6.39492 8.61665 6.1875 8.11589 6.1875 7.59375C6.1875 7.07161 6.39492 6.57085 6.76414 6.20163C7.13335 5.83242 7.63411 5.625 8.15625 5.625H8.4375V5.0625C8.4375 4.91332 8.49677 4.77024 8.60226 4.66475C8.70775 4.55926 8.85082 4.5 9 4.5C9.14919 4.5 9.29226 4.55926 9.39775 4.66475C9.50324 4.77024 9.5625 4.91332 9.5625 5.0625V5.625H10.6875C10.8367 5.625 10.9798 5.68426 11.0853 5.78975C11.1907 5.89524 11.25 6.03832 11.25 6.1875C11.25 6.33668 11.1907 6.47976 11.0853 6.58525C10.9798 6.69074 10.8367 6.75 10.6875 6.75H8.15625C7.93248 6.75 7.71787 6.83889 7.55963 6.99713C7.4014 7.15536 7.3125 7.36997 7.3125 7.59375C7.3125 7.81753 7.4014 8.03214 7.55963 8.19037C7.71787 8.34861 7.93248 8.4375 8.15625 8.4375H9.84375C10.3659 8.4375 10.8667 8.64492 11.2359 9.01413C11.6051 9.38335 11.8125 9.8841 11.8125 10.4062C11.8125 10.9284 11.6051 11.4292 11.2359 11.7984C10.8667 12.1676 10.3659 12.375 9.84375 12.375Z"
              fill="#AFAFAF"
            />
          </svg>
          <span className="text-text-primary text-base font-medium">CLAIM</span>
        </div>

        <div className="bg-background-primary rounded-2xl overflow-hidden border border-border-alpha-light p-4">
          {/* Stats Section */}
          <div className="grid grid-cols-2 gap-4 py-2">
            <div className="bg-background-secondary rounded-xl p-4">
              <div className="text-text-secondary text-sm mb-1">Available to Claim</div>
              <div className="font-vcr text-text-primary">
                {formatTokenAmount(totalClaimableAmount)} APT
              </div>
            </div>
            <div className="bg-background-secondary rounded-xl p-4">
              <div className="text-text-secondary text-sm mb-1">My Request (s)</div>
              <div className="font-vcr text-text-primary">{claimItems.length}</div>
            </div>
          </div>

          {/* Claims List */}
          <div className="bg-background-primary rounded-xl py-2 mt-8 mb-6 space-y-2 border border-border-alpha-light">
            {/* Claim All Button */}
            {claimItems.some(item => item.isClaimable) && (
              <div key="claim-all" className="px-6 py-3 border-b border-border-alpha-light">
                <Button
                  variant="ghost"
                  className="text-button-primary hover:text-button-primary/90 p-0 h-auto font-normal"
                  onClick={handleClaimAll}
                >
                  Claim all
                </Button>
              </div>
            )}

            {claimItems.length === 0 ? (
              <div key="no-claims" className="text-center py-4 text-text-secondary">
                No claims available
              </div>
            ) : (
              claimItems.map(item => (
                <div
                  key={item.user}
                  onClick={() => toggleSelection(item.id, item.isClaimable)}
                  className={cn(
                    'flex items-center gap-4 mx-2 p-4 rounded-xl transition-colors',
                    item.isClaimable
                      ? 'cursor-pointer hover:bg-semantic-neutral-alpha/20'
                      : 'cursor-not-allowed',
                    item.isSelected ? 'border border-border-alpha-strong' : ''
                  )}
                >
                  <div
                    className={cn(
                      'w-5 h-5 rounded-md flex items-center justify-center transition-colors',
                      item.isSelected
                        ? 'bg-button-primary text-background-primary'
                        : 'border border-border-alpha-strong'
                    )}
                  >
                    {item.isSelected && <Check className="h-4 w-4 stroke-[3]" />}
                  </div>
                  <div className="flex-1 flex justify-between items-center">
                    <span className="text-text-primary font-vcr">
                      {formatTokenAmount(fromOctas(item.kapt_amount))} APT
                    </span>
                    <div
                      // className={cn(
                      //   'px-3 py-1 rounded-full text-sm',
                      //   item.isClaimable
                      //     ? 'bg-button-primary/20 text-button-primary'
                      //     : 'bg-semantic-neutral-alpha text-text-secondary'
                      // )}
                      className={cn(
                        'px-3 py-1 rounded-full text-sm bg-button-primary/20 text-button-primary'
                      )}
                    >
                      {formatTimeLeft(item.unlock_timestamp)}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Action Button */}
          {connected ? (
            <Button
              className="w-full h-[56px] bg-button-primary hover:bg-button-primary/90 text-text-primary font-medium text-lg rounded-full"
              onClick={handleClaim}
              disabled={isLoading || selectedIndices.length === 0}
            >
              {isLoading ? (
                <div className="flex items-center justify-center gap-2">
                  <Loader2 className="h-5 w-5 animate-spin" />
                  Claiming...
                </div>
              ) : (
                `Claim (${selectedIndices.length})`
              )}
            </Button>
          ) : (
            <WalletSelector />
          )}
        </div>
      </div>
    </BaseCard>
  );
}
