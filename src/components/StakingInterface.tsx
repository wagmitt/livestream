'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { truncateAddress, useWallet } from '@aptos-labs/wallet-adapter-react';
import { Loader2, Repeat } from 'lucide-react';
import { useStaking } from '@/context/StakingContext';
import { stake } from '@/lib/entry-functions/stake';
import { unstake } from '@/lib/entry-functions/unstake';
import { aptosClient } from '@/lib/utils/aptosClient';
import { Wallet as WalletSelector } from './Wallet';
import InfoTooltip from './ui/InfoTooltip';
import { toast } from '@/hooks/use-toast';
import { getExplorerLink, Network } from '@/lib/utils/getExplorerLink';
import BaseCard from './ui/base-card';
import PostTransactionModal, {
  PostTransactionModalType,
  showShouldModal,
} from './PostTransactionModal';
import { useKofiData } from '@/context/KofiDataContext';
import { TokenSwapSteps } from './TokenSwapSteps';
import { useUserData } from '@/context/UserDataContext';
import { InputWithToken } from './InputWithToken';
import { Stats } from './Stats';

type StakingInputType = 'input' | 'output';

export default function StakingInterface() {
  const [stakeInput, setStakeInput] = useState<{
    kapt: string;
    stkapt: string;
  }>({ kapt: '', stkapt: '' });
  const [inputError, setInputError] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'stake' | 'unstake'>('stake');
  const { connected, signAndSubmitTransaction, network } = useWallet();
  const [focusedInput, setFocusedInput] = useState<StakingInputType | null>(null);
  const { setMode } = useStaking();
  const [isLoading, setIsLoading] = useState(false);
  const [kaptBalance, setKaptBalance] = useState<number | null>(null);
  const [stkaptBalance, setStkaptBalance] = useState<number | null>(null);
  const [openModal, setOpenModal] = useState<boolean>(false);
  const { kaptToStkaptRate, stkaptToKaptRate } = useKofiData();
  const { refetch, balances } = useUserData();

  useEffect(() => {
    // Update local state from UserDataContext
    setKaptBalance(balances.kapt);
    setStkaptBalance(balances.stkapt);
  }, [balances]);

  const handleInputChange = (value: string, type: StakingInputType) => {
    const numValue = parseFloat(value) || 0;
    setInputError('');

    // Check for insufficient balance
    if (activeTab === 'stake' && type === 'input') {
      const kaptBalanceInDecimal = kaptBalance !== null ? kaptBalance / 100000000 : 0;
      if (numValue > kaptBalanceInDecimal) {
        setInputError(
          `Insufficient kAPT balance. You have ${kaptBalanceInDecimal.toFixed(8)} kAPT available.`
        );
      }

      if (numValue > 0 && numValue < 0.0001) {
        setInputError('Minimum amount is 0.0001');
        return;
      }
    } else if (activeTab === 'unstake' && type === 'input') {
      const stkaptBalanceInDecimal = stkaptBalance !== null ? stkaptBalance / 100000000 : 0;
      if (numValue > stkaptBalanceInDecimal) {
        setInputError(
          `Insufficient stkAPT balance. You have ${stkaptBalanceInDecimal.toFixed(8)} stkAPT available.`
        );
      }
    }

    // Helper function to round to 8 decimal places
    const roundTo8DecimalPlaces = (num: number) => {
      return Math.round(num * 1e8) / 1e8;
    };

    if (activeTab === 'stake') {
      if (type === 'input') {
        // User is entering kAPT amount
        const stkaptAmount = roundTo8DecimalPlaces(numValue * kaptToStkaptRate);
        setStakeInput({ kapt: value, stkapt: stkaptAmount.toFixed(8) });
      } else {
        // User is entering stkAPT amount
        const kaptAmount = roundTo8DecimalPlaces(numValue * stkaptToKaptRate);
        setStakeInput({ kapt: kaptAmount.toFixed(8), stkapt: value });
      }
    } else {
      // Unstake tab
      if (type === 'input') {
        // User is entering stkAPT amount
        const kaptAmount = roundTo8DecimalPlaces(numValue * stkaptToKaptRate);
        setStakeInput({ stkapt: value, kapt: kaptAmount.toFixed(8) });
      } else {
        // User is entering kAPT amount
        const stkaptAmount = roundTo8DecimalPlaces(numValue * kaptToStkaptRate);
        setStakeInput({ stkapt: stkaptAmount.toFixed(8), kapt: value });
      }
    }
  };

  // Reset inputs when switching tabs
  const handleTabChange = (tab: string) => {
    const newTab = tab as 'stake' | 'unstake';
    setActiveTab(newTab);
    // Map to StakingMode for context
    setMode(newTab === 'stake' ? 'stake' : 'withdraw');
    setStakeInput({ kapt: '', stkapt: '' });
    setInputError('');
  };

  const ErrorBanner = ({ error }: { error: string }) => (
    <div className="w-full flex items-center border rounded-xl border-border-alpha-error bg-background-error p-2 gap-2">
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M12.755 16.546H11.255L11.245 15.046H12.755V16.546ZM11.245 13.373H12.745V7.454H11.245V13.373ZM12 2.25C6.624 2.25 2.25 6.624 2.25 12C2.25 17.376 6.624 21.75 12 21.75C17.376 21.75 21.75 17.376 21.75 12C21.75 6.624 17.376 2.25 12 2.25Z"
          fill="#EA4343"
          fillOpacity="0.6"
        />
      </svg>
      <p className="text-text-primary text-[12px]">{error}</p>
    </div>
  );

  const ExchangeInfo = () => {
    const [isRateInverted, setIsRateInverted] = useState(false);

    const getExchangeRate = () => {
      if (activeTab === 'stake') {
        return isRateInverted
          ? `1 stkAPT = ${stkaptToKaptRate.toFixed(6)} kAPT`
          : `1 kAPT = ${kaptToStkaptRate.toFixed(6)} stkAPT`;
      } else {
        return isRateInverted
          ? `1 kAPT = ${(1 / stkaptToKaptRate).toFixed(6)} stkAPT`
          : `1 stkAPT = ${stkaptToKaptRate.toFixed(6)} kAPT`;
      }
    };

    const toggleRateInversion = () => {
      setIsRateInverted(!isRateInverted);
    };

    return (
      <div className="rounded-2xl border border-border-alpha-light">
        <div className="flex justify-between items-center p-4 lg:p-6">
          <div className="flex items-center gap-1 lg:gap-2">
            <span className="text-md text-text-primary whitespace-nowrap">Exchange rate</span>
            <InfoTooltip text="The rate of exchange between kAPT and stkAPT" />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-md text-text-primary font-vcr text-right">
              {getExchangeRate()}
            </span>
            <button
              onClick={toggleRateInversion}
              className="flex items-center justify-center min-h-[18px] min-w-[18px] bg-[#FFFFFF66] rounded-full hover:bg-[#FFFFFF99] transition-colors"
            >
              <Repeat stroke="hsla(0, 0%, 7%, 1)" className="h-3 w-3 text-icon-secondary" />
            </button>
          </div>
        </div>
        {/* <div className="px-6">
          <div className="border-t border-border-alpha-light" />
        </div>
        <div className="flex justify-between items-center p-4 lg:p-6">
          <div className="flex items-center gap-2">
            <span className="text-md text-text-primary">Management fee</span>
            <InfoTooltip text="10% of all staking rewards will go to Kofi" />
          </div>
          <span className="text-md text-text-primary font-vcr text-right">
            {activeTab === 'stake' ? '10' : '-'} %
          </span>
        </div> */}
        {/* <div className="px-6">
          <div className="border-t border-border-alpha-light" />
        </div>
        <div className="flex justify-between items-center p-6">
          <div className="flex items-center gap-2">
            <span className="text-md text-text-primary">
              Earned Kofi Points
            </span>
            <InfoTooltip text="The amount of Kofi points earned from minting or staking" />
          </div>
          <div className="flex items-center gap-2">
            <Image src="/kofee.svg" alt="Kofi Points" width={24} height={24} />
            <span className="text-md font-vcr">
              <span className="text-text-tertiary">500</span>
              <span className="bg-earn-gradient bg-clip-text text-transparent">
                {" "}
                Kofi Points
              </span>
            </span>
          </div>
        </div> */}
      </div>
    );
  };

  const handleClick = async () => {
    if (!connected) return;

    // Validate input before proceeding
    if (activeTab === 'stake') {
      const kaptAmount = parseFloat(stakeInput.kapt) || 0;
      const kaptBalanceInDecimal = kaptBalance !== null ? kaptBalance / 100000000 : 0;

      if (kaptAmount <= 0) {
        setInputError('Please enter an amount greater than 0');
        return;
      }

      if (kaptAmount > kaptBalanceInDecimal) {
        setInputError(
          `Insufficient kAPT balance. You have ${kaptBalanceInDecimal.toFixed(8)} kAPT available.`
        );
        return;
      }
    } else {
      const stkaptAmount = parseFloat(stakeInput.stkapt) || 0;
      const stkaptBalanceInDecimal = stkaptBalance !== null ? stkaptBalance / 100000000 : 0;

      if (stkaptAmount <= 0) {
        setInputError('Please enter an amount greater than 0');
        return;
      }

      if (stkaptAmount > stkaptBalanceInDecimal) {
        setInputError(
          `Insufficient stkAPT balance. You have ${stkaptBalanceInDecimal.toFixed(8)} stkAPT available.`
        );
        return;
      }
    }

    setIsLoading(true);
    try {
      if (activeTab === 'stake') {
        await handleStake();
        // Reset input fields after successful transaction
        setStakeInput({ kapt: '', stkapt: '' });
      } else {
        await handleUnstake();
        // Reset input fields after successful transaction
        setStakeInput({ kapt: '', stkapt: '' });
      }

      // Refresh user data after successful transaction
      refetch();
    } finally {
      setIsLoading(false);
    }
  };

  const handleStake = async () => {
    try {
      // Round to 8 decimal places to avoid BigInt conversion issues
      const kaptAmountRounded = Math.floor(parseFloat(stakeInput.kapt) * 1e8) / 1e8;

      const response = await signAndSubmitTransaction(stake({ kaptAmount: kaptAmountRounded }));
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
        title: 'Successfully staked',
        description: truncateAddress(txnHash),
        url: getExplorerLink(
          txnHash,
          'transaction',
          network ? (network.name as Network) : 'mainnet'
        ),
      });

      // Refresh user data after successful stake
      refetch();

      setOpenModal(showShouldModal());
    } catch (error) {
      console.error('Error staking:', error);
      toast({
        title: 'Error',
        description: 'Failed to process transaction',
        variant: 'error',
      });
    }
  };

  const handleUnstake = async () => {
    try {
      // Round to 8 decimal places to avoid BigInt conversion issues
      const stkaptAmountRounded = Math.floor(parseFloat(stakeInput.stkapt) * 1e8) / 1e8;

      const response = await signAndSubmitTransaction(
        unstake({ stkaptAmount: stkaptAmountRounded })
      );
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
        title: 'Successfully unstaked',
        description: truncateAddress(txnHash),
        url: getExplorerLink(
          txnHash,
          'transaction',
          network ? (network.name as Network) : 'mainnet'
        ),
      });

      // Refresh user data after successful unstake
      refetch();

      setOpenModal(showShouldModal());
    } catch (error) {
      console.error('Error unstaking:', error);
      toast({
        title: 'Error',
        description: 'Failed to process transaction',
        variant: 'error',
      });
    }
  };

  return (
    <>
      <PostTransactionModal
        open={openModal}
        setOpen={setOpenModal}
        transactionType={
          activeTab === 'stake' ? PostTransactionModalType.STAKE : PostTransactionModalType.UNSTAKE
        }
        value={activeTab === 'stake' ? stakeInput.stkapt : stakeInput.kapt}
        token={activeTab === 'stake' ? 'stkAPT' : 'kAPT'}
      />
      <BaseCard bottomGlow className="max-w-[584px] mx-auto">
        <div className="p-2">
          <Stats />
          <div className="bg-background-primary rounded-2xl overflow-hidden border border-border-alpha-light">
            <div className="px-4 pt-5 pb-2">
              <Tabs defaultValue="stake" className="w-full" onValueChange={handleTabChange}>
                <TabsList className="grid h-auto w-full grid-cols-2 bg-semantic-neutral-alpha gap-2 p-2 rounded-full shadow-lg shadow-black/25">
                  <TabsTrigger
                    value="stake"
                    className="rounded-full py-2 text-text-primary data-[state=active]:border-[1px] data-[state=inactive]:border-tab-active-border data-[state=active]:border-tab-active-border data-[state=active]:bg-tab-active data-[state=active]:shadow-[inset_0_4px_4px_rgba(0,0,0,0.2),inset_0_-4px_4px_rgba(0,0,0,0.2)] data-[state=active]:text-text-primary data-[state=inactive]:bg-transparent data-[state=inactive]:text-text-secondary"
                  >
                    Stake
                  </TabsTrigger>
                  <TabsTrigger
                    value="unstake"
                    className="rounded-full py-2 text-text-primary data-[state=active]:border-[1px] data-[state=inactive]:border-tab-active-border data-[state=active]:border-tab-active-border data-[state=active]:bg-tab-active data-[state=active]:shadow-[inset_0_4px_4px_rgba(0,0,0,0.2),inset_0_-4px_4px_rgba(0,0,0,0.2)] data-[state=active]:text-text-primary data-[state=inactive]:bg-transparent data-[state=inactive]:text-text-secondary"
                  >
                    Unstake
                  </TabsTrigger>
                </TabsList>
              </Tabs>
            </div>

            <div className="p-4 space-y-4">
              <div className="space-y-6">
                <InputWithToken
                  value={activeTab === 'stake' ? stakeInput.kapt : stakeInput.stkapt}
                  onChange={value => handleInputChange(value, 'input')}
                  token={activeTab === 'stake' ? 'kAPT' : 'stkAPT'}
                  tokenLogo={activeTab === 'stake' ? '/kapt-logo.svg' : '/stkapt-logo.svg'}
                  inputType="kapt"
                  title=""
                  error={inputError}
                  focusedInput={focusedInput === 'input' ? 'kapt' : null}
                  setFocusedInput={type => setFocusedInput(type ? 'input' : null)}
                />

                <InputWithToken
                  value={activeTab === 'stake' ? stakeInput.stkapt : stakeInput.kapt}
                  onChange={value => handleInputChange(value, 'output')}
                  token={activeTab === 'stake' ? 'stkAPT' : 'kAPT'}
                  tokenLogo={activeTab === 'stake' ? '/stkapt-logo.svg' : '/kapt-logo.svg'}
                  inputType="kapt"
                  title="To receive"
                  error={inputError}
                  focusedInput={focusedInput === 'output' ? 'kapt' : null}
                  setFocusedInput={type => setFocusedInput(type ? 'output' : null)}
                />

                {inputError && <ErrorBanner error={inputError} />}
              </div>

              <TokenSwapSteps
                mode={activeTab === 'stake' ? 'Stake' : 'Unstake'}
                aptAmount="0"
                kAptAmount={stakeInput.kapt}
                stkAmount={stakeInput.stkapt}
              />

              <ExchangeInfo />

              <div className="p-4">
                {!connected ? (
                  <WalletSelector />
                ) : (
                  <Button
                    className="w-full h-[56px] bg-button-primary hover:bg-button-primary/90 text-text-primary font-medium text-lg rounded-full"
                    onClick={handleClick}
                    disabled={isLoading || inputError !== ''}
                  >
                    {isLoading ? (
                      <div className="flex items-center justify-center gap-2">
                        <Loader2 className="h-5 w-5 animate-spin" />
                        {activeTab === 'stake' ? 'Staking...' : 'Unstaking...'}
                      </div>
                    ) : activeTab === 'stake' ? (
                      'Stake kAPT'
                    ) : (
                      'Unstake stkAPT'
                    )}
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
      </BaseCard>
    </>
  );
}
