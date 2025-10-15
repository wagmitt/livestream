'use client';

import React from 'react';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { TimePeriod } from '@/lib/graph-queries/getHistoricalTvl';

const periods: { label: string; value: TimePeriod }[] = [
  { label: '7D', value: '7D' },
  { label: '30D', value: '30D' },
  { label: '90D', value: '90D' },
  { label: 'ALL', value: 'ALL' },
];

type TimePeriodSelectorProps = {
  selectedPeriod: TimePeriod;
  handleValueChange: (value: string) => void;
};

export const TimePeriodSelector: React.FC<TimePeriodSelectorProps> = ({
  selectedPeriod,
  handleValueChange,
}) => {
  return (
    <ToggleGroup
      type="single"
      size="sm"
      value={selectedPeriod}
      onValueChange={handleValueChange}
      aria-label="Select time period"
      className="bg-[#2a2a2a] rounded-md p-1 space-x-0 border border-border-alpha-light"
    >
      {periods.map(period => (
        <React.Fragment key={period.value}>
          <ToggleGroupItem
            value={period.value}
            aria-label={`Select ${period.label}`}
            className="text-muted-foreground hover:text-neutral-300 hover:bg-[#333] data-[state=on]:bg-[#444] data-[state=on]:text-white px-3 py-1 rounded-sm text-xs focus-visible:ring-0 focus-visible:ring-offset-0"
          >
            {period.label}
          </ToggleGroupItem>
        </React.Fragment>
      ))}
    </ToggleGroup>
  );
};
