'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { getLocalStorage, setLocalStorage } from '@/lib/localStorage';

type Side = 'Long' | 'Short';

type TradeEvent = {
  side: Side;
  symbol: string;
  entry?: number;
  leverage?: number;
};

type TradeCloseEvent = {
  side: Side;
  symbol: string;
};

type OpenPosition = {
  id: string;
  side: Side;
  symbol: string;
  entry: number;
  leverage: number;
  sizeUsd: number; // notional for PnL calc
  openedAt: number;
};

type LifetimeStats = {
  realizedPnlUsd: number;
  totalTrades: number;
  wins: number;
  losses: number;
  largestWinUsd: number;
  largestLossUsd: number;
  avgLeverage: number; // running average
};

const STORAGE_KEY = 'StreamerLifetimeTradingStats';

const INITIAL_LIFETIME: LifetimeStats = {
  realizedPnlUsd: 0,
  totalTrades: 0,
  wins: 0,
  losses: 0,
  largestWinUsd: 0,
  largestLossUsd: 0,
  avgLeverage: 0,
};

const DEFAULT_PRICES: Record<string, number> = {
  'BTC/USDT': 60000,
  'ETH/USDT': 2500,
  'APT/USDT': 6,
  'SOL/USDT': 150,
};

function formatUsd(value: number): string {
  const sign = value >= 0 ? '' : '-';
  const abs = Math.abs(value);
  if (abs >= 1000) {
    return `${sign}$${abs.toLocaleString(undefined, { maximumFractionDigits: 0 })}`;
  }
  return `${sign}$${abs.toFixed(2)}`;
}

function percent(value: number): string {
  const sign = value >= 0 ? '' : '-';
  const abs = Math.abs(value) * 100;
  return `${sign}${abs.toFixed(2)}%`;
}

export default function StreamTradingStats() {
  const [prices, setPrices] = useState<Record<string, number>>(DEFAULT_PRICES);
  const [positions, setPositions] = useState<OpenPosition[]>([]);
  const [sessionRealized, setSessionRealized] = useState(0);
  const [sessionVolumeUsd, setSessionVolumeUsd] = useState(0);
  const pricesRef = useRef(prices);

  const lifetimeRef = useRef<LifetimeStats>(
    getLocalStorage<LifetimeStats>(STORAGE_KEY, INITIAL_LIFETIME)
  );

  // Derive unrealized PnL across all open positions
  const sessionUnrealized = useMemo(() => {
    return positions.reduce((sum, p) => {
      const mark = prices[p.symbol] ?? p.entry;
      const pnlPct = p.side === 'Long' ? (mark - p.entry) / p.entry : (p.entry - mark) / p.entry;
      const pnl = pnlPct * p.leverage * p.sizeUsd;
      return sum + pnl;
    }, 0);
  }, [positions, prices]);

  const winRate = useMemo(() => {
    const lt = lifetimeRef.current;
    if (lt.totalTrades === 0) return 0;
    return (lt.wins / lt.totalTrades) * 100;
  }, []);

  // Random walk price updates to keep the UI lively
  useEffect(() => {
    const id = setInterval(() => {
      setPrices(prev => {
        const next: Record<string, number> = { ...prev };
        for (const sym of Object.keys(next)) {
          const baseVol = Math.max(next[sym] * 0.001, 0.05); // 0.1% or 5c minimum
          const delta = (Math.random() - 0.5) * 2 * baseVol; // +/- baseVol
          const updated = Math.max(0.0001, next[sym] + delta);
          next[sym] = Number(updated.toFixed(4));
        }
        return next;
      });
    }, 5000);
    return () => clearInterval(id);
  }, []);

  // Keep a ref of latest prices for scheduled closings
  useEffect(() => {
    pricesRef.current = prices;
  }, [prices]);

  // Listen for trade announcements from LiveChat
  useEffect(() => {
    const onTrade = (evt: Event) => {
      const e = evt as CustomEvent<TradeEvent>;

      const trade = e.detail;
      if (!trade || !trade.symbol || !trade.side) return;

      const symbol = trade.symbol;
      const entry = trade.entry ?? prices[symbol] ?? DEFAULT_PRICES[symbol] ?? 1;
      const leverage = trade.leverage ?? 1;

      setPositions(prev => {
        const existing = prev.find(p => p.symbol === symbol);
        const notional = 100; // $100 notional per position for display
        let next = [...prev];

        // If an existing position exists, closing it realizes PnL
        if (existing) {
          const mark = prices[symbol] ?? entry;
          const pnlPct =
            existing.side === 'Long'
              ? (mark - existing.entry) / existing.entry
              : (existing.entry - mark) / existing.entry;
          const realized = pnlPct * existing.leverage * existing.sizeUsd;
          setSessionRealized(r => r + realized);
          // Count close volume
          setSessionVolumeUsd(v => v + existing.sizeUsd);

          const lt = lifetimeRef.current;
          const nextTotalTrades = lt.totalTrades + 1;
          const nextAvgLev =
            (lt.avgLeverage * lt.totalTrades + existing.leverage) / nextTotalTrades;
          const isWin = realized >= 0;
          const nextWins = lt.wins + (isWin ? 1 : 0);
          const nextLosses = lt.losses + (isWin ? 0 : 1);
          const nextLargestWin = Math.max(lt.largestWinUsd, realized);
          const nextLargestLoss = Math.min(lt.largestLossUsd, realized);
          lifetimeRef.current = {
            realizedPnlUsd: lt.realizedPnlUsd + realized,
            totalTrades: nextTotalTrades,
            wins: nextWins,
            losses: nextLosses,
            largestWinUsd: nextLargestWin,
            largestLossUsd: nextLargestLoss,
            avgLeverage: nextAvgLev,
          };
          setLocalStorage(STORAGE_KEY, lifetimeRef.current);

          // Remove the old position
          next = next.filter(p => p.id !== existing.id);
        }

        // Open the new position
        const newPos: OpenPosition = {
          id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
          side: trade.side,
          symbol,
          entry,
          leverage,
          sizeUsd: notional,
          openedAt: Date.now(),
        };
        // Count open volume
        setSessionVolumeUsd(v => v + notional);
        return [newPos, ...next];
      });
    };

    window.addEventListener('streamer-trade', onTrade as EventListener);
    return () => window.removeEventListener('streamer-trade', onTrade as EventListener);
  }, [prices]);

  // Close positions on explicit close events
  useEffect(() => {
    const onClose = (evt: Event) => {
      const e = evt as CustomEvent<TradeCloseEvent>;
      const detail = e.detail;
      if (!detail) return;
      setPositions(prev => {
        const index = prev.findIndex(p => p.symbol === detail.symbol);
        if (index === -1) return prev;
        const pos = prev[index];
        const mark = pricesRef.current[pos.symbol] ?? pos.entry;
        const pnlPct =
          pos.side === 'Long' ? (mark - pos.entry) / pos.entry : (pos.entry - mark) / pos.entry;
        const realized = pnlPct * pos.leverage * pos.sizeUsd;

        setSessionRealized(r => r + realized);
        setSessionVolumeUsd(v => v + pos.sizeUsd);

        const lt = lifetimeRef.current;
        const nextTotalTrades = lt.totalTrades + 1;
        const nextAvgLev = (lt.avgLeverage * lt.totalTrades + pos.leverage) / nextTotalTrades;
        const isWin = realized >= 0;
        const nextWins = lt.wins + (isWin ? 1 : 0);
        const nextLosses = lt.losses + (isWin ? 0 : 1);
        const nextLargestWin = Math.max(lt.largestWinUsd, realized);
        const nextLargestLoss = Math.min(lt.largestLossUsd, realized);
        lifetimeRef.current = {
          realizedPnlUsd: lt.realizedPnlUsd + realized,
          totalTrades: nextTotalTrades,
          wins: nextWins,
          losses: nextLosses,
          largestWinUsd: nextLargestWin,
          largestLossUsd: nextLargestLoss,
          avgLeverage: nextAvgLev,
        };
        setLocalStorage(STORAGE_KEY, lifetimeRef.current);

        return prev.filter((_, i) => i !== index);
      });
    };

    window.addEventListener('streamer-trade-close', onClose as EventListener);
    return () => window.removeEventListener('streamer-trade-close', onClose as EventListener);
  }, []);

  // Helpers for UI coloring
  const pnlClass = (value: number) => (value >= 0 ? 'text-green-500' : 'text-red-500');

  const lifetime = lifetimeRef.current;

  return (
    <div className="mt-6 space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="border-border-alpha-subtle bg-background-primary/40 p-4">
          <div className="text-sm text-text-secondary mb-2">Session PnL</div>
          <div
            className={`text-2xl font-semibold ${pnlClass(sessionRealized + sessionUnrealized)}`}
          >
            {formatUsd(sessionRealized + sessionUnrealized)}
          </div>
          <div className="mt-2 text-xs text-text-secondary">
            <span>Realized: </span>
            <span className={pnlClass(sessionRealized)}>{formatUsd(sessionRealized)}</span>
            <span className="mx-2">•</span>
            <span>Unrealized: </span>
            <span className={pnlClass(sessionUnrealized)}>{formatUsd(sessionUnrealized)}</span>
          </div>
        </Card>

        <Card className="border-border-alpha-subtle bg-background-primary/40 p-4">
          <div className="text-sm text-text-secondary mb-2">Lifetime PnL</div>
          <div className={`text-2xl font-semibold ${pnlClass(lifetime.realizedPnlUsd)}`}>
            {formatUsd(lifetime.realizedPnlUsd)}
          </div>
          <div className="mt-2 text-xs text-text-secondary">
            <span>Trades: {lifetime.totalTrades}</span>
            <span className="mx-2">•</span>
            <span>
              Win rate: {((lifetime.wins / Math.max(1, lifetime.totalTrades)) * 100).toFixed(0)}%
            </span>
          </div>
        </Card>

        <Card className="border-border-alpha-subtle bg-background-primary/40 p-4">
          <div className="text-sm text-text-secondary mb-2">Session Trading Volume</div>
          <div className="text-2xl font-semibold text-text-primary">
            {formatUsd(sessionVolumeUsd)}
          </div>
          <div className="mt-2 text-xs text-text-secondary">Sum of notionals opened/closed</div>
        </Card>
      </div>

      <Card className="border-border-alpha-subtle bg-background-primary/40 p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="text-sm text-text-secondary">Open Positions</div>
          <Badge variant="outline" className="text-xs text-text-primary">
            {positions.length} open
          </Badge>
        </div>
        {positions.length === 0 ? (
          <div className="text-sm text-text-secondary">No open positions</div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="text-text-secondary">Symbol</TableHead>
                  <TableHead className="text-text-secondary">Side</TableHead>
                  <TableHead className="text-text-secondary">Entry</TableHead>
                  <TableHead className="text-text-secondary">Mark</TableHead>
                  <TableHead className="text-text-secondary">Lev</TableHead>
                  <TableHead className="text-right text-text-secondary">PnL</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {positions.map(p => {
                  const mark = prices[p.symbol] ?? p.entry;
                  const pnlPct =
                    p.side === 'Long' ? (mark - p.entry) / p.entry : (p.entry - mark) / p.entry;
                  const pnlUsd = pnlPct * p.leverage * p.sizeUsd;
                  return (
                    <TableRow key={p.id}>
                      <TableCell className="text-text-primary">{p.symbol}</TableCell>
                      <TableCell>
                        <Badge
                          className={
                            p.side === 'Long'
                              ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                              : 'bg-red-500/15 text-red-400 border-red-500/30'
                          }
                        >
                          {p.side}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-text-primary">{p.entry}</TableCell>
                      <TableCell className="text-text-primary">{mark}</TableCell>
                      <TableCell className="text-text-primary">x{p.leverage}</TableCell>
                      <TableCell className={`text-right font-medium ${pnlClass(pnlUsd)}`}>
                        {formatUsd(pnlUsd)}{' '}
                        <span className="text-xs text-text-secondary">
                          ({percent(pnlPct * p.leverage)})
                        </span>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}
      </Card>
    </div>
  );
}
