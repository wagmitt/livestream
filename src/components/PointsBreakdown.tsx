import { useWallet } from '@aptos-labs/wallet-adapter-react';
import { Wallet } from './Wallet';
import BaseCard from './ui/base-card';
import Image from 'next/image';
import { PointsHistoryItem } from '@/services/referralService';

function PointsBreakdownRow({
  activityName,
  points,
  description,
}: {
  activityName: string;
  points: number;
  description: string;
}) {
  return (
    <tr className="py-[20px]">
      <td className="py-2 lg:py-4 min-w-[200px]">
        <p className="text-text-secondary">{activityName}</p>
      </td>
      <td className="py-2 lg:py-4 min-w-[200px]">
        <div className="flex items-center gap-1">
          <Image
            src="/rank-100.svg"
            alt="Logo"
            width={20}
            height={13.33}
            className="w-[20px] h-[13.33px]"
          />
          {/*Unable to use next/image here, some weird z-index is happening*/}
          <p className="text-base text-text-primary">{points}</p>
        </div>
      </td>
      <td className="py-2 lg:py-4 min-w-[200px]">
        <p className=" text-base text-text-secondary">{description}</p>
      </td>
    </tr>
  );
}

export default function PointsBreakdown({ pointsHistory }: { pointsHistory: PointsHistoryItem[] }) {
  const { connected } = useWallet();

  if (!connected) {
    return (
      <div className="w-full flex items-center justify-center bg-background-secondary rounded-2xl lg:rounded-3xl border border-border-alpha-light">
        <div className="w-[129px]">
          <Wallet />
        </div>
      </div>
    );
  }

  return (
    <BaseCard topGlow bottomGlow gradientBorder>
      <div className="py-2 lg:py-8 px-1 lg:rounded-3xl overflow-x-auto scrollbar-thin scrollbar-thumb-[#404040] scrollbar-track-[#2B2B2B]">
        <div className="overflow-y-auto max-h-[300px] pl-[14px] lg:pl-[60px] pr-[26px] lg:pr-[72px] scrollbar-thin scrollbar-thumb-[#404040] scrollbar-track-[#2B2B2B]">
          <table className="w-full border-collapse">
            <thead className="sticky top-0 bg-background-secondary border-b border-border-alpha-light">
              <tr>
                <th className="py-2 min-w-[200px]">
                  <p className="font-medium text-text-primary text-base text-start">Activity</p>
                </th>
                <th className="py-2 min-w-[200px]">
                  <p className="font-medium text-text-primary text-base text-start">
                    Kofi Points Earn
                  </p>
                </th>
                <th className="py-2 min-w-[200px]">
                  <p className="font-medium text-text-primary text-base text-start">
                    Base Earn Rate
                  </p>
                </th>
              </tr>
            </thead>
            <tbody>
              {pointsHistory.map((row, id) => (
                <PointsBreakdownRow
                  key={id}
                  activityName={row.type}
                  points={row.amount}
                  description={row.source}
                />
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </BaseCard>
  );
}
