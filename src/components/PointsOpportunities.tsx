import Image from 'next/image';
import BaseCard from './ui/base-card';

interface TokenCardProps {
  tokenName: string;
  tokenLogo: string;
  mintPoints?: string;
  dailyPoints: string;
  description: string;
}

const TokenCard = ({
  tokenName,
  tokenLogo,
  mintPoints,
  dailyPoints,
  description,
}: TokenCardProps) => (
  <div className="relative w-full">
    <BaseCard
      topGlow
      bottomGlow
      gradientBorder
      className="transition-all hover:scale-[1.02] h-full"
    >
      <div className="p-6 space-y-4">
        <div className="flex items-center gap-2 ">
          <Image src={tokenLogo} alt={tokenName} width={32} height={32} className="rounded-full" />
          <span className="text-text-primary text-lg font-medium">{tokenName}</span>
        </div>

        {mintPoints && (
          <div>
            <div className="text-text-secondary">Mint kAPT</div>
            <div>
              <span className="bg-earn-gradient bg-clip-text text-transparent text-text-tertiary font-medium">
                {mintPoints}
              </span>
              <span className="text-text-primary"> per kAPT minted</span>
            </div>
          </div>
        )}

        <div>
          <div className="text-text-secondary">{description}</div>
          <div>
            <span className="bg-earn-gradient bg-clip-text text-transparent text-text-tertiary font-medium">
              {dailyPoints}
            </span>
            <span className="text-text-primary"> / Day (Per {tokenName})</span>
          </div>
        </div>
      </div>
    </BaseCard>
  </div>
);

export default function PointsOpportunities() {
  return (
    <div className="flex flex-col gap-8">
      <h2 className="text-2xl font-semibold text-text-primary">Points opportunities</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <TokenCard
          tokenName="kAPT"
          tokenLogo="/kapt-logo.svg"
          mintPoints="100 Points"
          dailyPoints="30 Points"
          description="Hold & use kAPT in DeFi"
        />
        <TokenCard
          tokenName="stkAPT"
          tokenLogo="/stkapt-logo.svg"
          dailyPoints="10 Points"
          description="Hold & use stkAPT in DeFi"
        />
      </div>
    </div>
  );
}
