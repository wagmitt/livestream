'use client';

import Image from 'next/image';

// Define the possible modes as a type
type SwapMode = 'Deposit' | 'Withdraw' | 'Stake' | 'Unstake' | 'DepositAndStake';

interface TokenSwapStepsProps {
  mode: SwapMode;
  // @deprecated - These props are no longer used but kept for backward compatibility
  aptAmount?: string;
  kAptAmount?: string;
  stkAmount?: string;
}

export function TokenSwapSteps({
  mode,
  // These props are kept to maintain compatibility with existing code
  // but are no longer used in the component
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  aptAmount,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  kAptAmount,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  stkAmount,
}: TokenSwapStepsProps) {
  // Define steps based on the mode
  const getSteps = () => {
    switch (mode) {
      case 'Deposit':
        return [
          {
            token: 'APT',
            logo: '/apt-icon.svg',
          },
          {
            token: 'kAPT',
            logo: '/kapt-logo.svg',
          },
        ];
      case 'Withdraw':
        return [
          {
            token: 'kAPT',
            logo: '/kapt-logo.svg',
          },
          {
            token: 'APT',
            logo: '/apt-icon.svg',
          },
        ];
      case 'Stake':
        return [
          {
            token: 'kAPT',
            logo: '/kapt-logo.svg',
          },
          {
            token: 'stkAPT',
            logo: '/stkapt-logo.svg',
          },
        ];
      case 'Unstake':
        return [
          {
            token: 'stkAPT',
            logo: '/stkapt-logo.svg',
          },
          {
            token: 'kAPT',
            logo: '/kapt-logo.svg',
          },
        ];
      case 'DepositAndStake':
        return [
          {
            token: 'APT',
            logo: '/apt-icon.svg',
          },
          {
            token: 'kAPT',
            logo: '/kapt-logo.svg',
          },
          {
            token: 'stkAPT',
            logo: '/stkapt-logo.svg',
          },
        ];
      default:
        return [];
    }
  };

  // Get the action text for each step
  const getStepText = (index: number) => {
    switch (mode) {
      case 'Deposit':
        return 'Deposit';
      case 'Withdraw':
        return 'Withdraw';
      case 'Stake':
        return 'Stake';
      case 'Unstake':
        return 'Unstake';
      case 'DepositAndStake':
        return index === 0 ? 'Deposit' : 'Stake';
      default:
        return '';
    }
  };

  const steps = getSteps();

  return (
    <div className="w-full bg-background-primary rounded-2xl py-2 px-6 xs:py-8 relative">
      {/* Scrollable container with custom scrollbar */}
      <div className="overflow-x-auto scrollbar-thin scrollbar-thumb-border-alpha-light scrollbar-track-transparent pb-2 -mb-2 relative">
        {/* Fade effect on edges to indicate scrollability */}
        {/* <div className="absolute left-0 top-0 bottom-0 w-8 bg-gradient-to-r from-background-primary to-transparent pointer-events-none z-10"></div>
        <div className="absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-l from-background-primary to-transparent pointer-events-none z-10"></div> */}

        <div className="flex items-start justify-between min-w-max space-x-1 xs:space-x-1 sm:space-x-2">
          {steps.map((step, index) => (
            <div
              key={step.token}
              className={`flex items-start ${
                index < steps.length - 1
                  ? 'flex-1 min-w-[60px] xs:min-w-[100px] sm:min-w-[120px] md:min-w-[150px]'
                  : ''
              }`}
            >
              <div className="flex flex-col items-center">
                <div className="w-[36px] h-[36px] xs:w-[40px] xs:h-[40px] sm:w-[46px] sm:h-[46px] md:w-[52px] md:h-[52px] rounded-full bg-semantic-neutral-alpha border border-border-alpha-light flex items-center justify-center mb-1 xs:mb-3 sm:mb-4">
                  <Image
                    src={step.logo}
                    alt={step.token}
                    width={36}
                    height={36}
                    className="rounded-full w-[28px] h-[28px] xs:w-[32px] xs:h-[32px] sm:w-[38px] sm:h-[38px] md:w-[44px] md:h-[44px]"
                  />
                </div>
                <div className="flex flex-col items-center gap-0.5 xs:block">
                  <span className="text-sm sm:text-base text-text-secondary font-vcr tracking-widest">
                    {step.token}
                  </span>
                </div>
              </div>
              {index < steps.length - 1 && (
                <div className="flex-1 flex items-center py-2 xs:pt-[16px]">
                  <div className="w-full relative flex items-center pl-2">
                    <div className="h-[2px] flex-1 bg-[#6B7280]" />

                    <span className="text-sm text-text-secondary font-vcr tracking-widest px-2 whitespace-nowrap hidden xs:inline">
                      {getStepText(index)}
                    </span>
                    <div className="flex-1 flex items-center">
                      <div className="h-[2px] flex-1 bg-[#6B7280] -mr-[5px]" />
                      <svg
                        width="20"
                        height="20"
                        viewBox="0 0 24 24"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                        className="xs:w-[24px] xs:h-[24px]"
                      >
                        <path
                          d="M5 12H19M19 12L12 5M19 12L12 19"
                          stroke="#6B7280"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Custom scrollbar styles */}
      <style jsx global>{`
        /* Custom scrollbar styles */
        .scrollbar-thin::-webkit-scrollbar {
          height: 6px;
        }
        .scrollbar-thin::-webkit-scrollbar-track {
          background: transparent;
        }
        .scrollbar-thin::-webkit-scrollbar-thumb {
          background-color: rgba(255, 255, 255, 0.1);
          border-radius: 20px;
        }
        .scrollbar-thin::-webkit-scrollbar-thumb:hover {
          background-color: rgba(255, 255, 255, 0.2);
        }

        /* For Firefox */
        .scrollbar-thin {
          scrollbar-width: thin;
          scrollbar-color: rgba(255, 255, 255, 0.1) transparent;
        }
      `}</style>
    </div>
  );
}
