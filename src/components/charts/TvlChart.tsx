'use client';

import React from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { format } from 'date-fns';
import { TvlDataPoint } from '@/lib/graph-queries/getHistoricalTvl';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { formatNumber } from '@/lib/utils/formatNumber'; // Assuming you have a formatting util

// Define stricter types for tooltip props
interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ payload: TvlDataPoint }>; // More specific payload type
  // label prop removed as it was unused
}

// Custom Tooltip Component
const CustomTooltip = ({ active, payload }: CustomTooltipProps) => {
  // Use defined props type
  if (active && payload && payload.length) {
    const data = payload[0].payload; // No need for 'as TvlDataPoint' if payload is typed correctly
    const date = new Date(data.timestamp * 1000);
    return (
      <div className="backdrop-blur-lg bg-background/20 border border-border/50 p-2 rounded shadow-md text-sm">
        <p className="text-secondary font-medium">{format(date, 'MMMM dd, yyyy')}</p>
        <p className="text-secondary">
          TVL: <span className="text-[#a3e635]">{formatNumber(data.value)} APT</span>
        </p>
      </div>
    );
  }
  return null;
};

const AprTooltip = ({ active, payload }: CustomTooltipProps) => {
  // Use defined props type
  if (active && payload && payload.length) {
    const data = payload[0].payload; // No need for 'as TvlDataPoint' if payload is typed correctly
    const date = new Date(data.timestamp * 1000);
    return (
      <div className="backdrop-blur-lg bg-background/20 border border-border/50 p-2 rounded shadow-md text-sm">
        <p className="text-secondary font-medium">{format(date, 'MMMM dd, yyyy')}</p>
        <p className="text-secondary">
          APR: <span className="text-[#a3e635]">{formatNumber(data.apr)} %</span>
        </p>
      </div>
    );
  }
  return null;
};

// Y-axis Tick Formatter
const formatYAxis = (tickItem: number) => {
  if (tickItem >= 1_000_000) {
    return `${(tickItem / 1_000_000).toFixed(1)}M`;
  }
  if (tickItem >= 1_000) {
    return `${(tickItem / 1_000).toFixed(0)}K`;
  }
  return tickItem.toString();
};

// X-axis Tick Formatter
const formatXAxis = (tickItem: number) => {
  const date = new Date(tickItem * 1000);
  return format(date, 'MMM d');
};

// --- Custom Active Dot Component ---
// Props injected by Recharts for the active dot
interface CustomDotProps {
  cx?: number;
  cy?: number;
  stroke?: string;
  payload?: TvlDataPoint; // The data point associated with the dot
  // Add other props if needed based on Recharts documentation or inspection
}

const CustomDot: React.FC<CustomDotProps> = props => {
  const { cx, cy } = props; // Removed unused 'stroke' prop

  // Don't render if coordinates are missing
  if (cx === undefined || cy === undefined) {
    return null;
  }

  // Customize the appearance here
  const dotRadius = 5;
  const dotFill = '#a3e635'; // Example: Lime green fill
  const dotStroke = '#ffffff22'; // Example: White stroke
  const dotStrokeWidth = 4;

  return (
    <circle
      cx={cx}
      cy={cy}
      r={dotRadius}
      fill={dotFill}
      stroke={dotStroke}
      strokeWidth={dotStrokeWidth}
    />
  );
};
// --- End Custom Active Dot Component ---

interface TvlChartProps {
  historicalTvl: TvlDataPoint[];
  isChartLoading: boolean;
  dataKey: string;
  children: React.ReactNode;
}

export const TvlChart: React.FC<TvlChartProps> = ({
  historicalTvl,
  isChartLoading,
  dataKey,
  children,
}) => {
  if (isChartLoading || !historicalTvl || historicalTvl.length === 0) {
    return (
      <Card className="bg-background-secondary border-none p-6">
        <Card className="bg-background-primary border-none">
          <CardHeader>
            <Skeleton className="h-6 w-1/4 bg-slate-50 opacity-50" />
            <Skeleton className="h-8 w-1/3 mt-1 bg-slate-50 opacity-50" />
          </CardHeader>
          <CardContent>
            <Skeleton className="h-[300px] w-full bg-slate-50 opacity-50" />
          </CardContent>
        </Card>
      </Card>
    );
  }

  return (
    <Card className="bg-background-secondary border-none p-6">
      <Card className="bg-background-primary border-none">
        {children}
        <CardContent className="h-[300px] w-full p-0">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={historicalTvl} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
              <defs>
                <linearGradient id="colorTvl" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#a3e635" stopOpacity={0.4} />{' '}
                  {/* Light green/lime */}
                  <stop offset="95%" stopColor="#a3e635" stopOpacity={0} />
                </linearGradient>
                {/* Optional: Define SVG filters like glow */}

                <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
                  <feGaussianBlur stdDeviation="3" result="coloredBlur" />
                  <feMerge>
                    <feMergeNode in="coloredBlur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>
              <XAxis
                dataKey="timestamp"
                tickFormatter={formatXAxis}
                stroke="#FFFFFF"
                fontSize={12}
                tickLine={false}
                axisLine={false}
                interval="equidistantPreserveStart"
                minTickGap={80}
              />
              <YAxis
                orientation="left"
                tickFormatter={formatYAxis}
                stroke="#FFFFFF"
                fontSize={12}
                tickLine={false}
                axisLine={false}
                width={50}
                interval="equidistantPreserveStart"
                // domain={['dataMin - 100000', 'dataMax + 100000']}
              />
              <Tooltip
                content={dataKey === 'value' ? <CustomTooltip /> : <AprTooltip />}
                cursor={{ stroke: '#a3e635', strokeDasharray: '3 3' }}
              />
              <Area
                type="monotone"
                dataKey={dataKey}
                stroke="#a3e635"
                fillOpacity={1}
                fill="url(#colorTvl)"
                strokeWidth={2}
                dot={false}
                activeDot={<CustomDot />}
              />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </Card>
  );
};
