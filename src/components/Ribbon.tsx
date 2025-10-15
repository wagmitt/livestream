'use client';

import { useMemo } from 'react';
import { useGoblinFi } from '@/context/GoblinFiContext';

export default function Ribbon() {
  const { metrics } = useGoblinFi();
  const aprText = useMemo(() => {
    const apr = metrics?.totalAPR;
    return Number.isFinite(apr) && (apr ?? 0) > 0 ? (apr as number).toFixed(2) : '11.00';
  }, [metrics?.totalAPR]);

  return (
    <div className="relative bg-[#76BA16] text-white text-center p-2 text-sm font-bold md:h-9">
      <a
        href="https://app.kofi.finance/explore/goblin-fi"
        target="_blank"
        rel="noopener noreferrer"
        className="hover:underline"
      >
        {`🎉 Deposit APT into Goblin Fi for up to ${aprText}% APR + Hyperion Drips! 🎉`}
      </a>
    </div>
  );
}
