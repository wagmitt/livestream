'use client';

import { useRef, useState, useEffect } from 'react';
import { InputWithToken, type InputType } from './InputWithToken';
import { ErrorBanner } from './ErrorBanner';
import { TokenSwapSteps } from './TokenSwapSteps';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Loader2, Repeat } from 'lucide-react';
import { Wallet as WalletSelector } from './Wallet';
import { useUserData } from '@/context/UserDataContext';
import { useKofiData } from '@/context/KofiDataContext';
import { getMintQuote } from '@/lib/view-functions/getMintQuote';
import { fromOctas } from '@/lib/utils/currencyConversion';
import InfoTooltip from './ui/InfoTooltip';

interface MintTabInterfaceProps {
  mintInput: { apt: string; kapt: string; stkapt: string };
  handleInputChange: (value: string, type: InputType) => void;
  inputError: string;
  isCalculating: boolean;
  autoStake: boolean;
  focusedInput: InputType | null;
  setFocusedInput: (input: InputType | null) => void;
  isLoading: boolean;
  connected: boolean;
  handleClick: () => void;
  handleAutoStakeChange: (checked: boolean) => void;
}

const ExchangeInfo = ({
  autoStake,
  mintInput,
}: {
  autoStake: boolean;
  mintInput: { apt: string; kapt: string; stkapt: string };
}) => {
  const { isLoading } = useUserData();
  const { kaptToStkaptRate } = useKofiData();
  const [mintFee, setMintFee] = useState<string>('0');
  const prevInputRef = useRef<string>('');
  const [isRateInverted, setIsRateInverted] = useState(false);

  useEffect(() => {
    const fetchMintFee = async () => {
      if (mintInput.apt) {
        const numValue = parseFloat(mintInput.apt);
        // Only update if the input has actually changed
        if (numValue > 0 && mintInput.apt !== prevInputRef.current) {
          try {
            const quote = await getMintQuote({ aptAmount: numValue });
            const feeInApt = fromOctas(quote.fees);
            setMintFee(Number(feeInApt).toFixed(8));
            prevInputRef.current = mintInput.apt;
          } catch (error) {
            console.error('Error getting mint fee:', error);
            setMintFee('--');
          }
        } else if (numValue === 0 && mintInput.apt !== prevInputRef.current) {
          setMintFee('0.00000000');
          prevInputRef.current = mintInput.apt;
        }
      }
    };

    // Increased debounce to 1 second to match input handler
    const timeoutId = setTimeout(fetchMintFee, 1000);
    return () => clearTimeout(timeoutId);
  }, [mintInput.apt]);

  const getExchangeRate = () => {
    if (isLoading) return '--';

    if (autoStake) {
      // For Mint & Stake mode, show APT to stkAPT rate
      return isRateInverted
        ? `1 stkAPT = ${(1 / kaptToStkaptRate).toFixed(6)} APT`
        : `1 APT = ${kaptToStkaptRate.toFixed(6)} stkAPT`;
    } else {
      // For Mint only mode, show APT to kAPT rate (1:1 minus fees)
      // Since fees are variable, we just show the 1:1 relationship
      return isRateInverted ? `1 kAPT = 1 APT` : `1 APT = 1 kAPT`;
    }
  };

  const toggleRateInversion = () => {
    setIsRateInverted(!isRateInverted);
  };

  return (
    <div className="rounded-2xl border border-border-alpha-light">
      <div className="flex justify-between items-center p-4">
        <div className="flex items-center gap-1 lg:gap-2">
          <span className="text-sm lg:text-base text-text-primary whitespace-nowrap">
            Exchange rate
          </span>
          <InfoTooltip text="The rate of exchange between APT and kAPT or stkAPT (excluding minting fees)" />
        </div>
        <div className="flex items-center gap-2">
          <span className="text-md text-text-primary font-vcr text-right">{getExchangeRate()}</span>
          <button
            onClick={toggleRateInversion}
            className="flex items-center justify-center min-h-[18px] min-w-[18px] bg-[#FFFFFF66] rounded-full hover:bg-[#FFFFFF99] transition-colors"
          >
            <Repeat stroke="hsla(0, 0%, 7%, 1)" className="h-3 w-3 text-icon-secondary" />
          </button>
        </div>
      </div>
      <div className="px-4">
        <div className="border-t border-border-alpha-light" />
      </div>
      <div className="flex justify-between items-center p-4">
        <div className="flex items-center gap-1 lg:gap-2">
          <span className="text-sm lg:text-base text-text-primary">Minting fee</span>
          <InfoTooltip text="Minting fee to prevent arbitrage" />
        </div>
        <div className="flex items-center gap-2">
          <span className="text-base text-text-primary font-vcr text-right">{mintFee} APT</span>
        </div>
      </div>
      <div className="px-4">
        <div className="border-t border-border-alpha-light" />
      </div>
      {/* <div className="flex justify-between items-center p-4">
        <div className="flex items-center gap-2">
          <span className="text-sm lg:text-base text-text-primary">Earned Kofi Points</span>
          <InfoTooltip text="The amount of Kofi points earned from minting or staking" />
        </div>
        <div className="flex items-center gap-2">
          <Image src="/kofee.svg" alt="Kofi Points" width={24} height={24} />
          <span className="text-base font-medium text-right">
            <span className="text-text-tertiary">Coming Soon</span>
          </span>
        </div>
      </div> */}
    </div>
  );
};

export function MintTabInterface({
  mintInput,
  handleInputChange,
  inputError,
  autoStake,
  focusedInput,
  setFocusedInput,
  isLoading,
  connected,
  handleClick,
  handleAutoStakeChange,
}: MintTabInterfaceProps) {
  const { balances } = useUserData();
  const { stats } = useKofiData();

  const userAptBalance = fromOctas(balances.apt || '0');
  const inputAmount = parseFloat(mintInput.apt) || 0;
  const hasInsufficientBalance = inputAmount > userAptBalance;
  const balanceError = hasInsufficientBalance
    ? `Insufficient APT balance. You have ${userAptBalance.toFixed(8)} APT available.`
    : '';
  const displayError = balanceError || inputError;
  const isButtonDisabled =
    isLoading || hasInsufficientBalance || displayError !== '' || inputAmount === 0;

  // Get the correct output value based on the toggle state
  const getOutputValue = () => {
    return autoStake ? mintInput.stkapt : mintInput.kapt;
  };

  return (
    <div className="space-y-4">
      <div className="space-y-6">
        <InputWithToken
          value={mintInput.apt}
          onChange={value => handleInputChange(value, 'apt')}
          disabled={false}
          token="APT"
          tokenLogo="/apt-icon.svg"
          inputType="apt"
          title=""
          error={displayError}
          focusedInput={focusedInput}
          setFocusedInput={setFocusedInput}
        />

        <InputWithToken
          value={getOutputValue()}
          onChange={value => handleInputChange(value, 'kapt')}
          token={autoStake ? 'stkAPT' : 'kAPT'}
          tokenLogo={autoStake ? '/stkapt-logo.svg' : '/kapt-logo.svg'}
          inputType="kapt"
          title=""
          error={displayError}
          focusedInput={focusedInput}
          setFocusedInput={setFocusedInput}
        />

        {displayError && <ErrorBanner error={displayError} />}
      </div>

      <TokenSwapSteps
        mode={autoStake ? 'DepositAndStake' : 'Deposit'}
        aptAmount={mintInput.apt}
        kAptAmount={mintInput.kapt}
        stkAmount={mintInput.stkapt}
      />

      <div className="flex flex-col gap-4">
        <div className="flex justify-between items-center gap-2">
          <Label
            // htmlFor="stake"
            className="text-text-primary font-medium text-sm lg:text-base flex gap-1 items-center whitespace-nowrap"
          >
            Mint & Stake to stkAPT
            <div className="block md:hidden">
              <InfoTooltip
                text="By staking, you agree to stake your APT tokens and earn rewards from
            the network."
              />
            </div>
            <span
              className={`text-text-primary font-vcr text-sm lg:text-base px-3 lg:px-4 py-[2px] rounded-full ${
                autoStake ? 'bg-[#76BA16]' : 'bg-gray-400/80'
              }`}
            >
              {stats.apr?.toFixed(2) ?? '0.00'}%
            </span>
          </Label>
          <Switch
            id="stake"
            checked={autoStake}
            onCheckedChange={handleAutoStakeChange}
            className="data-[state=unchecked]:border-0.5 border-2 ring-1 ring-border-alpha-subtle data-[state=unchecked]:bg-bg-switch data-[state=checked]:bg-button-primary data-[state=checked]:ring-button-primary"
          />
        </div>
        <div className="hidden md:block">
          <div className="text-text-secondary text-sm">
            By staking, you agree to stake your APT tokens and earn rewards from the network.
          </div>
        </div>
      </div>

      <ExchangeInfo autoStake={autoStake} mintInput={mintInput} />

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
                {autoStake ? 'Minting & Staking...' : 'Minting...'}
              </div>
            ) : autoStake ? (
              'Mint & Stake'
            ) : (
              'Mint'
            )}
          </Button>
        )}
      </div>
    </div>
  );
}
