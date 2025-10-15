import { cn, formatNumbers } from '@/lib/utils';
import BaseCard from './ui/base-card';
import { PointsLeaderboardItem } from '@/services/referralService';
const RankStrokeColor = {
  1: '#FFFB00',
  2: '#C2C2C2',
  3: '#FB8200',
};

export function getRankIcon(rank: number) {
  switch (rank) {
    case 1:
    case 2:
    case 3:
      const color = RankStrokeColor[rank];
      return (
        <svg
          width="32"
          height="32"
          viewBox="0 0 32 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M7 7V13.8875C7 18.85 10.975 22.9625 15.9375 23C17.1246 23.0082 18.3017 22.7815 19.4008 22.3329C20.5 21.8843 21.4995 21.2227 22.3419 20.3862C23.1843 19.5496 23.8528 18.5547 24.309 17.4586C24.7652 16.3626 25 15.1872 25 14V7C25 6.73478 24.8946 6.48043 24.7071 6.29289C24.5196 6.10536 24.2652 6 24 6H8C7.73478 6 7.48043 6.10536 7.29289 6.29289C7.10536 6.48043 7 6.73478 7 7Z"
            stroke={color}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M12 28H20" stroke={color} strokeLinecap="round" strokeLinejoin="round" />
          <path d="M16 23V28" stroke={color} strokeLinecap="round" strokeLinejoin="round" />
          <path
            d="M24.7754 16H26.0004C27.0613 16 28.0787 15.5786 28.8288 14.8284C29.579 14.0783 30.0004 13.0609 30.0004 12V10C30.0004 9.73478 29.895 9.48043 29.7075 9.29289C29.52 9.10536 29.2656 9 29.0004 9H25.0004"
            stroke={color}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M7.2498 16H5.9873C4.92644 16 3.90902 15.5786 3.15888 14.8284C2.40873 14.0783 1.9873 13.0609 1.9873 12V10C1.9873 9.73478 2.09266 9.48043 2.2802 9.29289C2.46773 9.10536 2.72209 9 2.9873 9H6.9873"
            stroke={color}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    default:
      return null;
  }
}

function PointsLeaderboardSelfRow(props: {
  rank: number;
  address: string;
  ensName?: string;
  points: number;
}) {
  return (
    <div className="lg:border border-border-alpha-light lg:rounded-2xl gap-2 flex flex-col px-[14px] lg:px-[30px] py-[20px] lg:mx-[30px] bg-background-light">
      <p className="text-text-secondary text-[13px]">Your Rank</p>
      <PointsLeaderboardRow {...props} isSelf />
    </div>
  );
}

export function PointsLeaderboardRow({
  rank,
  address,
  ensName,
  points,
  isSelf = false,
}: {
  rank: number;
  address: string;
  ensName?: string;
  points: number;
  isSelf?: boolean;
}) {
  return (
    <div
      className={cn('w-full flex items-center', isSelf ? '' : 'px-[14px] lg:px-[60px] py-[20px]')}
    >
      <div className="flex items-center gap-[10px] flex-1">
        {getRankIcon(rank)}
        <p className="text-text-primary text-base">#{rank}</p>
      </div>
      <div className="flex flex-col flex-1">
        {ensName ? (
          <>
            <p className="text-text-primary text-base">{ensName}</p>
            <p className="text-[#B5B4B4] text-xs">{address}</p>
          </>
        ) : (
          <p className="text-text-primary text-base">
            {address.slice(0, 6)}...{address.slice(-4)}
          </p>
        )}
      </div>
      <div className="flex items-center gap-2 flex-1 justify-end">
        <p className="font-medium text-base text-text-primary">{formatNumbers(points)}</p>
      </div>
    </div>
  );
}

export default function PointsLeaderboard({
  leaderboard,
  total,
}: {
  leaderboard: PointsLeaderboardItem[];
  total?: PointsLeaderboardItem;
}) {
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
            <p className="font-medium text-text-primary text-base">User</p>
          </div>
          <div className="flex flex-1 justify-end">
            <p className="font-medium text-text-primary text-base">Kofi Points</p>
          </div>
        </div>
        <div className="relative w-full h-[300px] overflow-y-auto scrollbar-thin scrollbar-thumb-[#404040] scrollbar-track-[#2B2B2B]">
          {total && (
            <PointsLeaderboardSelfRow
              rank={total.rank}
              address={total.address}
              points={total.points}
            />
          )}
          {leaderboard.map(row => (
            <PointsLeaderboardRow key={row.rank} {...row} />
          ))}
        </div>
      </div>
    </BaseCard>
  );
}
