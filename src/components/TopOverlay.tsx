'use client';

import { cn } from '@/lib/utils';
import { Flame, Gift, TrendingDown, TrendingUp, XCircle } from 'lucide-react';
import React from 'react';

export type TopOverlayItem = {
  id: string;
  type: 'donation' | 'stream-trade' | 'stream-trade-close';
  title: string;
  subtitle?: string;
};

interface TopOverlayProps {
  items: TopOverlayItem[];
  className?: string;
}

export function TopOverlay({ items, className }: TopOverlayProps) {
  return (
    <div
      className={cn(
        'pointer-events-none absolute inset-x-0 top-4 z-30 flex w-full justify-center px-3',
        className
      )}
    >
      <div className="flex max-h-[40vh] w-full max-w-2xl flex-col items-stretch gap-2">
        {items.map(item => (
          <div
            key={item.id}
            className={cn(
              'animate-in fade-in-0 slide-in-from-top-2 duration-300 animate-glow-pulse',
              'rounded-2xl border px-4 py-3 shadow-lg backdrop-blur',
              'bg-background-primary/70 border-border-alpha-strong'
            )}
          >
            <div className="flex items-center gap-3">
              {item.type === 'donation' ? (
                <Gift className="h-5 w-5 text-yellow-400" />
              ) : item.type === 'stream-trade-close' ? (
                <XCircle className="h-5 w-5 text-text-secondary" />
              ) : item.title.toLowerCase().includes('long') ? (
                <TrendingUp className="h-5 w-5 text-green-500" />
              ) : (
                <TrendingDown className="h-5 w-5 text-red-500" />
              )}
              <div className="flex-1">
                <div className="font-semibold text-text-primary">
                  {item.title}
                  <Flame className="ml-2 inline h-4 w-4 text-orange-500" />
                </div>
                {item.subtitle ? (
                  <div className="text-xs text-text-secondary">{item.subtitle}</div>
                ) : null}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default TopOverlay;
