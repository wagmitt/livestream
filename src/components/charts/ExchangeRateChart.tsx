'use client';

import React from 'react';
import { XAxis, YAxis, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { format, fromUnixTime } from 'date-fns';
import { Skeleton } from '@/components/ui/skeleton';
import { TvlDataPoint } from '@/lib/graph-queries/getHistoricalTvl';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { TooltipProps } from 'recharts';
import { NameType, ValueType } from 'recharts/types/component/DefaultTooltipContent';

interface ExchangeRateChartProps {
  historicalExchangeRate: TvlDataPoint[];
  isChartLoading: boolean;
}

const CustomTooltip = ({ active, payload }: TooltipProps<ValueType, NameType>) => {
  if (active && payload && payload.length) {
    const dataPoint = payload[0].payload as TvlDataPoint;
    const date = format(fromUnixTime(dataPoint.timestamp), 'MMMM dd, yyyy HH:mm');
    const rate = payload[0].value;

    return (
      <div className="backdrop-blur-lg bg-background/20 border border-border/50 p-2 rounded shadow-md text-sm">
        <p className="text-secondary font-medium">{`Date: ${date}`}</p>
        <p className="text-secondary">
          Rate:{' '}
          <span className="text-[#a3e635]">
            {typeof rate === 'number' ? rate.toFixed(5) : 'N/A'}
          </span>
        </p>
      </div>
    );
  }
  return null;
};

export const ExchangeRateChart: React.FC<ExchangeRateChartProps> = ({
  historicalExchangeRate,
  isChartLoading,
}) => {
  const formatXAxis = (tickItem: number) => {
    const date = new Date(tickItem * 1000);
    return format(date, 'MMM d');
  };

  const formatYAxis = (tickItem: number) => {
    return tickItem.toFixed(4);
  };

  const latestRate =
    historicalExchangeRate && historicalExchangeRate.length > 0
      ? historicalExchangeRate[historicalExchangeRate.length - 1].exchange_rate
      : 0;

  if (isChartLoading) {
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

  if (!historicalExchangeRate || historicalExchangeRate.length === 0) {
    return (
      <Card className="bg-background-secondary border-none p-6">
        <Card className="bg-background-primary border-none">
          <CardHeader>
            <CardTitle className="text-muted-foreground">Exchange Rate</CardTitle>
            <div className="text-2xl font-bold text-[#a3e635]">N/A</div>
          </CardHeader>
          <CardContent className="h-[300px] flex items-center justify-center">
            <p className="text-muted-foreground">
              No exchange rate data available for the selected period.
            </p>
          </CardContent>
        </Card>
      </Card>
    );
  }

  const rates = historicalExchangeRate.map(d => d.exchange_rate);
  const minRate = Math.min(...rates);
  const maxRate = Math.max(...rates);
  const padding = Math.max((maxRate - minRate) * 0.1, 0.0001);

  return (
    <Card className="bg-background-secondary border-none p-6">
      <Card className="bg-background-primary border-none">
        <CardHeader>
          <CardTitle className="text-muted-foreground">Exchange Rate </CardTitle>
          <div className="text-2xl font-bold text-[#a3e635]">{latestRate.toFixed(5)} </div>
        </CardHeader>
        <CardContent className="h-[300px] w-full p-0">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={historicalExchangeRate}
              margin={{ top: 5, right: 20, left: 0, bottom: 5 }}
            >
              <defs>
                <linearGradient id="colorExchangeRate" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#a3e635" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#a3e635" stopOpacity={0} />
                </linearGradient>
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
                width={60}
                interval="preserveStartEnd"
                domain={[
                  (dataMin: number) => Math.max(0, dataMin - padding),
                  (dataMax: number) => dataMax + padding,
                ]}
                allowDataOverflow={false}
              />
              <Tooltip
                content={<CustomTooltip />}
                cursor={{ stroke: '#a3e635', strokeDasharray: '3 3' }}
              />
              <Area
                type="monotone"
                dataKey="exchange_rate"
                stroke="#a3e635"
                fillOpacity={1}
                fill="url(#colorExchangeRate)"
                strokeWidth={2}
                dot={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </Card>
  );
};
