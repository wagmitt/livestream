import { LeaderboardResponse } from '@/lib/api/getKolLeaderboard';
import { PointsLeaderboardRow } from './PointsLeaderboard';
import BaseCard from './ui/base-card';

export default function KolLeaderboard({ data }: { data?: LeaderboardResponse }) {
  return (
    <BaseCard
      topGlow
      bottomGlow
      gradientBorder
      className="flex flex-col rounded-2xl lg:rounded-3xl "
    >
      <div className="py-2 lg:py-8 lg:px-1">
        <div className="w-full flex items-center py-2 pl-[14px] pr-[26px] lg:pl-[60px] lg:pr-[72px]">
          <div className="flex flex-1">
            <p className="font-medium text-text-primary text-base">Rank</p>
          </div>
          <div className="flex flex-1">
            <p className="font-medium text-text-primary text-base">Address</p>
          </div>
          <div className="flex flex-1 justify-end">
            <p className="font-medium text-text-primary text-base">APT Referred</p>
          </div>
        </div>
        <div className="relative w-full h-[300px] overflow-y-auto scrollbar-thin scrollbar-thumb-[#404040] scrollbar-track-[#2B2B2B]">
          {data?.items.map((item, index) => (
            <PointsLeaderboardRow
              key={item.address}
              rank={index + 1}
              address={item.address}
              ensName={''}
              points={item.points}
            />
          ))}
        </div>
      </div>
    </BaseCard>
  );
}
