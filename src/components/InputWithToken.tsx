'use client';

import { useRef, useEffect, useState } from 'react';
import Image from 'next/image';
import { Wallet } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useUserData } from '@/context/UserDataContext';
import {
  formatCurrency,
  formatTokenAmount,
  calculateDollarValue,
  fromOctas,
} from '@/lib/utils/currencyConversion';
import { useWallet } from '@aptos-labs/wallet-adapter-react';
import { useToast } from '@/hooks/use-toast';
import { useKofiData } from '@/context/KofiDataContext';

export type InputType = 'apt' | 'kapt';

interface InputWithTokenProps {
  value: string;
  onChange?: (value: string) => void;
  disabled?: boolean;
  token: string;
  tokenLogo: string;
  inputType: InputType;
  title: string;
  error?: string;
  focusedInput: InputType | null;
  setFocusedInput: (input: InputType | null) => void;
}

const formatNumberWithCommas = (value: string): string => {
  if (!value || value === '.') return value;

  const parts = value.split('.');

  parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');

  return parts.length > 1 ? `${parts[0]}.${parts[1]}` : parts[0];
};

export function InputWithToken({
  value,
  onChange,
  disabled = false,
  token,
  tokenLogo,
  inputType,
  title,
  error,
  focusedInput,
  setFocusedInput,
}: InputWithTokenProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const { connected } = useWallet();
  const { balances } = useUserData();
  const { stats } = useKofiData();
  const { toast } = useToast();
  const [rawValue, setRawValue] = useState(value);
  const [cursorPosition, setCursorPosition] = useState<number | null>(null);

  const showBalance =
    connected &&
    ((inputType === 'apt' && token === 'APT') ||
      (token === 'kAPT' && balances.kapt !== null) ||
      (token === 'stkAPT' && balances.stkapt !== null));

  const getBalance = () => {
    let balance: number | null = null;

    if (token === 'APT' && balances.apt !== null) {
      balance = Number(fromOctas(balances.apt));
    } else if (token === 'kAPT' && balances.kapt !== null) {
      balance = Number(fromOctas(balances.kapt));
    } else if (token === 'stkAPT' && balances.stkapt !== null) {
      balance = Number(fromOctas(balances.stkapt));
    }

    if (balance === null) return '...';

    // Format for different screen sizes
    return (
      <>
        <span className="hidden sm:inline">{formatTokenAmount(balance, 8)}</span>
        <span className="inline sm:hidden">{formatTokenAmount(balance, 2)}</span>
      </>
    );
  };

  const getDollarValue = () => {
    const dollarValue = calculateDollarValue(value, stats.apt_price);
    return formatCurrency(dollarValue);
  };

  const handleMaxClick = () => {
    if (!onChange) return;

    let maxValue = '0';
    const GAS_RESERVE = 0.01; // Reserve 0.01 for gas fees

    if (token === 'APT' && balances.apt !== null) {
      const balance = fromOctas(balances.apt);
      // Only reserve gas for APT token and if balance is greater than the reserve
      if (balance > GAS_RESERVE) {
        maxValue = (balance - GAS_RESERVE).toString();
        // Show toast notification
        toast({
          title: 'Gas Reserved',
          description: `0.01 APT has been reserved for gas fees`,
          variant: 'default',
          duration: 3000,
        });
      } else {
        maxValue = balance.toString();
      }
    } else if (token === 'kAPT' && balances.kapt !== null) {
      maxValue = fromOctas(balances.kapt).toString();
    } else if (token === 'stkAPT' && balances.stkapt !== null) {
      maxValue = fromOctas(balances.stkapt).toString();
    }

    onChange(maxValue);
  };

  const handleComponentClick = () => {
    if (!disabled && inputRef.current) {
      inputRef.current.focus();
      setFocusedInput(inputType);
    }
  };

  useEffect(() => {
    if (focusedInput === inputType && inputRef.current) {
      inputRef.current.focus();
    }
  }, [value, inputType, focusedInput]);

  // Update cursor position after formatting
  useEffect(() => {
    if (inputRef.current && cursorPosition !== null) {
      inputRef.current.setSelectionRange(cursorPosition, cursorPosition);
    }
  }, [cursorPosition, rawValue]);

  // Update raw value when the value prop changes (e.g., from Max button)
  useEffect(() => {
    setRawValue(value);
  }, [value]);

  return (
    <div className="space-y-2">
      <span className="text-sm text-text-secondary">{title}</span>
      <div
        className={cn(
          'border rounded-2xl',
          focusedInput === inputType ? 'border-border-alpha-strong' : 'border-transparent',
          error ? 'border-border-alpha-error' : ''
        )}
      >
        <div
          className="flex flex-col h-[88px] bg-semantic-neutral-alpha rounded-2xl shadow-lg shadow-black/25 cursor-pointer"
          onClick={handleComponentClick}
        >
          <div className="flex-1 flex items-center px-4">
            <input
              ref={inputRef}
              type="text"
              value={formatNumberWithCommas(rawValue)}
              onChange={e => {
                // Save cursor position before removing commas
                const cursorPos = e.target.selectionStart;
                const inputValue = e.target.value;

                // Count commas before cursor
                const commasBefore = (inputValue.substring(0, cursorPos || 0).match(/,/g) || [])
                  .length;

                // Remove all commas for processing
                const cleanValue = inputValue.replace(/,/g, '');

                // Validate it's a valid number with only one decimal point
                if (!/^(\d*\.?\d{0,8}|\d+)$/.test(cleanValue) && cleanValue !== '') return;

                // Prevent negative values
                if (cleanValue.startsWith('-')) return;

                // Handle leading zeros
                let processedValue = cleanValue;
                if (
                  processedValue.length > 1 &&
                  processedValue.startsWith('0') &&
                  !processedValue.startsWith('0.')
                ) {
                  processedValue = processedValue.replace(/^0+/, '');
                }

                // Prevent lone decimal point
                if (processedValue === '.') {
                  processedValue = '0.';
                }

                // Check decimal places
                const parts = processedValue.split('.');
                if (parts[1] && parts[1].length > 8) return;

                // Update the raw value
                setRawValue(processedValue);

                // Pass the clean numerical value to parent
                onChange?.(processedValue);

                // Calculate new cursor position after formatting
                const valueWithCommas = formatNumberWithCommas(processedValue);
                const newCommasBefore = (
                  valueWithCommas.substring(0, cursorPos || 0).match(/,/g) || []
                ).length;
                const commasDiff = newCommasBefore - commasBefore;

                // Set cursor position after formatting
                setTimeout(() => {
                  const newCursorPos = (cursorPos || 0) + commasDiff;
                  setCursorPosition(newCursorPos);
                }, 0);
              }}
              className="w-full bg-transparent text-text-primary focus:outline-none focus:ring-0 font-vcr text-2xl"
              placeholder="0"
              disabled={disabled}
              onFocus={() => setFocusedInput(inputType)}
              onBlur={() => setFocusedInput(null)}
              onClick={e => e.stopPropagation()}
            />
            <div className="flex items-center gap-2 w-full justify-end">
              <Image src={tokenLogo} alt={token} width={24} height={24} className="rounded-full" />
              <span className="text-lg font-medium text-text-primary">{token}</span>
            </div>
          </div>
          <div className="flex justify-between items-center px-4 pb-2">
            <span className="text-sm text-text-secondary font-vcr">{getDollarValue()}</span>
            {showBalance && (
              <div className="flex items-center gap-1">
                <Wallet className="h-4 w-4 text-icon-secondary" />
                <span className="text-sm text-text-secondary font-vcr">
                  {typeof getBalance() === 'object'
                    ? getBalance()
                    : formatNumberWithCommas(getBalance().toString())}{' '}
                  {token}{' '}
                  {title !== 'To receive' && (
                    <button
                      onClick={e => {
                        e.stopPropagation();
                        handleMaxClick();
                      }}
                      className="text-text-tertiary hover:text-text-tertiary/80 cursor-pointer"
                    >
                      Max
                    </button>
                  )}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
