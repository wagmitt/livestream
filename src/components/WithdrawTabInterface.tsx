'use client';

import { InputWithToken, type InputType } from './InputWithToken';
import { TokenSwapSteps } from './TokenSwapSteps';
import { Button } from '@/components/ui/button';
import { Loader2 } from 'lucide-react';
import { Wallet as WalletSelector } from './Wallet';
import { formatTokenAmount } from '@/lib/utils/currencyConversion';
import InfoTooltip from './ui/InfoTooltip';
import { useUserData } from '@/context/UserDataContext';
import { ErrorBanner } from './ErrorBanner';
import { useQuery } from '@tanstack/react-query';
import { getPanoraQuote, Quote } from '@/lib/api/panora';

type WithdrawalOption = 'delayed' | 'instant';

interface WithdrawTabInterfaceProps {
  withdrawInput: { apt: string; kapt: string };
  handleInputChange: (value: string, type: InputType) => void;
  inputError: string;
  withdrawalOption: WithdrawalOption;
  setWithdrawalOption: (option: WithdrawalOption) => void;
  focusedInput: InputType | null;
  setFocusedInput: (input: InputType | null) => void;
  isLoading: boolean;
  connected: boolean;
  handleClick: () => void;
}

const WithdrawOptions = ({
  withdrawalOption,
  setWithdrawalOption,
  withdrawInput,
  quote,
  isQuoteLoading,
}: {
  withdrawalOption: WithdrawalOption;
  setWithdrawalOption: (option: WithdrawalOption) => void;
  withdrawInput: { apt: string; kapt: string };
  quote: Quote | undefined;
  isQuoteLoading: boolean;
}) => {
  return (
    <div className="grid grid-cols-2 gap-4 mb-6 border border-border-alpha-light p-3 rounded-xl">
      <div
        onClick={() => setWithdrawalOption('delayed')}
        className={`p-4 rounded-xl cursor-pointer transition-all flex flex-col justify-between
          ${
            withdrawalOption === 'delayed'
              ? 'bg-semantic-neutral-alpha '
              : 'bg-transparent hover:bg-semantic-neutral-alpha/10'
          }`}
      >
        <div className="flex justify-between items-start mb-4">
          <div className="flex flex-col gap-1">
            <span className="text-text-primary">Delayed in 14 days</span>
            <span className="text-text-secondary text-sm font-vcr">0% Unstake Fee</span>
          </div>
          <div className="flex items-center gap-1">
            <InfoTooltip text="Your kAPT will undergo the maximum 14 days unstaking lock-up period set by Aptos. This action is irreversible." />
          </div>
        </div>
        <div className="font-vcr text-text-primary text-sm">
          {formatTokenAmount(Number(withdrawInput.apt), 8)} APT
        </div>
      </div>
      <div
        onClick={() => setWithdrawalOption('instant')}
        className={`p-4 rounded-xl cursor-pointer transition-all flex flex-col justify-between
          ${
            withdrawalOption === 'instant'
              ? 'bg-semantic-neutral-alpha '
              : 'bg-transparent hover:bg-semantic-neutral-alpha/10'
          }`}
      >
        <div className="flex justify-between items-start mb-2">
          <span className="text-text-primary font-medium">Immediately via Panora</span>
          <div className="flex items-center gap-1">
            <InfoTooltip text="This rate is provided by Panora and includes all associated swap fees. Our platform charges 0% for this transaction." />
          </div>
        </div>
        <div className="font-vcr text-text-primary text-sm">
          {isQuoteLoading ? (
            <div className="flex items-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin" />
              Loading...
            </div>
          ) : (
            formatTokenAmount(Number(quote?.toTokenAmount || '0'), 8)
          )}{' '}
          APT
        </div>
      </div>
    </div>
  );
};

const WithdrawInfo = ({
  withdrawInput,
  quote,
  withdrawalOption,
}: {
  withdrawInput: { apt: string; kapt: string };
  quote: Quote | undefined;
  withdrawalOption: WithdrawalOption;
}) => {
  return (
    <div className="space-y-4 rounded-xl border border-border-alpha-light px-6">
      <div className="pt-4">
        <div className="flex justify-between items-center">
          <span className="text-text-primary text-md">You&apos;ll receive</span>
          <span className="text-text-primary font-vcr text-md">
            {withdrawalOption === 'delayed'
              ? formatTokenAmount(Number(withdrawInput.apt), 8)
              : formatTokenAmount(Number(quote?.toTokenAmount || '0'), 8)}{' '}
            APT
          </span>
        </div>
      </div>

      <div className="space-y-4">
        <div className="border-t border-border-alpha-light" />

        <div className="flex justify-between items-center pb-4">
          <div className="flex items-center gap-2">
            <span className="text-text-primary">Withdraw fee</span>
          </div>
          <span className="text-text-primary font-vcr">0%</span>
        </div>
      </div>
    </div>
  );
};

export function WithdrawTabInterface({
  withdrawInput,
  handleInputChange,
  inputError,
  withdrawalOption,
  setWithdrawalOption,
  focusedInput,
  setFocusedInput,
  isLoading,
  connected,
  handleClick,
}: WithdrawTabInterfaceProps) {
  const { balances } = useUserData();
  const userKaptBalance = balances.kapt ? Number(balances.kapt) / 100000000 : 0;
  const inputAmount = parseFloat(withdrawInput.kapt) || 0;
  const hasInsufficientBalance = inputAmount > userKaptBalance;
  const balanceError = hasInsufficientBalance
    ? `Insufficient kAPT balance. You have ${userKaptBalance.toFixed(8)} kAPT available.`
    : '';
  const displayError = balanceError || inputError;
  const isButtonDisabled =
    isLoading || hasInsufficientBalance || displayError !== '' || inputAmount === 0;

  const { data: quote, isLoading: isQuoteLoading } = useQuery({
    queryKey: ['panoraQuote', withdrawInput.kapt],
    queryFn: () => getPanoraQuote(withdrawInput.kapt),
    enabled: Number(withdrawInput.kapt) > 0,
    refetchInterval: 5_000,
  });
  return (
    <div className="space-y-4">
      <InputWithToken
        value={withdrawInput.kapt}
        onChange={value => handleInputChange(value, 'kapt')}
        token="kAPT"
        tokenLogo="/kapt-logo.svg"
        inputType="kapt"
        title=""
        error={displayError}
        focusedInput={focusedInput}
        setFocusedInput={setFocusedInput}
      />

      {displayError && <ErrorBanner error={displayError} />}

      <WithdrawOptions
        withdrawalOption={withdrawalOption}
        setWithdrawalOption={setWithdrawalOption}
        withdrawInput={withdrawInput}
        quote={quote}
        isQuoteLoading={isQuoteLoading}
      />

      <TokenSwapSteps
        mode="Withdraw"
        aptAmount={withdrawInput.apt}
        kAptAmount={withdrawInput.kapt}
        stkAmount={withdrawInput.kapt}
      />

      <WithdrawInfo
        withdrawInput={withdrawInput}
        quote={quote}
        withdrawalOption={withdrawalOption}
      />

      <div className="p-4">
        {!connected ? (
          <WalletSelector />
        ) : (
          <Button
            className="w-full h-[56px] bg-button-primary hover:bg-button-primary/90 text-text-primary font-medium text-lg rounded-full disabled:opacity-50 disabled:cursor-not-allowed"
            onClick={handleClick}
            disabled={isButtonDisabled}
          >
            {isLoading ? (
              <div className="flex items-center justify-center gap-2">
                <Loader2 className="h-5 w-5 animate-spin" />
                Withdrawing...
              </div>
            ) : (
              'Withdraw APT'
            )}
          </Button>
        )}
      </div>
    </div>
  );
}
