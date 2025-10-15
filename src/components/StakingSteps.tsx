import { useKofiData } from '@/context/KofiDataContext';
import { cn } from '@/lib/utils';

interface StepProps {
  number: number;
  title: string;
  description: React.ReactNode;
  icon: React.ReactNode;
  isLast?: boolean;
}

const Step = ({ number, title, description, icon, isLast }: StepProps) => (
  <div className="flex gap-8">
    <div className="flex flex-col items-center pt-3">
      <div className="flex text-text-primary min-h-6 size-6 border border-border-alpha-strong items-center justify-center rounded-full bg-semantic-neutral-alpha text-xs">
        {number}
      </div>
      {!isLast && <div className="h-full w-px bg-border-alpha-light mt-2" />}
    </div>
    <div className={cn('pb-8', isLast && 'pb-0')}>
      <div className="flex items-center gap-2">
        <div className="flex text-text-primary min-h-12 size-12 border-[0.5px] border-border-alpha-strong items-center justify-center rounded-full bg-background-surface text-xs">
          {icon}
        </div>
      </div>
      <h3 className="mt-2 text-base font-medium text-text-primary">{title}</h3>
      <p className="mt-1 text-sm text-text-secondary">{description}</p>
    </div>
  </div>
);

export default function StakingSteps() {
  const { stats } = useKofiData();

  return (
    <div className="space-y-4">
      <div className="rounded-2xl p-6">
        <div className="space-y-2">
          <Step
            number={1}
            title="Mint kAPT with APT"
            description={
              <>
                Mint kAPT directly using APT. kAPT is a 1:1 liquid representation of APT in the Kofi
                ecosystem.
              </>
            }
            icon={
              <svg
                width="18"
                height="18"
                viewBox="0 0 18 18"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M12.2011 9.57616C12.1826 9.58158 12.1643 9.58724 12.1457 9.59233C12.0323 9.62449 11.9161 9.64424 11.8008 9.64424C11.2923 9.64424 11.0052 9.30074 11.1594 8.87699C11.2722 8.56708 11.5683 8.30558 11.9298 8.18449C12.49 7.98016 12.8814 7.51424 12.8814 6.97209C12.8814 6.24156 12.1707 5.64933 11.2941 5.64933C10.4174 5.64933 9.70674 6.24156 9.70674 6.97209V11.0286C9.70674 12.0042 9.14157 12.8596 8.29582 13.3434C7.83482 13.6072 7.29179 13.7622 6.70858 13.7622C5.05528 13.7622 3.71032 12.5359 3.71032 11.0286C3.71032 10.5487 3.8475 10.0982 4.08656 9.70583C4.45653 9.09858 5.073 8.63358 5.81138 8.42158C5.93768 8.38233 6.06679 8.36074 6.19409 8.36074C6.70484 8.36074 6.99334 8.70583 6.83843 9.13149C6.73345 9.41991 6.45074 9.66833 6.12114 9.80041C6.08177 9.81358 6.04346 9.82833 6.00565 9.84383C5.48209 10.06 5.12126 10.5086 5.12126 11.0286C5.12126 11.7591 5.83189 12.3512 6.70858 12.3512C7.58515 12.3512 8.29582 11.7591 8.29582 11.0286V6.97209C8.29582 5.99647 8.86099 5.14106 9.70674 4.65717C10.1678 4.39343 10.7108 4.23838 11.2941 4.23838C12.9473 4.23838 14.2923 5.46469 14.2923 6.97209C14.2923 7.45183 14.1551 7.90249 13.9161 8.29483C13.5477 8.89941 12.935 9.36283 12.2011 9.57616ZM0.667969 9.00033C0.667969 13.6027 4.39894 17.3337 9.00132 17.3337C13.6037 17.3337 17.3347 13.6027 17.3347 9.00033C17.3347 4.39796 13.6037 0.666992 9.00132 0.666992C4.39894 0.666992 0.667969 4.39796 0.667969 9.00033Z"
                  fill="#81C714"
                />
              </svg>
            }
          />
          <Step
            number={2}
            title="Stake kAPT to stkAPT"
            description={
              <>
                Stake kAPT to stkAPT, a yield bearing asset which increases in value every day,
                earning you up to{' '}
                <span className="bg-earn-gradient bg-clip-text text-transparent">
                  {stats.apr?.toFixed(2) ?? '0.00'}% APR
                </span>{' '}
                in the Kofi ecosystem.
              </>
            }
            icon={
              <svg
                width="20"
                height="20"
                viewBox="0 0 20 20"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M3.33333 1.66699C2.8731 1.66699 2.5 2.04009 2.5 2.50033V11.667C2.5 12.1272 2.8731 12.5003 3.33333 12.5003H16.6667C17.1269 12.5003 17.5 12.1272 17.5 11.667V2.50033C17.5 2.04009 17.1269 1.66699 16.6667 1.66699H3.33333ZM4.16667 10.8337V3.33366H15.8333V10.8337H4.16667ZM3.33333 14.167C2.8731 14.167 2.5 14.5401 2.5 15.0003V18.3337H4.16667V15.8337H15.8333V18.3337H17.5V15.0003C17.5 14.5401 17.1269 14.167 16.6667 14.167H3.33333Z"
                  fill="#81C714"
                />
              </svg>
            }
          />
          <Step
            number={3}
            title="Use stkAPT in DeFi"
            description="Earn additional yields and points by using stkAPT with our DeFi partners, such as Aries Markets, Hyperion, and more."
            icon={
              <svg
                width="20"
                height="20"
                viewBox="0 0 20 20"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M4.99967 17.917C3.38884 17.917 2.08301 16.6112 2.08301 15.0004C2.08301 13.3895 3.38884 12.0837 4.99967 12.0837C6.32067 12.0837 7.43657 12.9619 7.79535 14.1664L12.4997 14.1665V12.5004L14.1663 12.4999V7.70318L12.2972 5.83317H7.49967V7.50038H2.49967V2.50038H7.49967V4.16651H12.2972L14.9997 1.46484L18.5352 5.00038L15.833 7.70151V12.4999L17.4997 12.5004V17.5004H12.4997V15.8332L7.7955 15.8339C7.43687 17.0386 6.32087 17.917 4.99967 17.917ZM4.99967 13.7504C4.30932 13.7504 3.74967 14.31 3.74967 15.0004C3.74967 15.6908 4.30932 16.2504 4.99967 16.2504C5.69003 16.2504 6.24967 15.6908 6.24967 15.0004C6.24967 14.31 5.69003 13.7504 4.99967 13.7504ZM15.833 14.167H14.1663V15.8337H15.833V14.167ZM14.9997 3.82186L13.8212 5.00038L14.9997 6.17889L16.1782 5.00038L14.9997 3.82186ZM5.83301 4.16704H4.16634V5.83371H5.83301V4.16704Z"
                  fill="#81C714"
                />
              </svg>
            }
            isLast
          />
        </div>
      </div>
    </div>
  );
}
