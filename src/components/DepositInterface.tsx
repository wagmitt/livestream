'use client';

import { useState, useRef, useEffect } from 'react';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { truncateAddress, useWallet } from '@aptos-labs/wallet-adapter-react';
import { useStaking, type StakingMode } from '@/context/StakingContext';
import { deposit } from '@/lib/entry-functions/deposit';
import { depositAndStake } from '@/lib/entry-functions/depositAndStake';
import { requestWithdrawal } from '@/lib/entry-functions/requestWithdrawal';
import { aptosClient } from '@/lib/utils/aptosClient';
import { useToast } from '@/hooks/use-toast';
import { unstakeAndRequestWithdrawal } from '@/lib/entry-functions/unstakeAndRequestWithdrawal';
import { fromOctas } from '@/lib/utils/currencyConversion';
import { useKofiData } from '@/context/KofiDataContext';
import { getMintQuote } from '@/lib/view-functions/getMintQuote';
import { type InputType } from './InputWithToken';
import { MintTabInterface } from './MintTabInterface';
import { WithdrawTabInterface } from './WithdrawTabInterface';
import BaseCard from './ui/base-card';
import { getExplorerLink, Network } from '@/lib/utils/getExplorerLink';
import PostTransactionModal, {
  PostTransactionModalType,
  showShouldModal,
} from './PostTransactionModal';
import { useUserData } from '@/context/UserDataContext';
import { Stats } from './Stats';
import { getPanoraSwap } from '@/lib/api/panora';

type WithdrawalOption = 'delayed' | 'instant';

const DEBOUNCE_DELAY = 1000; // 1 second

export default function StakingInterface() {
  const [mintInput, setMintInput] = useState<{
    apt: string;
    kapt: string;
    stkapt: string;
  }>({ apt: '', kapt: '', stkapt: '' });
  const [withdrawInput, setWithdrawInput] = useState<{
    apt: string;
    kapt: string;
  }>({ apt: '', kapt: '' });
  const [inputError, setInputError] = useState<string>('');
  const [autoStake, setAutoStake] = useState(false);
  const [unstakeAndWithdraw, setUnstakeAndWithdraw] = useState(false);
  const [activeTab, setActiveTab] = useState<StakingMode>('mint');
  const { connected, signAndSubmitTransaction, network, account } = useWallet();
  const [focusedInput, setFocusedInput] = useState<InputType | null>(null);
  const { setMode } = useStaking();
  const [isLoading, setIsLoading] = useState(false);
  const { kaptToStkaptRate } = useKofiData();
  const { toast } = useToast();
  const [isCalculating, setIsCalculating] = useState(false);
  const [isDebouncing, setIsDebouncing] = useState(false);
  const calculationTimeoutRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [withdrawalOption, setWithdrawalOption] = useState<WithdrawalOption>('delayed');
  const [openModal, setOpenModal] = useState<boolean>(false);
  const { refetch } = useUserData();

  // Clear calculation timeout when tab changes
  useEffect(() => {
    if (calculationTimeoutRef.current) {
      clearTimeout(calculationTimeoutRef.current);
      setIsCalculating(false);
      setIsDebouncing(false);
    }
  }, [activeTab]);

  const calculateMintQuote = async (aptAmount: number) => {
    setIsDebouncing(false);
    setIsCalculating(true);
    try {
      const quote = await getMintQuote({ aptAmount });
      const kaptAmount = fromOctas(quote.kaptAmount);
      const stkaptAmount = kaptAmount * kaptToStkaptRate;

      // Update both kAPT and stkAPT amounts
      setMintInput(prev => ({
        ...prev,
        kapt: kaptAmount.toFixed(8), // Mint only: kAPT amount (APT minus fees)
        stkapt: stkaptAmount.toFixed(8), // Show 8 decimal places for stkAPT
      }));
    } catch (error) {
      console.error('Error getting mint quote:', error);
      setInputError('Error calculating conversion rate');
    } finally {
      setIsCalculating(false);
    }
  };

  const debouncedCalculation = (value: string) => {
    // Clear any pending calculations
    if (calculationTimeoutRef.current) {
      clearTimeout(calculationTimeoutRef.current);
    }

    const numValue = parseFloat(value) || 0;
    if (numValue > 0) {
      setIsDebouncing(true);
      calculationTimeoutRef.current = setTimeout(() => {
        calculateMintQuote(numValue);
      }, DEBOUNCE_DELAY);
    } else {
      setIsDebouncing(false);
      setMintInput(prev => ({ ...prev, kapt: '0', stkapt: '0' }));
    }
  };

  const handleInputChange = async (value: string, type: InputType) => {
    const numValue = parseFloat(value) || 0;
    setInputError('');

    if (activeTab === 'mint') {
      // Check for minimum amount
      if (numValue > 0 && numValue < 0.0001) {
        setInputError('Minimum amount is 0.0001');
        return;
      }

      if (type === 'apt') {
        // Immediately update the input value
        setMintInput(prev => ({ ...prev, apt: value }));
        if (numValue === 0) {
          setIsDebouncing(false);
          setMintInput(prev => ({ ...prev, kapt: '0', stkapt: '0' }));
        } else {
          // Start debounced calculation
          debouncedCalculation(value);
        }
      } else {
        // When entering KAPT/stKAPT amount
        if (autoStake) {
          // Convert from stkAPT to APT and kAPT
          const kaptAmount = numValue / kaptToStkaptRate;
          setMintInput({
            apt: kaptAmount.toFixed(8),
            kapt: kaptAmount.toFixed(8),
            stkapt: value,
          });
        } else {
          // Convert from kAPT to APT and stkAPT
          const stkaptAmount = numValue * kaptToStkaptRate;
          setMintInput({
            apt: numValue.toFixed(8),
            kapt: value,
            stkapt: stkaptAmount.toFixed(8), // Show 8 decimal places for stkAPT
          });
        }
      }
    } else {
      if (type === 'apt') {
        setWithdrawInput({
          apt: value,
          kapt: unstakeAndWithdraw ? (numValue / kaptToStkaptRate).toFixed(8) : numValue.toFixed(8),
        });
      } else {
        setWithdrawInput({
          apt: unstakeAndWithdraw ? (numValue * kaptToStkaptRate).toFixed(8) : numValue.toFixed(8),
          kapt: value,
        });
      }
    }
  };

  const handleTabChange = (tab: string) => {
    const newMode = tab as StakingMode;
    setActiveTab(newMode);
    setMode(newMode);
    if (tab === 'mint') {
      setMintInput({ apt: '', kapt: '', stkapt: '' });
      setAutoStake(true);
    } else {
      setWithdrawInput({ apt: '', kapt: '' });
      setUnstakeAndWithdraw(false);
    }
  };

  // Handle toggle state change and recalculate output amount
  const handleAutoStakeToggle = (checked: boolean) => {
    setAutoStake(checked);

    // If there's an APT amount entered, no need to recalculate
    // since we already have both kAPT and stkAPT values
    // Just update the UI to show the appropriate value
  };

  const handleInstantWithdrawal = async (amount: number) => {
    if (!account) return Promise.reject('No account connected');
    const quote = await getPanoraSwap(amount.toString(), account?.address.toString());
    console.log(quote.txData);
    if (!quote.txData) return Promise.reject('No quote found');
    return signAndSubmitTransaction({
      data: {
        function: quote.txData.function as `${string}::${string}::${string}`,
        typeArguments: quote.txData.type_arguments,
        functionArguments: quote.txData.arguments,
      },
    });
  };

  const handleClick = async () => {
    if (!connected) return;

    setIsLoading(true);
    try {
      if (activeTab === 'mint') {
        // No need for manual conversion - the deposit/depositAndStake functions now handle this properly
        const amount = parseFloat(mintInput.apt);

        const response = autoStake
          ? await signAndSubmitTransaction(depositAndStake({ amount }))
          : await signAndSubmitTransaction(deposit({ amount }));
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

        _toast.update({
          id: _toast.id,
          title: autoStake ? 'Successfully deposited and staked APT' : 'Successfully deposited APT',
          description: truncateAddress(txnHash),
          url: getExplorerLink(
            txnHash,
            'transaction',
            network ? (network.name as Network) : 'mainnet'
          ),
        });

        // Refresh user data after successful mint
        refetch();

        setOpenModal(showShouldModal());
        setMintInput({ apt: '', kapt: '', stkapt: '' });
      } else {
        // No need for manual conversion - the withdrawal functions now handle this properly
        const amount = parseFloat(withdrawInput.apt);

        const response = unstakeAndWithdraw
          ? await signAndSubmitTransaction(unstakeAndRequestWithdrawal({ stkaptAmount: amount }))
          : withdrawalOption === 'instant'
            ? await handleInstantWithdrawal(amount)
            : await signAndSubmitTransaction(requestWithdrawal({ kaptAmount: amount }));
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

        _toast.update({
          id: _toast.id,
          title: unstakeAndWithdraw
            ? 'Successfully unstaked and requested withdrawal'
            : 'Successfully requested withdrawal',
          description: truncateAddress(txnHash),
          url: getExplorerLink(
            txnHash,
            'transaction',
            network ? (network.name as Network) : 'mainnet'
          ),
        });

        // Refresh user data after successful withdraw
        refetch();

        setOpenModal(showShouldModal());
        setWithdrawInput({ apt: '', kapt: '' });
      }
    } catch (error) {
      console.error('Error:', error);
      toast({
        title: 'Error',
        description: 'Failed to process transaction',
        variant: 'error',
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (calculationTimeoutRef.current) {
        clearTimeout(calculationTimeoutRef.current);
      }
    };
  }, []);

  return (
    <>
      <PostTransactionModal
        open={openModal}
        setOpen={setOpenModal}
        transactionType={
          activeTab === 'mint'
            ? autoStake
              ? PostTransactionModalType.STAKE
              : PostTransactionModalType.MINT
            : PostTransactionModalType.WITHDRAW
        }
        value={
          activeTab === 'mint'
            ? autoStake
              ? mintInput.stkapt
              : mintInput.kapt
            : withdrawInput.kapt
        }
        token={activeTab === 'mint' ? (autoStake ? 'stkAPT' : 'kAPT') : 'kAPT'}
      />
      <BaseCard bottomGlow className="max-w-[584px] mx-auto">
        <div className="p-2">
          <Stats />
          <div className="bg-background-primary rounded-2xl overflow-hidden border border-border-alpha-light">
            <div className="px-4 pt-5 pb-2">
              <Tabs defaultValue="mint" className="w-full" onValueChange={handleTabChange}>
                <TabsList className="grid h-auto w-full grid-cols-2 bg-semantic-neutral-alpha gap-2 p-2 rounded-full shadow-lg shadow-black/25">
                  <TabsTrigger
                    value="mint"
                    className="rounded-full py-2 text-text-primary data-[state=active]:border-[1px] data-[state=inactive]:border-tab-active-border data-[state=active]:border-tab-active-border data-[state=active]:bg-tab-active data-[state=active]:shadow-[inset_0_4px_4px_rgba(0,0,0,0.2),inset_0_-4px_4px_rgba(0,0,0,0.2)] data-[state=active]:text-text-primary data-[state=inactive]:bg-transparent data-[state=inactive]:text-text-secondary"
                  >
                    Mint
                  </TabsTrigger>
                  <TabsTrigger
                    value="withdraw"
                    className="rounded-full py-2 text-text-primary data-[state=active]:border-[1px] data-[state=inactive]:border-tab-active-border data-[state=active]:border-tab-active-border data-[state=active]:bg-tab-active data-[state=active]:shadow-[inset_0_4px_4px_rgba(0,0,0,0.2),inset_0_-4px_4px_rgba(0,0,0,0.2)] data-[state=active]:text-text-primary data-[state=inactive]:bg-transparent data-[state=inactive]:text-text-secondary"
                  >
                    Withdraw
                  </TabsTrigger>
                </TabsList>
              </Tabs>
            </div>

            <div className="p-4">
              {activeTab === 'withdraw' ? (
                <WithdrawTabInterface
                  withdrawInput={withdrawInput}
                  handleInputChange={handleInputChange}
                  inputError={inputError}
                  withdrawalOption={withdrawalOption}
                  setWithdrawalOption={setWithdrawalOption}
                  focusedInput={focusedInput}
                  setFocusedInput={setFocusedInput}
                  isLoading={isLoading}
                  connected={connected}
                  handleClick={handleClick}
                />
              ) : (
                <MintTabInterface
                  mintInput={mintInput}
                  handleInputChange={handleInputChange}
                  inputError={inputError}
                  isCalculating={isCalculating || isDebouncing}
                  autoStake={autoStake}
                  focusedInput={focusedInput}
                  setFocusedInput={setFocusedInput}
                  isLoading={isLoading}
                  connected={connected}
                  handleClick={handleClick}
                  handleAutoStakeChange={handleAutoStakeToggle}
                />
              )}
            </div>
          </div>
        </div>
      </BaseCard>
    </>
  );
}
