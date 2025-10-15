import { BadgePercent } from 'lucide-react';
import { LockIcon } from './icons/LockIcon';
import { useKofiData } from '@/context/KofiDataContext';

export const Stats = () => {
  const { stats } = useKofiData();

  return (
    <div className="space-y-4 px-7 py-7 border-white/10">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-2">
          <LockIcon className="h-5 w-5 text-icon-secondary" />
          <span className="text-text-primary">TVL</span>
        </div>
        <span className="text-text-primary font-vcr">
          $
          {(Number(stats.staked_apt) * Number(stats.apt_price)).toLocaleString(undefined, {
            maximumFractionDigits: 2,
          })}
        </span>
      </div>
      <div className="">
        <div className="border-t border-border-alpha-light" />
      </div>
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-2">
          <BadgePercent
            fill="rgba(255, 255, 255, 0.64)"
            stroke="hsla(0, 0%, 13%, 1)"
            className="h-5 w-5 text-icon-secondary"
          />
          <span className="text-text-primary">APR</span>
        </div>
        <span className="text-text-primary font-vcr px-[16px] py-[2px] bg-[#76BA16] rounded-full">
          {stats.apr?.toFixed(2) ?? '0.00'}%
        </span>
      </div>
    </div>
  );
};
